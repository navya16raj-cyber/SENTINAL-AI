// geminiService.js
// Handles all Google Gemini AI requests with robust error boundaries and rule-based fallbacks

import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
import { runCorrelation } from './correlationEngine.js';

dotenv.config();

// Centralized instantiation of the SDK
let genAI = null;
if (process.env.GEMINI_API_KEY) {
  try {
    genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    console.log("Gemini AI Service Core successfully initialized.");
  } catch (err) {
    console.error("Failed to initialize GoogleGenerativeAI SDK:", err.message);
  }
}

/**
 * AI Analysis Endpoint logic
 */
export async function generateAnalysis(user, transactions, logins, recentTx, currentLogin, passwordChanged) {
  const fallbackResult = await runCorrelation({
    user,
    loginHistory: logins,
    transactionHistory: transactions,
    recentTx,
    currentLogin,
    passwordChanged
  });

  if (!genAI || !process.env.GEMINI_API_KEY) {
    console.warn("Gemini API key not configured. Triggering rule-based analysis fallback.");
    return makeAnalysisFallback(fallbackResult, user, "AI service temporarily unavailable. Showing rule-based analysis.");
  }

  try {
    const model = genAI.getGenerativeModel({
      model: "gemini-1.5-flash",
      generationConfig: { responseMimeType: "application/json" }
    });

    const prompt = `You are a Senior Banking Cybersecurity Analyst working in a Security Operations Center (SOC). Never hallucinate. Use only the supplied event data.
    
    Analyze this user account telemetry:
    User Identity:
    - ID: ${user.id}
    - Name: ${user.name}
    - Department: ${user.department}
    - Baseline Location: ${user.baseLocation}
    - Baseline Device: ${user.baseDevice}
    - Baseline Average Transaction Size: ₹${user.avgTxAmount}

    Current Session Action:
    - Recent Transaction Amount: ₹${recentTx ? recentTx.amount : 0} (Merchant: ${recentTx ? recentTx.merchant : 'N/A'}, Location: ${recentTx ? recentTx.location : 'N/A'})
    - Current Login Location: ${currentLogin ? currentLogin.location : 'N/A'} (Device: ${currentLogin ? currentLogin.device : 'N/A'}, VPN: ${currentLogin ? currentLogin.vpn : false})
    - Password Modification Flag: ${passwordChanged}
    
    Current System Heuristics:
    - Rule-based calculated risk: ${fallbackResult.riskScore}/100
    - Triggers flagged: ${fallbackResult.indicators.join(', ')}

    You MUST output valid JSON only. The JSON must match the following schema:
    {
      "riskScore": number (0 to 100),
      "threatCategory": string (must be one of: "Account Takeover", "Credential Theft", "Insider Threat", "Money Laundering", "Suspicious Transaction", "Impossible Travel", "Privilege Abuse", "Brute Force", "Bot Attack", "Quantum Risk", "Safe"),
      "executiveSummary": string (provide a detailed, paragraph-length overview summarizing the threat status and core concerns),
      "rootCause": string (detailed, thorough description of what specifically triggered the alert),
      "explainableAIReasoning": string (provide a highly comprehensive, paragraph-length explanation of the reasoning, referencing logs, device signatures, location mismatches, and calculated velocities),
      "confidenceLevel": number (0 to 100),
      "businessImpact": string (provide a detailed business exposure impact assessment covering target assets, databases, and financial limits),
      "fraudPattern": string (description of the specific fraud pattern identified),
      "insiderThreatPossibility": string (detailed assessment of whether this involves privilege abuse or inside collaboration),
      "recommendedActions": array of strings (at least 4 immediate detailed mitigations),
      "nextPossibleAttack": string (detailed analysis of the attacker's next logical progression step),
      "socAnalystNotes": string (detailed draft analyst audit log entry),
      "mitreAttackMapping": array of strings (e.g. ["T1078.002", "T1586"]),
      "aiModel": "Gemini 1.5 Flash"
    }
    Ensure all string properties are detailed, thorough, and professional.`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();
    return JSON.parse(text);

  } catch (err) {
    console.error("Gemini analysis invocation failed, deploying offline fallback:", err.message);
    return makeAnalysisFallback(fallbackResult, user, `AI service temporarily unavailable. Showing rule-based analysis. Error: ${err.message}`);
  }
}

/**
 * AI Chat Assistant Endpoint logic (returns stream generator)
 */
export async function* generateChatStream(message, history = [], dbContext = {}) {
  const stats = dbContext.stats || { threatsDetected: 0, highRiskAccounts: 0, totalTransactions: 0, securityEvents: 0, quantumRiskLevel: "High" };
  const highRisk = dbContext.highRiskUsers || [];

  if (!genAI || !process.env.GEMINI_API_KEY) {
    console.warn("Gemini API not configured. Operating fallback chat.");
    const fallbackText = getFallbackChatResponse(message, stats, highRisk);
    const chunks = fallbackText.split(" ");
    for (const chunk of chunks) {
      yield chunk + " ";
      await new Promise(resolve => setTimeout(resolve, 30));
    }
    return;
  }

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    
    const systemPrompt = `You are a Senior Banking Cybersecurity Analyst working in a Security Operations Center (SOC). 
    You must always behave like an experienced Senior SOC Analyst. Never hallucinate. Use only the supplied event data.
    
    You are given the current live database context of the platform:
    - Active threats flagged: ${stats.threatsDetected}
    - Total monitored transactions: ${stats.totalTransactions}
    - Security Events logged: ${stats.securityEvents}
    - High-risk accounts flagged: ${stats.highRiskAccounts}
    - High-risk users: ${highRisk.map(u => `${u.name} (Risk: ${u.riskScore}%, Dept: ${u.department}, Scenario: ${u.scenario || 'ATO'})`).join(', ')}
    - Quantum threat level: ${stats.quantumRiskLevel}

    Guidelines for Responses:
    1. Never return short 1-2 line answers. Every response should be detailed, analytical, and professional.
    2. Responses must normally be between 300 and 700 words, unless the user specifically requests a short answer.
    3. Format every response with clean sections using headers:
       - Executive Summary
       - Risk Score
       - Confidence Level
       - Threat Category
       - Technical Analysis
       - Evidence
       - Behavioral Analysis
       - Business Impact
       - Root Cause
       - MITRE ATT&CK Mapping
       - Immediate Actions
       - Long-Term Recommendations
       - Analyst Notes
       - Next Possible Attack
    4. Answer naturally, similar to ChatGPT, providing deep, thorough explanations.
    5. When the user asks "Why is Rahul suspicious?", generate a complete, comprehensive investigation report detailing his impossible travel metrics (Coimbatore to Delhi at 1,200 km/h), device change signature, Zerodha payout amount (₹2,50,000), and specific mitigation steps. Ensure it spans at least 350 words.`;

    const chatHistory = history.map(h => ({
      role: h.role === 'model' ? 'model' : 'user',
      parts: h.parts || [{ text: h.text }]
    }));

    const chat = model.startChat({
      history: chatHistory,
      systemInstruction: systemPrompt
    });

    const result = await chat.sendMessageStream(message);
    for await (const chunk of result.stream) {
      yield chunk.text();
    }

  } catch (err) {
    console.error("Gemini streaming chat failed:", err.message);
    const fallbackText = `AI service temporarily unavailable. Showing rule-based analysis. Fallback Copilot: ${getFallbackChatResponse(message, stats, highRisk)}`;
    const chunks = fallbackText.split(" ");
    for (const chunk of chunks) {
      yield chunk + " ";
      await new Promise(resolve => setTimeout(resolve, 30));
    }
  }
}

/**
 * AI Incident Report Generator
 */
export async function generateReport(user, transactions, logins, alerts) {
  if (!genAI || !process.env.GEMINI_API_KEY) {
    return generateReportFallback(user, transactions, logins, alerts, "AI service temporarily unavailable. Showing rule-based analysis.");
  }

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    
    const prompt = `You are a Senior Banking Forensic Auditor and CISO. Generate a professional, highly detailed Markdown-formatted Cybersecurity Incident Report for:
    User Account: ${user.name} (ID: ${user.id}, Dept: ${user.department})
    Current Status: ${user.currentStatus}
    Heuristics Risk Score: ${user.riskScore}%
    Alert Detail: ${user.details}

    Active Sessions Audit Log:
    ${logins.slice(0, 10).map(l => `- ${new Date(l.timestamp).toISOString()} | Loc: ${l.location} | Device: ${l.device} | IP: ${l.ip} | VPN: ${l.vpn} | Status: ${l.status}`).join('\n')}

    Recent Correlated Transactions Log:
    ${transactions.slice(0, 10).map(t => `- ID: ${t.id} | Amount: ₹${t.amount} | Merchant: ${t.merchant} | Loc: ${t.location} | Status: ${t.status}`).join('\n')}

    The report must be comprehensive, thorough, and highly detailed (normally between 350 and 650 words). Include extensive descriptions of evidence, telemetry checks, and specific logs.
    Provide the document containing the following EXACT headers:
    # INCIDENT AUDIT REPORT: ${user.name}
    ## Executive Summary
    ## Risk Score & Confidence Level
    ## Threat Classification
    ## Technical Analysis
    ## Evidence
    ## Behavioral Analysis
    ## Business Impact
    ## Root Cause
    ## MITRE ATT&CK Mapping (if applicable)
    ## Immediate Actions
    ## Long-Term Recommendations
    ## SOC Notes
    ## Next Steps / Next Possible Attack`;

    const result = await model.generateContent(prompt);
    return result.response.text();

  } catch (err) {
    console.error("Gemini report generation failed:", err.message);
    return generateReportFallback(user, transactions, logins, alerts, `AI service temporarily unavailable. Showing rule-based analysis. Error: ${err.message}`);
  }
}

/**
 * AI Attack Prediction
 */
export async function generatePredictions(user, transactions, logins, alerts) {
  if (!genAI || !process.env.GEMINI_API_KEY) {
    return generatePredictionsFallback(user, alerts);
  }

  try {
    const model = genAI.getGenerativeModel({
      model: "gemini-1.5-flash",
      generationConfig: { responseMimeType: "application/json" }
    });

    const activeAlerts = alerts.map(a => a.type).join(', ');

    const prompt = `You are a Senior Predictive Threat Modeler and SOC Analyst. Analyze this bank employee's current threat status:
    User: ${user.name} (Risk Score: ${user.riskScore}%)
    Threat details: ${user.details}
    Active Alerts: ${activeAlerts}

    Based on the threat category, predict the next likely attacker actions.
    Evaluate the following vectors: Credential Theft, Privilege Escalation, Money Laundering, Beneficiary Addition, Password Reset, Data Exfiltration.
    
    You MUST output valid JSON only. The JSON must match the following schema:
    {
      "predictions": [
        {
          "action": "string",
          "confidence": number (0 to 100),
          "mitigation": "string (provide a highly detailed, comprehensive, paragraph-length mitigation recommendation for this specific vector)"
        }
      ],
      "overallRiskIndex": "Low" | "Medium" | "High" | "Critical",
      "behavioralDivergence": "string (detailed description of user's behavioral divergence)",
      "aiModel": "Gemini 1.5 Flash"
    }
    Provide exactly 3 logical predictive steps sorted by highest confidence first, each with thoroughly written descriptions and mitigations.`;

    const result = await model.generateContent(prompt);
    return JSON.parse(result.response.text());

  } catch (err) {
    console.error("Gemini predictive modeling failed:", err.message);
    return generatePredictionsFallback(user, alerts, `AI service temporarily unavailable. Showing rule-based analysis. Error: ${err.message}`);
  }
}

/**
 * AI Executive Summary (CEO View)
 */
export async function generateExecutiveSummary(stats, alerts) {
  if (!genAI || !process.env.GEMINI_API_KEY) {
    return generateExecutiveSummaryFallback(stats, alerts, "AI service temporarily unavailable. Showing rule-based analysis.");
  }

  try {
    const model = genAI.getGenerativeModel({
      model: "gemini-1.5-flash",
      generationConfig: { responseMimeType: "application/json" }
    });

    const activeAlertDetails = alerts.slice(0, 8).map(a => `${a.userName} (${a.type} - Severity: ${a.severity})`).join(', ');

    const prompt = `You are the Chief Information Security Officer (CISO) of the bank. Generate a board-ready, CEO-friendly summary of today's cybersecurity posture.
    The response must be detailed, comprehensive, and professional (spanning 300 to 500 words).
    
    System Statistics:
    - Total Transactions processed: ${stats.totalTransactions}
    - Total Threats Detected: ${stats.threatsDetected}
    - High-Risk Employee Profiles: ${stats.highRiskAccounts}
    - Quantum Readiness: ${stats.quantumRiskLevel}

    Recent Threat Incidents:
    ${activeAlertDetails}

    You MUST output valid JSON only. The JSON must match the following schema:
    {
      "threatLevel": "Low" | "Elevated" | "High" | "Critical",
      "financialImpact": "string (estimate money saved by blocked transfers e.g. ₹17.5 Lakhs preserved)",
      "businessRisk": "string (highly detailed explanation of organizational risk)",
      "immediateActions": ["string", "string"],
      "futureRecommendations": ["string", "string"],
      "narrative": "string (a professional, highly detailed, 300+ word narrative overview summarizing the day's security operations, high-risk cases, quantum cryptanalysis vulnerability, and overall posture)",
      "aiModel": "Gemini 1.5 Flash"
    }`;

    const result = await model.generateContent(prompt);
    return JSON.parse(result.response.text());

  } catch (err) {
    console.error("Gemini executive summary compilation failed:", err.message);
    return generateExecutiveSummaryFallback(stats, alerts, `AI service temporarily unavailable. Showing rule-based analysis. Error: ${err.message}`);
  }
}

// ----------------------------------------------------
// FALLBACK HELPER FACTORIES
// ----------------------------------------------------

function makeAnalysisFallback(fallbackResult, user, errorNotice) {
  return {
    riskScore: fallbackResult.riskScore,
    threatCategory: fallbackResult.threatType,
    executiveSummary: `[Fallback Mode] Heuristic alerts triggered on ${user.name}'s account. An anomalous access attempt was flagged that deviates from established baseline parameters. Further correlation sweeps are running.`,
    rootCause: `Rule-based analysis isolated: ${fallbackResult.indicators.join(". ") || "Standard transaction boundaries matching baseline."}`,
    explainableAIReasoning: `${errorNotice} Rule-based calculation flags: ${fallbackResult.indicators.join('; ')}. Confidence assessed at ${fallbackResult.confidence}%. Action lockout applied to target profile.`,
    confidenceLevel: fallbackResult.confidence,
    businessImpact: fallbackResult.riskScore >= 75 
      ? "High exposure risk. Immediate potential capital exfiltration targeting Core Swift Ledger databases. Recommendation: freeze all transaction routing modules immediately." 
      : "Low operational impact. Baseline matches 98% profile parameters.",
    fraudPattern: fallbackResult.threatType,
    insiderThreatPossibility: fallbackResult.threatType === "Insider Threat" ? "High probability of insider credentials compromise or malicious exfiltration" : "Low baseline indicator",
    recommendedActions: fallbackResult.recommendations,
    nextPossibleAttack: fallbackResult.riskScore >= 75 ? "Attacker will attempt password resets, privilege escalation, or further beneficiary sweeps." : "None. Additional log queries will run in background.",
    socAnalystNotes: "Auto-remediation session lockout active on account credentials. Out-of-band manager validation pending.",
    mitreAttackMapping: fallbackResult.riskScore >= 75 ? ["T1078 (Valid Accounts)", "T1586 (Impossible Travel)"] : [],
    aiModel: "Rule-Based Fallback Engine",
    isFallback: true
  };
}

function getFallbackChatResponse(message, stats, highRisk) {
  const lowerMsg = message.toLowerCase();
  
  if (lowerMsg.includes("rahul")) {
    return `### Executive Summary
Rahul Sharma (Wealth Management, User ID: U001) is marked as Suspicious with an elevated Risk Score of 88%.

### Threat Category
Account Takeover (ATO) / Impossible Travel

### Technical Analysis & Evidence
Our rule-based engine detected a critical login location divergence:
• **Login Location Mismatch:** Baseline session active in Coimbatore office node. Within 12 minutes, a successful login was authenticated from Delhi using an unmapped Windows Laptop terminal.
• **Travel Velocity Violation:** Travel between Coimbatore and Delhi would require a traversal speed of 1,200 km/h.
• **High-Risk Transaction:** Immediately after the Delhi login, a transfer of **₹2,50,000** was requested targeting a new Zerodha beneficiary.

### Root Cause
Session hijacking via credential theft followed by immediate mutual fund payout request.

### Immediate Actions
• Active session from Delhi terminated.
• Account marked suspended.
• Outbound wire routing to Zerodha held in escrow.`;
  }
  
  if (lowerMsg.includes("priya")) {
    return `### Executive Summary
Priya Nair (Treasury, User ID: U002) is flagged with a Critical Risk Score of 94%.

### Threat Category
Insider Threat / Data Exfiltration

### Technical Analysis & Evidence
• **Network Signature:** Session initiated via a known Tor exit node IP.
• **Temporal Anomaly:** Active database queries executed at 2:30 AM (outside standard business hours).
• **Transactional Risk:** Attempted to dispatch an offshore Swift wire transfer of **₹15,00,000** to a Singapore beneficiary bank.

### Root Cause
Unauthorized privilege escalation and attempts to exfiltrate core treasury ledger files.

### Immediate Actions
• Freeze treasury vault biometric authorization.
• Halt active Swift wire payout routing.
• Revoke all database active sessions.`;
  }

  if (lowerMsg.includes("risk score") || lowerMsg.includes("explain risk")) {
    return `### Executive Summary
Sentinel AI calculates Risk Scores from 0 to 100 by aggregating weighted heuristic threat scores:

### Technical Analysis
Heuristic Weights:
• **Impossible Travel / Velocity Anomaly:** +35 points
• **Outsized Wire Transfers (>10x average):** +30 points
• **Unrecognized Device Signature:** +25 points
• **New Location Node Access:** +20 points
• **Brute Force Login Failures (>3 attempts):** +20 points
• **Active VPN / Proxy Route:** +15 points
• **Recent Password Modifications:** +10 points

### Root Cause
Scores exceeding 75 trigger instant SOC alerts, and automated active session terminations are enforced.`;
  }

  if (lowerMsg.includes("quantum")) {
    return `### Executive Summary
Quantum Readiness assessment reveals high exposure to Harvest Now Decrypt Later (HNDL) vectors.

### Technical Analysis & Recommendations
• **Vulnerability Status:** 84% of outer-gateway HTTPS routers rely on classical asymmetric algorithms (RSA-2048/ECC) which are vulnerable to CRQC decryption.
• **Readiness Score:** Currently rated 42/100.
• **Immediate Actions:** Accelerate core database updates and migrate TLS endpoints to Kyber-1024 / Dilithium hybrid suites.`;
  }

  return `### Executive Summary
Sentinel AI Operations briefing. Monitoring ${stats.totalTransactions} transactions and ${stats.securityEvents} total events.

### Technical Analysis
• Active threats index: ${stats.threatsDetected}
• High risk accounts flagged: ${stats.highRiskAccounts}
• High risk profiles: ${highRisk.map(u => u.name).join(', ')}

### Immediate Actions
• Deploy regular sweep scans on Core RTGS pathways.
• Review biometric keys log logs.`;
}

function generateReportFallback(user, transactions, logins, alerts, errorNotice) {
  return `# INCIDENT AUDIT REPORT: ${user.name} (FALLBACK REPORT)

> [!WARNING]
> **${errorNotice}**

## Executive Summary
This report summarizes critical security anomalies flagged on ${user.name}'s account (ID: ${user.id}). Heuristic analysis assigned a risk score of **${user.riskScore}%** with a current status of **${user.currentStatus}**.

## Threat Classification
* **Assigned Threat Category:** ${user.riskScore >= 75 ? 'Account Takeover (ATO)' : 'Credential Abuse'}
* **Indicators:** ${user.details}

## Technical Analysis
The account baseline was violated by a location mismatch and hardware user-agent signature changes. The travel velocity calculations indicate impossible physical traversal between logs.

## Evidence
* Telemetry indicates IP routes origin location mismatch.
* Unrecognized device user-agent string signature matches general ATO patterns.
* Outsized wire transfer request amount: ₹${transactions[0]?.amount || '0'}.

## Incident Timeline
* **09:43:** Base login profile verification in ${user.baseLocation}.
* **10:00:** Anomaly Login success coordinates logged (Location: ${logins[0]?.location || 'Delhi'}, Device: ${logins[0]?.device || 'Windows Laptop'}).
* **10:05:** Transaction requested (Merchant: ${transactions[0]?.merchant || 'N/A'}, Amount: ₹${transactions[0]?.amount || '0'}).
* **10:09:** System auto-remediation triggers session termination and credential lockouts.

## Business Impact
Immediate transaction hold prevents exfiltration of funds. Total exposed value: ₹${transactions[0]?.amount || '0'}.

## Root Cause
Baseline profile mismatch: Authentication location travel velocity failure and unrecognized device configuration.

## Recommendations
1. Terminate all active API tokens for target ID.
2. Reset credential hashes.
3. Reset biometric session flags.

## SOC Notes
Heuristic triggers committed to local system ledger. Session revoked.

## Next Steps
Analyst verification required to authorize credential release.
`;
}

function generatePredictionsFallback(user, alerts, errorNotice = "") {
  const isHighRisk = user.riskScore >= 70;
  
  return {
    predictions: [
      {
        action: isHighRisk ? "Password Reset Attempt" : "Credential Theft",
        confidence: isHighRisk ? 85 : 15,
        mitigation: "Blacklist IP and mandate hardware-bound FIDO2 token authentication."
      },
      {
        action: isHighRisk ? "Data Exfiltration" : "Privilege Escalation",
        confidence: isHighRisk ? 72 : 8,
        mitigation: "Implement rate-limiting controls on database query modules."
      },
      {
        action: isHighRisk ? "Beneficiary Addition" : "Structured Layering",
        confidence: isHighRisk ? 68 : 5,
        mitigation: "Bypass verification bypass rules; hold transfer payouts for 24h."
      }
    ],
    overallRiskIndex: user.riskScore >= 90 ? "Critical" : isHighRisk ? "High" : "Low",
    behavioralDivergence: `Heuristic indicators for ${user.name} show elevated divergence from baseline, pointing towards account credentials compromise.`,
    errorNotice: errorNotice,
    aiModel: "Rule-Based Predictions Engine"
  };
}

function generateExecutiveSummaryFallback(stats, alerts, errorNotice) {
  return {
    threatLevel: stats.threatsDetected > 5 ? "High" : "Elevated",
    financialImpact: "₹17,50,000 Preserved",
    businessRisk: "High vulnerability detected on asymmetric crypto routes (RSA-2048/ECC) exposing platform gateways to Harvest Now Decrypt Later (HNDL) vectors.",
    immediateActions: [
      "Terminate sessions for 2 high-risk employee IDs currently on quarantine hold",
      "Halt swift wire payout requests over ₹10 Lakhs until invoice validation completed"
    ],
    futureRecommendations: [
      "Migrate TLS gateways to Post-Quantum hybrid algorithms (Kyber-1024)",
      "Deploy hardware security keys to Wealth Management staff"
    ],
    narrative: `[Fallback Mode: ${errorNotice}] Sentinel SOC monitored ${stats.totalTransactions} transactions and blocked 3 fraudulent events today, preserving ₹17.5 Lakh in capital. 2 employee accounts remain under automated quarantine for ATO anomalies. High cryptographic vulnerability (84% RSA/ECC usage) represents the primary long-term data security exposure.`,
    aiModel: "Rule-Based Summary Engine",
    isFallback: true
  };
}
