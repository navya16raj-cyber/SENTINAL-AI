// dataGenerator.js
// Generates realistic banking and cybersecurity telemetry data for Sentinel AI

const LOCATIONS = [
  { city: "Mumbai", state: "Maharashtra", lat: 19.0760, lon: 72.8777 },
  { city: "Delhi", state: "Delhi", lat: 28.7041, lon: 77.1025 },
  { city: "Bengaluru", state: "Karnataka", lat: 12.9716, lon: 77.5946 },
  { city: "Chennai", state: "Tamil Nadu", lat: 13.0827, lon: 80.2707 },
  { city: "Kolkata", state: "West Bengal", lat: 22.5726, lon: 88.3639 },
  { city: "Coimbatore", state: "Tamil Nadu", lat: 11.0168, lon: 76.9558 },
  { city: "Hyderabad", state: "Telangana", lat: 17.3850, lon: 78.4867 },
  { city: "Pune", state: "Maharashtra", lat: 18.5204, lon: 73.8567 },
  { city: "Ahmedabad", state: "Gujarat", lat: 23.0225, lon: 72.5714 }
];

const DEVICES = [
  "Samsung Galaxy S23 (Android 14)",
  "iPhone 15 Pro (iOS 17)",
  "Windows 11 Laptop (Chrome)",
  "MacBook Pro M3 (Safari)",
  "OnePlus 11 (Android 13)",
  "iPad Air (iOS 16)",
  "Redmi Note 12 (Android 12)"
];

const DEPARTMENTS = [
  "Retail Banking",
  "Wealth Management",
  "IT Operations",
  "Treasury",
  "Human Resources",
  "Customer Support",
  "Risk Management",
  "Corporate Sales"
];

const MERCHANTS = [
  { name: "Amazon India", category: "E-Commerce" },
  { name: "Flipkart", category: "E-Commerce" },
  { name: "Reliance Digital", category: "Electronics" },
  { name: "Taj Hotels", category: "Travel & Hospitality" },
  { name: "MakeMyTrip", category: "Travel & Hospitality" },
  { name: "Zomato", category: "Food & Dining" },
  { name: "Swiggy", category: "Food & Dining" },
  { name: "Apollo Pharmacy", category: "Healthcare" },
  { name: "DMart", category: "Groceries" },
  { name: "Tata Power", category: "Utilities" },
  { name: "Airtel Pay", category: "Telecommunications" },
  { name: "Zerodha", category: "Investment" },
  { name: "Groww", category: "Investment" },
  { name: "HDFC Mutual Fund", category: "Investment" }
];

// Special High Risk Users and their Scenarios
const HIGH_RISK_USERS = [
  {
    id: "U001",
    name: "Rahul Sharma",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150",
    department: "Wealth Management",
    baseLocation: "Coimbatore",
    baseDevice: "Samsung Galaxy S23 (Android 14)",
    avgTxAmount: 22000,
    currentStatus: "Suspicious",
    scenario: "Account Takeover",
    riskScore: 88,
    details: "Multiple failed logins from Windows Laptop in Delhi followed by a successful login and an immediate ₹2.5 Lakh transfer to a new account, completed by a password reset."
  },
  {
    id: "U002",
    name: "Priya Nair",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150",
    department: "Treasury",
    baseLocation: "Mumbai",
    baseDevice: "MacBook Pro M3 (Safari)",
    avgTxAmount: 180000,
    currentStatus: "Critical",
    scenario: "Insider Threat",
    riskScore: 94,
    details: "Treasury analyst accessing high-value transaction modules at 2:30 AM from a Tor exit node IP, attempting to transfer ₹15 Lakh to an offshore account in Singapore."
  },
  {
    id: "U003",
    name: "Amit Patel",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150",
    department: "IT Operations",
    baseLocation: "Bengaluru",
    baseDevice: "Windows 11 Laptop (Chrome)",
    avgTxAmount: 5000,
    currentStatus: "Suspicious",
    scenario: "Privilege Abuse",
    riskScore: 78,
    details: "Database administrator downloaded large customers list (10,000+ entries) and modified schema access keys on core ledger outside business hours."
  },
  {
    id: "U004",
    name: "Sneha Reddy",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",
    department: "Retail Banking",
    baseLocation: "Delhi",
    baseDevice: "OnePlus 11 (Android 13)",
    avgTxAmount: 15000,
    currentStatus: "Suspicious",
    scenario: "Brute Force",
    riskScore: 72,
    details: "14 failed password attempts in 5 minutes followed by a successful login. Attempted to raise transaction limits."
  },
  {
    id: "U005",
    name: "Rajesh Sen",
    avatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150",
    department: "Customer Support",
    baseLocation: "Kolkata",
    baseDevice: "Windows 11 Laptop (Chrome)",
    avgTxAmount: 8000,
    currentStatus: "Critical",
    scenario: "Impossible Travel",
    riskScore: 92,
    details: "Logged in from Coimbatore using base device, and exactly 12 minutes later logged in from Singapore using a Linux workstation. Transfer initiated."
  },
  {
    id: "U006",
    name: "Vikram Sen",
    avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150",
    department: "Corporate Sales",
    baseLocation: "Chennai",
    baseDevice: "iPhone 15 Pro (iOS 17)",
    avgTxAmount: 45000,
    currentStatus: "Suspicious",
    scenario: "Quantum Risk",
    riskScore: 81,
    details: "Large volumes of encrypted SSL/TLS session data harvested (Harvest Now Decrypt Later). Communication is using outdated RSA-2048 keys showing vulnerability."
  },
  {
    id: "U007",
    name: "Meera Joshi",
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150",
    department: "Wealth Management",
    baseLocation: "Pune",
    baseDevice: "Samsung Galaxy S23 (Android 14)",
    avgTxAmount: 60000,
    currentStatus: "Suspicious",
    scenario: "Money Laundering",
    riskScore: 84,
    details: "Layering attempt: 8 rapid small transactions of exactly ₹49,999 (just below PAN card reporting limits) in 30 minutes to different accounts."
  },
  {
    id: "U008",
    name: "Rohan Das",
    avatar: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150",
    department: "Retail Banking",
    baseLocation: "Hyderabad",
    baseDevice: "iPhone 15 Pro (iOS 17)",
    avgTxAmount: 12000,
    currentStatus: "Suspicious",
    scenario: "Credential Theft",
    riskScore: 75,
    details: "Phishing victim. Logged in from a domain matching 'sentiinel-secure.bank' and authorized a device swap token."
  },
  {
    id: "U009",
    name: "Karan Johar",
    avatar: "https://images.unsplash.com/photo-1542909168-82c3e7fdca5c?w=150",
    department: "IT Operations",
    baseLocation: "Delhi",
    baseDevice: "Windows 11 Laptop (Chrome)",
    avgTxAmount: 2000,
    currentStatus: "Suspicious",
    scenario: "Bot Attack",
    riskScore: 79,
    details: "Automated API scraper running 100 requests per second against the loan disbursement query page."
  },
  {
    id: "U010",
    name: "Anjali Gupta",
    avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150",
    department: "Corporate Sales",
    baseLocation: "Mumbai",
    baseDevice: "MacBook Pro M3 (Safari)",
    avgTxAmount: 110000,
    currentStatus: "Suspicious",
    scenario: "Suspicious Transaction",
    riskScore: 80,
    details: "Unusually large wire transfer of ₹25 Lakh to an unknown domestic vendor account without standard invoice upload."
  }
];

// Add 10 more to reach the 20 High Risk Users required
for (let i = 11; i <= 20; i++) {
  const locIndex = i % LOCATIONS.length;
  const deptIndex = i % DEPARTMENTS.length;
  const devIndex = i % DEVICES.length;
  HIGH_RISK_USERS.push({
    id: `U0${i}`,
    name: `User ${i} (Demo)`,
    avatar: `https://images.unsplash.com/photo-${1500000000000 + i * 10000}?w=150`,
    department: DEPARTMENTS[deptIndex],
    baseLocation: LOCATIONS[locIndex].city,
    baseDevice: DEVICES[devIndex],
    avgTxAmount: Math.floor(Math.random() * 50000) + 10000,
    currentStatus: i % 3 === 0 ? "Critical" : "Suspicious",
    scenario: i % 2 === 0 ? "Impossible Travel" : "Account Takeover",
    riskScore: Math.floor(Math.random() * 25) + 70, // 70-95
    details: `Automated threat detection indicates high risk behavior patterns including anomalous transactions and unrecognized network routes.`
  });
}

// Full dataset generators
export function generateData() {
  const users = [...HIGH_RISK_USERS];
  
  // Create another 80 low risk background users
  for (let i = 21; i <= 100; i++) {
    const loc = LOCATIONS[i % LOCATIONS.length];
    const dept = DEPARTMENTS[i % DEPARTMENTS.length];
    const dev = DEVICES[i % DEVICES.length];
    users.push({
      id: `U0${i}`,
      name: `Employee ${i}`,
      avatar: `https://images.unsplash.com/photo-${1500000000000 + i * 15000}?w=150`,
      department: dept,
      baseLocation: loc.city,
      baseDevice: dev,
      avgTxAmount: Math.floor(Math.random() * 15000) + 5000,
      currentStatus: "Safe",
      scenario: "None",
      riskScore: Math.floor(Math.random() * 20) + 5, // 5-25
      details: "Normal operational profiles with no active alerts."
    });
  }

  const transactions = [];
  const logins = [];
  const alerts = [];
  
  const now = new Date();
  
  // 1. Generate core security alerts first based on high risk scenarios
  // To have exactly 100 alerts as requested:
  // We'll generate 25 critical/high alerts for high-risk users, and 75 low/medium background alerts.
  
  users.forEach((user, idx) => {
    if (user.riskScore >= 70) {
      // High risk alerts
      const timeOffset = Math.floor(Math.random() * 24 * 60 * 60 * 1000); // within last 24h
      const alertTime = new Date(now.getTime() - timeOffset);
      alerts.push({
        id: `AL-${1000 + alerts.length}`,
        userId: user.id,
        userName: user.name,
        type: user.scenario,
        severity: user.riskScore > 90 ? "Critical" : "High",
        riskScore: user.riskScore,
        confidence: Math.floor(Math.random() * 15) + 80, // 80-95%
        time: alertTime.toISOString(),
        location: user.baseLocation === "Coimbatore" ? "Delhi" : LOCATIONS[Math.floor(Math.random() * LOCATIONS.length)].city,
        device: user.baseDevice.includes("Windows") ? "Linux Workstation" : "Windows 11 Laptop (Chrome)",
        status: "Active",
        explanation: user.details
      });
    }
  });

  // Fill up alerts to exactly 100
  while (alerts.length < 100) {
    const randomUser = users[Math.floor(Math.random() * users.length)];
    const timeOffset = Math.floor(Math.random() * 7 * 24 * 60 * 60 * 1000); // last 7 days
    const alertTime = new Date(now.getTime() - timeOffset);
    const severity = Math.random() > 0.7 ? "Medium" : "Low";
    const risk = severity === "Medium" ? Math.floor(Math.random() * 20) + 40 : Math.floor(Math.random() * 20) + 15;
    
    const types = ["Suspicious Transaction", "Failed Login", "VPN Login", "Out of Hours Access", "Quantum Risk"];
    const type = types[Math.floor(Math.random() * types.length)];
    
    alerts.push({
      id: `AL-${1000 + alerts.length}`,
      userId: randomUser.id,
      userName: randomUser.name,
      type: type,
      severity: severity,
      riskScore: risk,
      confidence: Math.floor(Math.random() * 30) + 60,
      time: alertTime.toISOString(),
      location: randomUser.baseLocation,
      device: randomUser.baseDevice,
      status: Math.random() > 0.4 ? "Resolved" : "Active",
      explanation: `System identified anomalous activity matching ${type} flags with normal thresholds.`
    });
  }

  // Sort alerts by time desc
  alerts.sort((a, b) => new Date(b.time) - new Date(a.time));

  // 2. Generate 500 Login Events
  // We make sure the high risk users have their corresponding failed logins in the database.
  // Rahul: 3 failed, then success
  // Sneha: 14 failed, then success
  // Priya: 1 Tor login
  
  // Specific login profiles:
  // Rahul (U001) ATO timeline
  const u001LTime = new Date(now.getTime() - 2 * 60 * 60 * 1000); // 2h ago
  for (let i = 0; i < 3; i++) {
    logins.push({
      id: `LOG-0001-${i}`,
      userId: "U001",
      timestamp: new Date(u001LTime.getTime() - (10 - i) * 60 * 1000).toISOString(),
      device: "Windows 11 Laptop (Chrome)",
      ip: "103.45.210.98",
      location: "Delhi",
      status: "Failed",
      vpn: false
    });
  }
  logins.push({
    id: `LOG-0001-S`,
    userId: "U001",
    timestamp: u001LTime.toISOString(),
    device: "Windows 11 Laptop (Chrome)",
    ip: "103.45.210.98",
    location: "Delhi",
    status: "Success",
    vpn: false
  });

  // Sneha (U004) Brute Force timeline
  const u004LTime = new Date(now.getTime() - 4 * 60 * 60 * 1000); // 4h ago
  for (let i = 0; i < 14; i++) {
    logins.push({
      id: `LOG-0004-${i}`,
      userId: "U004",
      timestamp: new Date(u004LTime.getTime() - (15 - i) * 60 * 1000).toISOString(),
      device: "Unknown Device",
      ip: "185.220.101.4",
      location: "Mumbai",
      status: "Failed",
      vpn: true
    });
  }
  logins.push({
    id: `LOG-0004-S`,
    userId: "U004",
    timestamp: u004LTime.toISOString(),
    device: "Unknown Device",
    ip: "185.220.101.4",
    location: "Mumbai",
    status: "Success",
    vpn: true
  });

  // Priya (U002) Tor/VPN treasury login
  const u002LTime = new Date(now.getTime() - 1 * 60 * 60 * 1000); // 1h ago
  logins.push({
    id: `LOG-0002-S`,
    userId: "U002",
    timestamp: u002LTime.toISOString(),
    device: "MacBook Pro M3 (Safari)",
    ip: "192.42.116.16",
    location: "Singapore", // Tor exit
    status: "Success",
    vpn: true
  });

  // Rajesh (U005) Impossible travel logins
  const u005LTime = new Date(now.getTime() - 3 * 60 * 60 * 1000); // 3h ago
  // Login 1: Coimbatore (Base device, 12 mins prior)
  logins.push({
    id: `LOG-0005-1`,
    userId: "U005",
    timestamp: new Date(u005LTime.getTime() - 12 * 60 * 1000).toISOString(),
    device: "Windows 11 Laptop (Chrome)",
    ip: "117.200.44.12",
    location: "Coimbatore",
    status: "Success",
    vpn: false
  });
  // Login 2: Singapore (Linux workstation)
  logins.push({
    id: `LOG-0005-2`,
    userId: "U005",
    timestamp: u005LTime.toISOString(),
    device: "Linux Workstation",
    ip: "210.12.98.54",
    location: "Singapore",
    status: "Success",
    vpn: true
  });

  // Generate background logins to total 500
  while (logins.length < 500) {
    const randomUser = users[Math.floor(Math.random() * users.length)];
    const timeOffset = Math.floor(Math.random() * 30 * 24 * 60 * 60 * 1000); // last 30 days
    const loginTime = new Date(now.getTime() - timeOffset);
    const loc = LOCATIONS[Math.floor(Math.random() * LOCATIONS.length)];
    const isFailed = Math.random() < 0.05; // 5% failed logins
    const isVpn = Math.random() < 0.08; // 8% VPN usage
    
    logins.push({
      id: `LOG-${1000 + logins.length}`,
      userId: randomUser.id,
      timestamp: loginTime.toISOString(),
      device: DEVICES[Math.floor(Math.random() * DEVICES.length)],
      ip: `49.36.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`,
      location: loc.city,
      status: isFailed ? "Failed" : "Success",
      vpn: isVpn
    });
  }

  // Sort logins by timestamp desc
  logins.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

  // 3. Generate 1000 Transactions
  // High risk transactions
  // Rahul ATO transfer
  transactions.push({
    id: `TX-0001`,
    userId: "U001",
    timestamp: new Date(u001LTime.getTime() + 5 * 60 * 1000).toISOString(), // 5 mins after login
    amount: 250000,
    merchant: "Zerodha",
    location: "Delhi",
    status: "Flagged",
    type: "Transfer",
    flagReason: "Unusual transaction size, new device and location"
  });

  // Priya Insider Threat transfer
  transactions.push({
    id: `TX-0002`,
    userId: "U002",
    timestamp: new Date(u002LTime.getTime() + 10 * 60 * 1000).toISOString(),
    amount: 1500000,
    merchant: "Offshore Account Wire",
    location: "Singapore",
    status: "Flagged",
    type: "Wire Transfer",
    flagReason: "Critical insider threat indicator, Tor connection"
  });

  // Rajesh Impossible travel transfer
  transactions.push({
    id: `TX-0005`,
    userId: "U005",
    timestamp: new Date(u005LTime.getTime() + 5 * 60 * 1000).toISOString(),
    amount: 320000,
    merchant: "HDFC Mutual Fund",
    location: "Singapore",
    status: "Flagged",
    type: "Transfer",
    flagReason: "Impossible travel session transaction"
  });

  // Meera (Layering transactions U007)
  const u007Time = new Date(now.getTime() - 12 * 60 * 60 * 1000);
  for (let i = 0; i < 8; i++) {
    transactions.push({
      id: `TX-0007-${i}`,
      userId: "U007",
      timestamp: new Date(u007Time.getTime() + i * 3 * 60 * 1000).toISOString(), // every 3 mins
      amount: 49999,
      merchant: "Groww",
      location: "Pune",
      status: i > 5 ? "Flagged" : "Completed", // System flags after 6th transaction
      type: "Deposit",
      flagReason: i > 5 ? "Suspected structuring/layering activity" : null
    });
  }

  // Generate background transactions to total 1000
  while (transactions.length < 1000) {
    const randomUser = users[Math.floor(Math.random() * users.length)];
    const timeOffset = Math.floor(Math.random() * 30 * 24 * 60 * 60 * 1000); // 30 days
    const txTime = new Date(now.getTime() - timeOffset);
    const m = MERCHANTS[Math.floor(Math.random() * MERCHANTS.length)];
    
    // Normal amount around average +/- 40%
    const baseAmt = randomUser.avgTxAmount || 15000;
    const deviation = (Math.random() * 0.8 - 0.4) * baseAmt;
    const amount = Math.max(100, Math.floor(baseAmt + deviation));
    
    const isFlagged = Math.random() < 0.02; // 2% flagged transactions
    
    transactions.push({
      id: `TX-${10000 + transactions.length}`,
      userId: randomUser.id,
      timestamp: txTime.toISOString(),
      amount: amount,
      merchant: m.name,
      location: randomUser.baseLocation || "Mumbai",
      status: isFlagged ? "Flagged" : "Completed",
      type: amount > 50000 ? "Transfer" : "Purchase",
      flagReason: isFlagged ? "Random validation threshold check" : null
    });
  }

  // Sort transactions by timestamp desc
  transactions.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

  return {
    users,
    alerts,
    logins,
    transactions
  };
}
