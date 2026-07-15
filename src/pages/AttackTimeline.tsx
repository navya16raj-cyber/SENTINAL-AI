import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSecurity } from '../context/SecurityContext';
import { 
  Play, Pause, RotateCcw, Clock, ShieldAlert, Cpu, 
  Terminal, ShieldCheck 
} from 'lucide-react';

interface TimelineEvent {
  time: string;
  title: string;
  description: string;
  level: 'Low' | 'Medium' | 'High' | 'Critical';
  terminalLogs: string[];
}

interface Scenario {
  userId: string;
  userName: string;
  threatType: string;
  events: TimelineEvent[];
}

export const AttackTimeline: React.FC = () => {
  const { performUserAction } = useSecurity();
  const [selectedScenarioIndex, setSelectedScenarioIndex] = useState(0);
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState<number>(3000); // ms per step
  const [actionDone, setActionDone] = useState(false);
  const terminalEndRef = useRef<HTMLDivElement>(null);

  const scenarios: Scenario[] = [
    {
      userId: "U001",
      userName: "Rahul Sharma",
      threatType: "Account Takeover (ATO)",
      events: [
        { 
          time: "09:55", 
          title: "Brute Force Attack Detected", 
          description: "3 Failed Login attempts detected from Delhi (IP 103.45.210.98).", 
          level: "Low",
          terminalLogs: [
            "SYS_AUTH: Connection established from 103.45.210.98 (Delhi)",
            "SYS_AUTH: Login failure for user 'Rahul Sharma' - incorrect credentials",
            "SYS_AUTH: Login failure for user 'Rahul Sharma' - incorrect credentials",
            "SYS_AUTH: Login failure for user 'Rahul Sharma' - incorrect credentials",
            "WARN: Brute force signature identified on U001. Escalating node audit."
          ]
        },
        { 
          time: "09:57", 
          title: "Device Footprint Mutation", 
          description: "Active session user-agent mismatch: Windows 11 Laptop (Chrome) instead of registered S23 device.", 
          level: "Medium",
          terminalLogs: [
            "SESSION_AUDIT: Token assigned to session_9x72b9a",
            "HW_PROFILE: Client: Windows 11 / Chrome. Expected: Samsung Galaxy S23.",
            "SEC_ENGINE: NEW_DEVICE rule triggered. Risk multiplier updated."
          ]
        },
        { 
          time: "10:00", 
          title: "Impossible Travel Triggered", 
          description: "Session authenticated from Delhi office. Last login 12 minutes ago was in Coimbatore (Speed: 1,200 km/h).", 
          level: "High",
          terminalLogs: [
            "SYS_AUTH: Login SUCCESS for user 'Rahul Sharma'",
            "GEO_AUDIT: Location checked. Current: Delhi. Previous (12m ago): Coimbatore.",
            "VELOCITY_CHECK: Required speed 1,200 km/h. Threshold exceeded.",
            "SEC_ENGINE: IMPOSSIBLE_TRAVEL rule triggered. Risk multiplier active."
          ]
        },
        { 
          time: "10:02", 
          title: "Credentials Modification", 
          description: "Password reset request initiated and approved via bypass code verification.", 
          level: "High",
          terminalLogs: [
            "CRED_SERVICE: Password change request initiated.",
            "CRED_SERVICE: OTP token verification passed.",
            "CRED_SERVICE: Account password successfully modified.",
            "SEC_ENGINE: PASSWORD_MUTED rule triggered. Risk level: High."
          ]
        },
        { 
          time: "10:05", 
          title: "Outsized Wire Payout", 
          description: "Outbound transfer request of ₹2,50,000 initiated to beneficiary 'Zerodha'. Exceeds 10x average.", 
          level: "Critical",
          terminalLogs: [
            "TX_ROUTER: Outbound wire request of ₹2,50,000 to merchant Zerodha.",
            "TX_ROUTER: User average transaction is ₹22,000.",
            "TX_ROUTER: Transaction size exceeds 10x average. Holding transfer.",
            "SEC_ENGINE: TX_OUTSIZED rule triggered. Risk level: Critical."
          ]
        },
        { 
          time: "10:07", 
          title: "AI Sentinel Intervention", 
          description: "ATO prediction model triggers mitigation block. Lockouts dispatched.", 
          level: "Critical",
          terminalLogs: [
            "AI_SENTINEL: ATO prediction confidence 94%. Triggering action.",
            "AUTO_RESPONSE: Invoking mitigateAccountAction('U001', 'freeze')",
            "AUTO_RESPONSE: Session session_9x72b9a revoked and locked.",
            "AUTO_RESPONSE: Outbound transaction TX-0001 (₹2,50,000) BLOCKED.",
            "AI_SENTINEL: Fraud prevented. Account frozen. Status log compiled."
          ]
        }
      ]
    },
    {
      userId: "U002",
      userName: "Priya Nair",
      threatType: "Insider Threat / Data Exfiltration",
      events: [
        { 
          time: "01:15", 
          title: "Out-of-Hours Query", 
          description: "Connected to Core Wealth Ledger database outside business hours (01:15 AM).", 
          level: "Medium",
          terminalLogs: [
            "SYS_LOG: Client connection from internal routing terminal",
            "SEC_AUDIT: Query launched on table: customer_financial_ledgers",
            "WARN: Query hours violate user baseline parameters."
          ]
        },
        { 
          time: "01:30", 
          title: "Tor Node Routing", 
          description: "Connection routed through known Tor exit node IP in Singapore.", 
          level: "High",
          terminalLogs: [
            "NET_MONITOR: Proxy node identified: Singapore Tor Exit Node 122.98.54.12",
            "NET_MONITOR: Active encrypted tunnel established.",
            "SEC_ENGINE: TOR_ROUTE triggered. Suspicious routing coefficient elevated."
          ]
        },
        { 
          time: "02:00", 
          title: "Privilege Abuse Sweep", 
          description: "Attempted to query and export 1,500 customer records in bulk.", 
          level: "High",
          terminalLogs: [
            "SEC_AUDIT: Sweep query requested. Export format: CSV",
            "SEC_AUDIT: Query returned 1,500 rows. Block size: 4.2 MB",
            "SEC_ENGINE: EXPORT_SWEEP rule triggered."
          ]
        },
        { 
          time: "02:15", 
          title: "Outbound Swift Wire", 
          description: "Initiated ₹15,00,000 international Swift wire payout request.", 
          level: "Critical",
          terminalLogs: [
            "TX_ROUTER: Outbound Swift wire submitted to routing ledger.",
            "TX_ROUTER: Target node: OCBC Bank (Singapore)",
            "TX_ROUTER: High-risk ledger bypass code input. Escalating alert."
          ]
        },
        { 
          time: "02:20", 
          title: "AI Analysis Isolation", 
          description: "Gemini correlation identifies anomalous query & transfer patterns. Similarity 8%.", 
          level: "Critical",
          terminalLogs: [
            "AI_SENTINEL: Anomaly analysis running on Priya Nair.",
            "AI_SENTINEL: Insider Threat probability confirmed at 91%.",
            "AI_SENTINEL: Triggering automatic mitigation hold."
          ]
        },
        { 
          time: "02:22", 
          title: "Mitigation Lockouts Enforced", 
          description: "Swift wire payout held in escrow. User credentials revoked and session terminated.", 
          level: "Critical",
          terminalLogs: [
            "AUTO_RESPONSE: Terminating active session tokens.",
            "AUTO_RESPONSE: Invalidate biometric security keys.",
            "AUTO_RESPONSE: Swift transfer TX-9821 held. Risk team alerted."
          ]
        }
      ]
    }
  ];

  const currentScenario = scenarios[selectedScenarioIndex];
  const step = currentScenario.events[currentStep];

  useEffect(() => {
    // Reset steps when scenario changes
    setCurrentStep(0);
    setIsPlaying(true);
  }, [selectedScenarioIndex]);

  useEffect(() => {
    let timer: any;
    if (isPlaying) {
      timer = setTimeout(() => {
        if (currentStep < currentScenario.events.length - 1) {
          setCurrentStep(prev => prev + 1);
        } else {
          setIsPlaying(false);
        }
      }, speed);
    }
    return () => clearTimeout(timer);
  }, [currentStep, isPlaying, speed, currentScenario]);

  useEffect(() => {
    // Auto scroll terminal to bottom
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [currentStep]);

  const handleRestart = () => {
    setCurrentStep(0);
    setIsPlaying(true);
  };

  const handleMitigate = async () => {
    setActionDone(true);
    await performUserAction(currentScenario.userId, 'freeze');
    setTimeout(() => {
      setActionDone(false);
      alert(`Mitigation executed. User ${currentScenario.userName} has been successfully locked and frozen.`);
    }, 1000);
  };

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'Critical': return 'text-soc-red bg-soc-red/10 border-soc-red/20';
      case 'High': return 'text-soc-red/80 bg-soc-red/10 border-soc-red/10';
      case 'Medium': return 'text-soc-yellow bg-soc-yellow/10 border-soc-yellow/20';
      default: return 'text-soc-blue bg-soc-blue/10 border-soc-blue/20';
    }
  };

  const handleScrubberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCurrentStep(parseInt(e.target.value));
    setIsPlaying(false); // Pause on scrub
  };

  return (
    <div className="space-y-6 select-none text-left font-sans">
      
      {/* Title Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-wide">Attack Story Timeline</h2>
          <p className="text-xs text-soc-muted">Replay correlated forensic events detailing multi-vector cybersecurity incidents.</p>
        </div>

        {/* Target Selectors */}
        <div className="flex gap-2 bg-soc-sidebar border border-soc-card p-1.5 rounded-2xl">
          {scenarios.map((sc, idx) => (
            <button
              key={idx}
              onClick={() => setSelectedScenarioIndex(idx)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                selectedScenarioIndex === idx
                  ? 'bg-soc-blue text-white glow-blue/10'
                  : 'text-soc-muted hover:text-white'
              }`}
            >
              {sc.userName} ({sc.events.length} Steps)
            </button>
          ))}
        </div>
      </div>

      {/* Main Movie Player Panel */}
      <div className="p-6 bg-soc-card border border-soc-muted/10 rounded-2xl glass-card flex flex-col space-y-6 relative overflow-hidden">
        
        {/* Scanlines visual effect */}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-soc-blue/5 to-transparent opacity-10 pointer-events-none"></div>

        {/* Top Control Monitor HUD */}
        <div className="flex flex-wrap justify-between items-center gap-4 pb-4 border-b border-soc-muted/5">
          <div className="flex items-center gap-3">
            <span className="text-[10px] font-mono text-soc-muted uppercase tracking-widest">Incident Tracking HUD</span>
            <span className="text-[10px] bg-soc-red/10 text-soc-red border border-soc-red/20 px-2 py-0.5 rounded font-mono font-bold animate-pulse">
              {currentScenario.threatType}
            </span>
          </div>
          <div className="flex items-center gap-3">
            {/* Speed controller */}
            <div className="flex items-center gap-1.5 bg-soc-sidebar border border-soc-card p-1 rounded-xl text-[10px] text-soc-muted font-bold font-mono">
              <span className="pl-1.5">Speed:</span>
              <button 
                onClick={() => setSpeed(4500)} 
                className={`px-2 py-1 rounded-lg ${speed === 4500 ? 'bg-soc-bg text-white' : 'hover:text-white'}`}
              >
                0.5x
              </button>
              <button 
                onClick={() => setSpeed(3000)} 
                className={`px-2 py-1 rounded-lg ${speed === 3000 ? 'bg-soc-bg text-white' : 'hover:text-white'}`}
              >
                1.0x
              </button>
              <button 
                onClick={() => setSpeed(1500)} 
                className={`px-2 py-1 rounded-lg ${speed === 1500 ? 'bg-soc-bg text-white' : 'hover:text-white'}`}
              >
                2.0x
              </button>
            </div>
            
            {/* AI monitor marker */}
            <span className="flex items-center gap-1.5 text-xs text-soc-blue font-mono bg-soc-blue/5 px-2.5 py-1 rounded-full border border-soc-blue/20">
              <Cpu className="w-3.5 h-3.5 text-soc-blue" />
              SWEEP ACTIVE
            </span>
          </div>
        </div>

        {/* Split Screen Screen Display */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          
          {/* Timeline details */}
          <div className="lg:col-span-2 flex flex-col justify-between space-y-4">
            
            {/* Current Active Milestone block */}
            <AnimatePresence mode="wait">
              <motion.div
                key={currentStep}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
                className={`p-5 rounded-2xl border flex items-start gap-4 text-left ${getLevelColor(step.level)}`}
              >
                <div className="p-3 bg-white/5 border border-white/10 rounded-xl text-white">
                  <Clock className="w-6 h-6" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-mono text-soc-muted uppercase font-bold">Milestone #{currentStep + 1}</span>
                    <span className="text-[10px] font-mono text-white bg-black/20 px-2 py-0.5 rounded font-bold">
                      {step.time}
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-white uppercase tracking-wide mt-1.5">{step.title}</h4>
                  <p className="text-xs text-soc-text mt-2 leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Target credentials metadata */}
            <div className="p-4 bg-soc-sidebar/60 border border-soc-muted/5 rounded-2xl text-left space-y-2">
              <span className="text-[10px] font-bold text-soc-muted uppercase tracking-wider block">Security Diagnostics</span>
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="text-[10px] text-soc-muted block">Identity Target</span>
                  <span className="text-white font-bold">{currentScenario.userName}</span>
                </div>
                <div>
                  <span className="text-[10px] text-soc-muted block">Mitigation Status</span>
                  <span className="text-soc-red font-bold font-mono">Quarantine Hold</span>
                </div>
              </div>
            </div>

            {/* Hold/Freeze controls */}
            <button
              onClick={handleMitigate}
              disabled={actionDone}
              className="w-full flex items-center justify-center gap-2 py-3 bg-soc-red hover:bg-soc-red/90 text-white rounded-xl text-xs font-bold cursor-pointer transition-all glow-red/10"
            >
              <ShieldAlert className="w-4 h-4" />
              {actionDone ? "Freezing routing modules..." : "Execute Automated Lockout"}
            </button>
          </div>

          {/* Raw terminal display */}
          <div className="lg:col-span-3 bg-black/70 border border-soc-card rounded-2xl p-5 flex flex-col h-[280px] overflow-hidden relative">
            <div className="absolute top-3 right-3 flex items-center gap-1.5 text-[9px] text-soc-muted font-mono uppercase bg-soc-bg border border-soc-card px-2 py-0.5 rounded">
              <Terminal className="w-3 h-3 text-soc-blue" />
              Live Console Output
            </div>
            <div className="flex-1 overflow-y-auto font-mono text-[11px] text-soc-muted space-y-2.5 pt-4 text-left">
              {/* Load cumulative logs up to current step */}
              {currentScenario.events.slice(0, currentStep + 1).map((ev, sIdx) => (
                <div key={sIdx} className="space-y-1.5">
                  <div className="text-[10px] text-soc-blue font-bold border-b border-soc-muted/5 pb-0.5">
                    // Log event: {ev.title} ({ev.time})
                  </div>
                  {ev.terminalLogs.map((log, lIdx) => (
                    <div key={lIdx} className="pl-3 leading-relaxed flex gap-2">
                      <span className="text-soc-blue font-bold shrink-0">&gt;</span>
                      <span className={log.includes("FAIL") || log.includes("WARN") || log.includes("BLOCK") ? 'text-soc-red' : 'text-soc-text'}>{log}</span>
                    </div>
                  ))}
                </div>
              ))}
              <div ref={terminalEndRef} />
            </div>
          </div>

        </div>

        {/* Video Scrubber Controller */}
        <div className="pt-4 border-t border-soc-muted/5 space-y-4">
          
          {/* Timeline scrubber progress row */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="p-3 rounded-xl bg-soc-blue hover:bg-soc-blue/90 text-white transition-colors cursor-pointer glow-blue/15"
              title={isPlaying ? "Pause" : "Play"}
            >
              {isPlaying ? <Pause className="w-4.5 h-4.5" /> : <Play className="w-4.5 h-4.5 fill-white" />}
            </button>
            <button
              onClick={handleRestart}
              className="p-3 rounded-xl bg-soc-bg border border-soc-card text-soc-muted hover:text-white transition-colors cursor-pointer"
              title="Restart"
            >
              <RotateCcw className="w-4.5 h-4.5" />
            </button>

            {/* Custom scrubber input */}
            <div className="flex-1 flex items-center gap-4">
              <input
                type="range"
                min={0}
                max={currentScenario.events.length - 1}
                value={currentStep}
                onChange={handleScrubberChange}
                className="flex-1 h-1.5 bg-soc-bg border border-soc-card rounded-lg appearance-none cursor-pointer accent-soc-blue"
              />
              <span className="text-xs font-mono text-soc-muted whitespace-nowrap">
                Step: 0{currentStep + 1} / 0{currentScenario.events.length}
              </span>
            </div>

            <div className="text-xs text-soc-muted font-mono flex items-center gap-1.5 hidden md:flex">
              <ShieldCheck className="w-4 h-4 text-soc-blue" />
              AI AUDIT SECURE
            </div>
          </div>

        </div>

      </div>

      {/* Horizontal Film Strip Timeline milestones cards */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
        {currentScenario.events.map((ev, idx) => {
          const isActive = idx === currentStep;
          const isPassed = idx < currentStep;
          return (
            <div
              key={idx}
              onClick={() => { setCurrentStep(idx); setIsPlaying(false); }}
              className={`p-3 rounded-xl border text-left cursor-pointer transition-all duration-200 ${
                isActive ? 'bg-soc-blue/10 border-soc-blue' :
                isPassed ? 'bg-soc-card/30 border-soc-blue/20 opacity-70' :
                'bg-soc-card/10 border-soc-muted/5 opacity-40 hover:opacity-60'
              }`}
            >
              <span className="text-[9px] font-mono text-soc-muted block">{ev.time}</span>
              <span className="text-[11px] font-bold text-white block mt-1 truncate">{ev.title}</span>
            </div>
          );
        })}
      </div>

    </div>
  );
};
export default AttackTimeline;
