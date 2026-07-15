// server.js
import express from 'express';
import cors from 'cors';
import multer from 'multer';
import csvParser from 'csv-parser';
import fs from 'fs';
import { Readable } from 'stream';
import { generateData } from './dataGenerator.js';
import { runCorrelation } from './correlationEngine.js';
import * as geminiService from './geminiService.js';

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Set up file uploads
const upload = multer({ limits: { fileSize: 5 * 1024 * 1024 } }); // 5MB limit

// In-memory mock database state
let db = generateData();

// Helper to find user by ID or Name
function findUser(query) {
  const q = query.toLowerCase();
  return db.users.find(u => u.id.toLowerCase() === q || u.name.toLowerCase().includes(q));
}

// ----------------------------------------------------
// REST API ENDPOINTS
// ----------------------------------------------------

// Reset Database (Demo Mode trigger)
app.post('/api/reset', (req, res) => {
  const scenario = req.body.scenario; // e.g., 'ransomware', 'phishing', 'insider'
  db = generateData();
  
  if (scenario === 'phishing') {
    // Elevate Rohan Das (U008) risk status
    const rohan = db.users.find(u => u.id === 'U008');
    if (rohan) {
      rohan.riskScore = 95;
      rohan.currentStatus = 'Critical';
      rohan.details = 'Phishing simulation: User clicked high-risk email link, authorized credential swap, and transferred ₹4.8 Lakh to fraudulent account.';
    }
    // Add custom alert
    db.alerts.unshift({
      id: `AL-PHISH-${Date.now()}`,
      userId: 'U008',
      userName: 'Rohan Das',
      type: 'Credential Theft',
      severity: 'Critical',
      riskScore: 95,
      confidence: 94,
      time: new Date().toISOString(),
      location: 'Hyderabad',
      device: 'iPhone 15 Pro (iOS 17)',
      status: 'Active',
      explanation: 'Phishing credential hijack: User authenticated on spoofed domain (sentiinel-secure.bank) and token was traded.'
    });
  } else if (scenario === 'insider') {
    // Elevate Priya Nair (U002)
    const priya = db.users.find(u => u.id === 'U002');
    if (priya) {
      priya.riskScore = 98;
      priya.currentStatus = 'Critical';
      priya.details = 'Insider threat simulation: Privilege escalation detected. Treasury database queries executed out-of-hours with bulk export requests.';
    }
  } else if (scenario === 'ransomware') {
    // Create new user ransomware alert
    const randomUser = db.users.find(u => u.riskScore < 30);
    if (randomUser) {
      randomUser.riskScore = 90;
      randomUser.currentStatus = 'Critical';
      randomUser.details = 'Ransomware threat simulation: Rapid file renaming/encryption detected on system share drive via SMB protocol.';
      
      db.alerts.unshift({
        id: `AL-RANSOM-${Date.now()}`,
        userId: randomUser.id,
        userName: randomUser.name,
        type: 'Insider Threat',
        severity: 'Critical',
        riskScore: 90,
        confidence: 96,
        time: new Date().toISOString(),
        location: randomUser.baseLocation,
        device: randomUser.baseDevice,
        status: 'Active',
        explanation: 'Rapid file modification activity matching ransomware signatures: 412 PDF files modified in 12 seconds.'
      });
    }
  }

  res.json({ message: "Database re-seeded successfully", stats: getAggregatedStats() });
});

// Get global telemetry statistics
function getAggregatedStats() {
  const activeAlerts = db.alerts.filter(a => a.status === 'Active');
  const highRisk = db.users.filter(u => u.riskScore >= 70);
  
  // Calculate Volume, trends, and summary metrics
  const totalTxs = db.transactions.length;
  const events = db.logins.length + db.alerts.length;
  const threatCount = db.alerts.length;
  
  // Custom mock analytics
  return {
    totalTransactions: totalTxs,
    securityEvents: events,
    threatsDetected: threatCount,
    highRiskAccounts: highRisk.length,
    aiAccuracy: 96.8,
    quantumRiskLevel: "High (ECC/RSA Vulnerable)",
    riskDistribution: {
      critical: db.users.filter(u => u.riskScore >= 90).length,
      high: db.users.filter(u => u.riskScore >= 70 && u.riskScore < 90).length,
      medium: db.users.filter(u => u.riskScore >= 40 && u.riskScore < 70).length,
      low: db.users.filter(u => u.riskScore < 40).length
    }
  };
}

app.get('/api/stats', (req, res) => {
  res.json(getAggregatedStats());
});

// Get Alerts
app.get('/api/alerts', (req, res) => {
  res.json(db.alerts);
});

// Update Alert Status
app.put('/api/alerts/:id', (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const alert = db.alerts.find(a => a.id === id);
  if (alert) {
    alert.status = status;
    return res.json({ message: "Alert status updated", alert });
  }
  res.status(404).json({ error: "Alert not found" });
});

// Get Users
app.get('/api/users', (req, res) => {
  // Return simple summary
  const summary = db.users.map(u => ({
    id: u.id,
    name: u.name,
    avatar: u.avatar,
    department: u.department,
    riskScore: u.riskScore,
    currentStatus: u.currentStatus,
    location: u.baseLocation,
    device: u.baseDevice
  })).sort((a, b) => b.riskScore - a.riskScore);
  res.json(summary);
});

// Get User Profile details
app.get('/api/users/:id', (req, res) => {
  const user = db.users.find(u => u.id === req.params.id);
  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }

  // Get user-specific events
  const userTransactions = db.transactions.filter(t => t.userId === user.id).slice(0, 50);
  const userLogins = db.logins.filter(l => l.userId === user.id).slice(0, 50);
  const userAlerts = db.alerts.filter(a => a.userId === user.id);

  res.json({
    profile: user,
    transactions: userTransactions,
    logins: userLogins,
    alerts: userAlerts
  });
});

// Perform account mitigations
app.post('/api/users/:id/action', (req, res) => {
  const { id } = req.params;
  const { action } = req.body; // 'freeze', 'mfa', 'lock'
  
  const user = db.users.find(u => u.id === id);
  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }

  let statusMsg = "";
  if (action === 'freeze') {
    user.currentStatus = "Frozen";
    statusMsg = "Account has been frozen. All cards and outbound transactions disabled.";
  } else if (action === 'mfa') {
    statusMsg = "Hardware-bound MFA challenge enforced for next login session.";
  } else if (action === 'lock') {
    user.currentStatus = "Locked";
    statusMsg = "Active web/mobile session terminated and token blacklisted.";
  }

  // Resolve related alerts
  db.alerts.forEach(a => {
    if (a.userId === id) {
      a.status = "Resolved";
    }
  });

  res.json({ message: statusMsg, profile: user });
});

// Get raw logs lists
app.get('/api/transactions', (req, res) => {
  res.json(db.transactions.slice(0, 100)); // limit to 100 for network performance
});

app.get('/api/logins', (req, res) => {
  res.json(db.logins.slice(0, 100));
});

// Manual Correlation analysis
app.post('/api/analyze', async (req, res) => {
  const { userId, recentTx, currentLogin, passwordChanged } = req.body;
  const user = db.users.find(u => u.id === userId);
  
  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }

  const userLogins = db.logins.filter(l => l.userId === userId);
  const result = await runCorrelation({
    user,
    loginHistory: userLogins,
    currentLogin,
    recentTx,
    passwordChanged
  });

  // Mutate user state in-memory based on results
  user.riskScore = result.riskScore;
  if (result.riskScore >= 75) {
    user.currentStatus = "Suspicious";
  }
  user.details = result.explanation;

  // Insert alert if risk is elevated
  if (result.riskScore >= 40) {
    db.alerts.unshift({
      id: `AL-${Date.now()}`,
      userId: user.id,
      userName: user.name,
      type: result.threatType,
      severity: result.riskScore >= 75 ? "High" : "Medium",
      riskScore: result.riskScore,
      confidence: result.confidence,
      time: new Date().toISOString(),
      location: currentLogin ? currentLogin.location : user.baseLocation,
      device: currentLogin ? currentLogin.device : user.baseDevice,
      status: "Active",
      explanation: result.explanation
    });
  }

  res.json({ result, user });
});

// Upload CSV/JSON logs
app.post('/api/upload', upload.single('file'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "No file uploaded" });
  }

  const filename = req.file.originalname;
  const fileContent = req.file.buffer.toString();
  const fileType = filename.split('.').pop().toLowerCase();

  let parsedRecords = [];

  try {
    if (fileType === 'json') {
      parsedRecords = JSON.parse(fileContent);
    } else if (fileType === 'csv') {
      const records = [];
      const stream = Readable.from(fileContent);
      
      const parsePromise = new Promise((resolve, reject) => {
        stream
          .pipe(csvParser())
          .on('data', (row) => records.push(row))
          .on('end', () => resolve(records))
          .on('error', (err) => reject(err));
      });
      parsedRecords = await parsePromise;
    } else {
      return res.status(400).json({ error: "Unsupported file type. Please upload .csv or .json" });
    }

    // Attempt correlation check
    // We search the log records to find any matching userId to update in our database
    let correlatedAlertsCount = 0;
    
    // Process top 5 entries to perform analysis
    for (const record of parsedRecords.slice(0, 10)) {
      const uId = record.userId || record.UserId || record.user_id;
      const userObj = db.users.find(u => u.id === uId || u.name.toLowerCase().includes((uId || '').toString().toLowerCase()));
      
      if (userObj) {
        // Mock a correlated record
        const mockTx = {
          amount: parseFloat(record.amount || record.Amount || 0) || 500000,
          merchant: record.merchant || record.Merchant || "Unknown Upload Log",
          location: record.location || record.Location || "Delhi"
        };
        const mockLogin = {
          device: record.device || record.Device || "Linux Workstation",
          location: record.location || record.Location || "Delhi",
          vpn: record.vpn === 'true' || record.vpn === true || false,
          timestamp: new Date().toISOString()
        };
        
        const analysis = await runCorrelation({
          user: userObj,
          loginHistory: db.logins.filter(l => l.userId === userObj.id),
          recentTx: mockTx,
          currentLogin: mockLogin,
          passwordChanged: record.passwordChanged === 'true' || record.passwordChanged === true
        });

        // Mutate db state
        userObj.riskScore = analysis.riskScore;
        if (analysis.riskScore >= 75) {
          userObj.currentStatus = "Suspicious";
        }
        userObj.details = analysis.explanation;

        if (analysis.riskScore >= 40) {
          db.alerts.unshift({
            id: `AL-UP-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
            userId: userObj.id,
            userName: userObj.name,
            type: analysis.threatType,
            severity: analysis.riskScore >= 75 ? "Critical" : "High",
            riskScore: analysis.riskScore,
            confidence: analysis.confidence,
            time: new Date().toISOString(),
            location: mockLogin.location,
            device: mockLogin.device,
            status: "Active",
            explanation: `[Uploaded Log Correlation] ${analysis.explanation}`
          });
          correlatedAlertsCount++;
        }
      }
    }

    res.json({
      message: `Logs parsed successfully. Correlated ${parsedRecords.length} records.`,
      filename,
      recordsCount: parsedRecords.length,
      alertsCreated: correlatedAlertsCount
    });

  } catch (err) {
    console.error("Failed to parse log file:", err);
    res.status(500).json({ error: "Failed to parse log file: " + err.message });
  }
});

// ----------------------------------------------------
// GEMINI INTEGRATED AI ENDPOINTS
// ----------------------------------------------------

// POST /api/ai/analyze
app.post('/api/ai/analyze', async (req, res) => {
  const { userId, recentTx, currentLogin, passwordChanged } = req.body;
  if (!userId) {
    return res.status(400).json({ error: "Missing required field: userId" });
  }

  const user = db.users.find(u => u.id === userId);
  if (!user) {
    return res.status(404).json({ error: `User with ID ${userId} not found` });
  }

  try {
    const userLogins = db.logins.filter(l => l.userId === userId);
    const userTransactions = db.transactions.filter(t => t.userId === userId);

    const result = await geminiService.generateAnalysis(
      user,
      userTransactions,
      userLogins,
      recentTx,
      currentLogin,
      passwordChanged
    );

    // Sync state: Mutate user risk in memory if risk is elevated
    user.riskScore = result.riskScore;
    if (result.riskScore >= 75) {
      user.currentStatus = "Suspicious";
    }
    user.details = result.explainableAIReasoning;

    // Log the alert to database if score is high
    if (result.riskScore >= 40) {
      db.alerts.unshift({
        id: `AL-AI-${Date.now()}`,
        userId: user.id,
        userName: user.name,
        type: result.threatCategory,
        severity: result.riskScore >= 90 ? "Critical" : result.riskScore >= 75 ? "High" : "Medium",
        riskScore: result.riskScore,
        confidence: result.confidenceLevel,
        time: new Date().toISOString(),
        location: currentLogin ? currentLogin.location : user.baseLocation,
        device: currentLogin ? currentLogin.device : user.baseDevice,
        status: "Active",
        explanation: result.explainableAIReasoning
      });
    }

    res.json(result);
  } catch (err) {
    console.error("AI Analyze route error:", err);
    res.status(500).json({ error: "Failed to execute AI analysis: " + err.message });
  }
});

// POST /api/ai/chat (Streams back)
app.post('/api/ai/chat', async (req, res) => {
  const { message, history = [] } = req.body;
  if (!message || typeof message !== 'string') {
    return res.status(400).json({ error: "Missing required field: message" });
  }

  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Transfer-Encoding', 'chunked');

  try {
    const stats = getAggregatedStats();
    const highRiskUsers = db.users.filter(u => u.riskScore >= 70);
    const dbContext = { stats, highRiskUsers };

    const stream = geminiService.generateChatStream(message, history, dbContext);
    for await (const chunk of stream) {
      res.write(chunk);
    }
    res.end();
  } catch (err) {
    console.error("AI Chat stream error:", err);
    res.write("AI service temporarily unavailable. Showing rule-based analysis.");
    res.end();
  }
});

// Legacy route alias to support any existing front-end calls
app.post('/api/chat', async (req, res) => {
  const { message, history = [] } = req.body;
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Transfer-Encoding', 'chunked');
  try {
    const stats = getAggregatedStats();
    const highRiskUsers = db.users.filter(u => u.riskScore >= 70);
    const dbContext = { stats, highRiskUsers };
    const stream = geminiService.generateChatStream(message, history, dbContext);
    for await (const chunk of stream) {
      res.write(chunk);
    }
    res.end();
  } catch (err) {
    res.write("AI service temporarily unavailable. Showing rule-based analysis.");
    res.end();
  }
});

// POST /api/ai/report
app.post('/api/ai/report', async (req, res) => {
  const { userId } = req.body;
  if (!userId) {
    return res.status(400).json({ error: "Missing required field: userId" });
  }

  const user = db.users.find(u => u.id === userId);
  if (!user) {
    return res.status(404).json({ error: `User with ID ${userId} not found` });
  }

  try {
    const transactions = db.transactions.filter(t => t.userId === userId);
    const logins = db.logins.filter(l => l.userId === userId);
    const alerts = db.alerts.filter(a => a.userId === userId);

    const report = await geminiService.generateReport(user, transactions, logins, alerts);
    res.json({ report });
  } catch (err) {
    console.error("AI Report route error:", err);
    res.status(500).json({ error: "Failed to compile AI report: " + err.message });
  }
});

// POST /api/ai/executive-summary
app.post('/api/ai/executive-summary', async (req, res) => {
  try {
    const stats = getAggregatedStats();
    const result = await geminiService.generateExecutiveSummary(stats, db.alerts);
    res.json(result);
  } catch (err) {
    console.error("AI Executive Summary route error:", err);
    res.status(500).json({ error: "Failed to compile CISO executive summary: " + err.message });
  }
});

// POST /api/ai/predict
app.post('/api/ai/predict', async (req, res) => {
  const { userId } = req.body;
  if (!userId) {
    return res.status(400).json({ error: "Missing required field: userId" });
  }

  const user = db.users.find(u => u.id === userId);
  if (!user) {
    return res.status(404).json({ error: `User with ID ${userId} not found` });
  }

  try {
    const transactions = db.transactions.filter(t => t.userId === userId);
    const logins = db.logins.filter(l => l.userId === userId);
    const alerts = db.alerts.filter(a => a.userId === userId);

    const result = await geminiService.generatePredictions(user, transactions, logins, alerts);
    res.json(result);
  } catch (err) {
    console.error("AI Predict route error:", err);
    res.status(500).json({ error: "Failed to model threat predictions: " + err.message });
  }
});

// Serve frontend build static files in production
const distPath = '../dist';
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  app.get('*', (req, res) => {
    res.sendFile(fs.realpathSync(distPath + '/index.html'));
  });
}

app.listen(port, () => {
  console.log(`Sentinel AI SOC Server listening on port ${port}`);
});
