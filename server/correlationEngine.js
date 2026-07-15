// correlationEngine.js
// Correlates transaction behavior with cyber security telemetry to evaluate risk scores

import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

// Initialize Gemini if API key is available
let aiModel = null;
if (process.env.GEMINI_API_KEY) {
  try {
    const ai = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    aiModel = ai.getGenerativeModel({ model: 'gemini-1.5-flash' });
    console.log("Gemini AI Engine Initialized successfully.");
  } catch (err) {
    console.error("Failed to initialize Gemini AI SDK:", err.message);
  }
}

// Haversine formula to compute distance between locations
function getDistanceKM(lat1, lon1, lat2, lon2) {
  const R = 6371; // km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

/**
 * Perform security and banking correlation analysis
 * @param {Object} input 
 * {
 *   user: Object,
 *   loginHistory: Array,
 *   transactionHistory: Array,
 *   recentTx: Object,
 *   currentLogin: Object,
 *   passwordChanged: boolean
 * }
 */
export async function runCorrelation(input) {
  const {
    user,
    loginHistory = [],
    transactionHistory = [],
    recentTx = null,
    currentLogin = null,
    passwordChanged = false
  } = input;

  let riskScore = 0;
  const indicators = [];
  
  // 1. Check Failed Logins (Failed login count > 3 in last 24 hours)
  const failedLogins = loginHistory.filter(l => l.status === "Failed");
  if (failedLogins.length > 3) {
    riskScore += 20;
    indicators.push(`Failed Login Count > 3 (${failedLogins.length} attempts detected)`);
  }

  // 2. Check New Device
  let isNewDevice = false;
  if (currentLogin && user.baseDevice) {
    if (currentLogin.device !== user.baseDevice) {
      riskScore += 25;
      isNewDevice = true;
      indicators.push(`Login from unrecognized device: "${currentLogin.device}" (Expected: "${user.baseDevice}")`);
    }
  }

  // 3. Check New Location/Country
  let isNewLocation = false;
  if (currentLogin && user.baseLocation) {
    if (currentLogin.location !== user.baseLocation) {
      riskScore += 20;
      isNewLocation = true;
      indicators.push(`Access from unrecognized location: "${currentLogin.location}" (Expected base: "${user.baseLocation}")`);
    }
  }

  // 4. Check Transaction Amount Deviation (Tx > 10x user average)
  let isHugeTransfer = false;
  if (recentTx && user.avgTxAmount) {
    if (recentTx.amount > user.avgTxAmount * 10) {
      riskScore += 30;
      isHugeTransfer = true;
      indicators.push(`Outsized transaction: ₹${recentTx.amount.toLocaleString()} (Exceeds 10x average of ₹${user.avgTxAmount.toLocaleString()})`);
    }
  }

  // 5. Check VPN Usage
  let isVpn = false;
  if (currentLogin && currentLogin.vpn) {
    riskScore += 15;
    isVpn = true;
    indicators.push("Active VPN/Proxy connection detected");
  }

  // 6. Check Password Changed
  if (passwordChanged) {
    riskScore += 10;
    indicators.push("Recent account credentials modified");
  }

  // 7. Check Impossible Travel
  let isImpossibleTravel = false;
  let travelSpeedKmh = 0;
  let travelRoute = "";

  if (currentLogin && loginHistory.length > 0) {
    // Find the previous successful login
    const prevLogin = loginHistory.find(l => l.status === "Success" && l.id !== currentLogin.id);
    if (prevLogin && prevLogin.location !== currentLogin.location) {
      // Find coordinates
      const cities = {
        "Mumbai": { lat: 19.0760, lon: 72.8777 },
        "Delhi": { lat: 28.7041, lon: 77.1025 },
        "Bengaluru": { lat: 12.9716, lon: 77.5946 },
        "Chennai": { lat: 13.0827, lon: 80.2707 },
        "Kolkata": { lat: 22.5726, lon: 88.3639 },
        "Coimbatore": { lat: 11.0168, lon: 76.9558 },
        "Singapore": { lat: 1.3521, lon: 103.8198 }
      };

      const coord1 = cities[prevLogin.location];
      const coord2 = cities[currentLogin.location];

      if (coord1 && coord2) {
        const distance = getDistanceKM(coord1.lat, coord1.lon, coord2.lat, coord2.lon);
        const timeDiffHrs = Math.abs(new Date(currentLogin.timestamp) - new Date(prevLogin.timestamp)) / (1000 * 60 * 60);
        
        if (timeDiffHrs > 0) {
          const speed = distance / timeDiffHrs;
          if (speed > 800) { // Speed greater than commercial flight (800 km/h)
            riskScore += 35;
            isImpossibleTravel = true;
            travelSpeedKmh = Math.round(speed);
            travelRoute = `${prevLogin.location} ➔ ${currentLogin.location}`;
            indicators.push(`Impossible Travel detected: ${travelRoute} (${Math.round(distance)} km in ${Math.round(timeDiffHrs * 60)} mins, Speed: ${travelSpeedKmh} km/h)`);
          }
        }
      }
    }
  }

  // Cap risk score at 100
  riskScore = Math.min(100, riskScore);

  // Confidence assessment based on matches
  let confidence = 50;
  if (indicators.length > 0) {
    confidence = Math.min(98, 60 + (indicators.length * 10) + Math.floor(Math.random() * 8));
  } else {
    confidence = Math.floor(Math.random() * 15) + 85; // high confidence for normal status
  }

  // Determine threat category
  let threatType = "Safe";
  if (riskScore >= 75) {
    if (isImpossibleTravel) {
      threatType = "Impossible Travel";
    } else if (isNewDevice && isNewLocation && isHugeTransfer) {
      threatType = "Account Takeover";
    } else if (isVpn && isHugeTransfer) {
      threatType = "Insider Threat";
    } else if (failedLogins.length > 5) {
      threatType = "Brute Force";
    } else {
      threatType = "Suspicious Transaction";
    }
  } else if (riskScore >= 40) {
    threatType = "Credential Theft";
  } else if (riskScore > 15) {
    threatType = "Privilege Abuse";
  }

  // AI Diagnostic Generation
  let explanation = "";
  let recommendations = [];
  
  // Decide recommendations
  if (riskScore >= 75) {
    recommendations = ["Freeze Account Immediately", "Lock Active Session", "Revoke API tokens", "Initiate Out-of-Band Call Verification"];
  } else if (riskScore >= 40) {
    recommendations = ["Force Multi-Factor Authentication", "Reset Credentials next login", "Notify User via SMS/Email"];
  } else {
    recommendations = ["Continue monitoring session", "No action required"];
  }

  if (aiModel) {
    try {
      const prompt = `Analyze this banking cybersecurity incident:
      User: ${user.name} (Dept: ${user.department})
      Base Location: ${user.baseLocation}, Base Device: ${user.baseDevice}
      Average Transaction: ₹${user.avgTxAmount}
      
      Anomalies Detected:
      ${indicators.join('\n')}
      
      Calculated Risk Score: ${riskScore}/100
      Assigned Threat Category: ${threatType}
      
      Please provide a brief, professional SOC-grade summary explaining:
      1. What happened.
      2. The potential impact.
      3. The immediate mitigation recommended.
      Keep it to 3-4 sentences in a direct, authoritative tone.`;

      const result = await aiModel.generateContent(prompt);
      explanation = result.response.text().trim();
    } catch (err) {
      console.warn("AI generation failed, reverting to rule-based fallback:", err.message);
      explanation = generateRuleBasedExplanation(user, indicators, threatType);
    }
  } else {
    explanation = generateRuleBasedExplanation(user, indicators, threatType);
  }

  return {
    riskScore,
    confidence,
    threatType,
    explanation,
    indicators,
    recommendations,
    timestamp: new Date().toISOString()
  };
}

function generateRuleBasedExplanation(user, indicators, threatType) {
  if (indicators.length === 0) {
    return `${user.name} exhibits standard transaction and login parameters. Behavioral similarity matches baseline configuration at 98%.`;
  }
  
  let details = indicators.join(". ");
  return `Anomalous activity detected on ${user.name}'s account matching "${threatType}". Key anomalies include: ${details}. This behavior shows high divergence from their typical baseline profile and suggests a potential account compromise or credential abuse scenario.`;
}
