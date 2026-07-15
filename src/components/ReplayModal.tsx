import React, { useState, useEffect } from 'react';
import { useSecurity } from '../context/SecurityContext';
import { Play, Pause, RotateCcw, X, Shield, ShieldAlert, Cpu, AlertTriangle, Key, Laptop, MapPin, DollarSign } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const ReplayModal: React.FC = () => {
  const { activeReplayAlert, setActiveReplayAlert } = useSecurity();
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  const steps = [
    {
      title: "Brute Force Attempt",
      time: "09:55",
      desc: "3 Failed Login attempts detected from Delhi (IP 103.45.210.98).",
      icon: AlertTriangle,
      color: "text-soc-yellow bg-soc-yellow/10 border-soc-yellow/30",
      terminal: [
        "SYS_AUTH: Connection established from 103.45.210.98 (Delhi)",
        "SYS_AUTH: Login failure for user 'Rahul Sharma' - incorrect credentials",
        "SYS_AUTH: Login failure for user 'Rahul Sharma' - incorrect credentials",
        "SYS_AUTH: Login failure for user 'Rahul Sharma' - incorrect credentials",
        "WARN: Brute force signature identified on U001. Escalating node audit."
      ],
      metric: { label: "Risk Score", val: "20%", change: "+20 (Brute Force)" }
    },
    {
      title: "Session Established",
      time: "10:00",
      desc: "Login Success. Location mismatch: Coimbatore ➔ Delhi (Impossible Travel).",
      icon: MapPin,
      color: "text-soc-red bg-soc-red/10 border-soc-red/30",
      terminal: [
        "SYS_AUTH: Login SUCCESS for user 'Rahul Sharma'",
        "GEO_AUDIT: Location checked. Current: Delhi. Previous (12m ago): Coimbatore.",
        "VELOCITY_CHECK: Required speed 1,200 km/h. Threshold exceeded.",
        "SEC_ENGINE: IMPOSSIBLE_TRAVEL rule triggered. Risk multiplier active."
      ],
      metric: { label: "Risk Score", val: "55%", change: "+35 (Impossible Travel)" }
    },
    {
      title: "Device Profile Mutation",
      time: "10:02",
      desc: "Session active on unrecognized device: Windows 11 Laptop (Chrome).",
      icon: Laptop,
      color: "text-soc-blue bg-soc-blue/10 border-soc-blue/30",
      terminal: [
        "SESSION_AUDIT: Token assigned to session_9x72b9a",
        "HW_PROFILE: Client: Windows 11 / Chrome. Expected: Samsung Galaxy S23.",
        "SEC_ENGINE: NEW_DEVICE rule triggered. Risk multiplier updated."
      ],
      metric: { label: "Risk Score", val: "80%", change: "+25 (New Device)" }
    },
    {
      title: "Credential Hijack",
      time: "10:07",
      desc: "Instant password change request received and authenticated.",
      icon: Key,
      color: "text-soc-yellow bg-soc-yellow/10 border-soc-yellow/30",
      terminal: [
        "CRED_SERVICE: Password change request initiated.",
        "CRED_SERVICE: OTP token verification passed.",
        "CRED_SERVICE: Account password successfully modified.",
        "SEC_ENGINE: PASSWORD_MUTED rule triggered. Risk level: High."
      ],
      metric: { label: "Risk Score", val: "90%", change: "+10 (Credentials Mod)" }
    },
    {
      title: "Exfiltration Transfer",
      time: "10:08",
      desc: "Outsized Transfer request of ₹2,50,000 initiated to beneficiary 'Zerodha'.",
      icon: DollarSign,
      color: "text-soc-red bg-soc-red/10 border-soc-red/30",
      terminal: [
        "TX_ROUTER: Outbound wire request of ₹2,50,000 to merchant Zerodha.",
        "TX_ROUTER: User average transaction is ₹22,000.",
        "TX_ROUTER: Transaction size exceeds 10x average. Holding transfer.",
        "SEC_ENGINE: TX_OUTSIZED rule triggered. Risk level: Critical."
      ],
      metric: { label: "Risk Score", val: "100%", change: "+30 (10x Avg Deviation)" }
    },
    {
      title: "AI Sentinel Intervention",
      time: "10:09",
      desc: "Account Takeover (ATO) model confirmed. AI engine enforces block and freezes accounts.",
      icon: ShieldAlert,
      color: "text-soc-green bg-soc-green/10 border-soc-green/30 glow-green",
      terminal: [
        "AI_SENTINEL: ATO prediction confidence 94%. Triggering action.",
        "AUTO_RESPONSE: Invoking mitigateAccountAction('U001', 'freeze')",
        "AUTO_RESPONSE: Session session_9x72b9a revoked and locked.",
        "AUTO_RESPONSE: Outbound transaction TX-0001 (₹2,50,000) BLOCKED.",
        "AI_SENTINEL: Fraud prevented. Account frozen. Status log compiled."
      ],
      metric: { label: "Status", val: "FROZEN", change: "AI Blocked Transfer" }
    }
  ];

  useEffect(() => {
    if (!activeReplayAlert) return;
    
    let timer: any;
    if (isPlaying) {
      timer = setTimeout(() => {
        if (currentStep < steps.length - 1) {
          setCurrentStep(prev => prev + 1);
        } else {
          setIsPlaying(false);
        }
      }, 3000);
    }
    return () => clearTimeout(timer);
  }, [currentStep, isPlaying, activeReplayAlert]);

  if (!activeReplayAlert) return null;

  const step = steps[currentStep];
  const Icon = step.icon;

  const handleRestart = () => {
    setCurrentStep(0);
    setIsPlaying(true);
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4 backdrop-blur-sm select-none">
      <div className="w-full max-w-4xl bg-soc-sidebar border border-soc-card rounded-2xl overflow-hidden shadow-2xl flex flex-col h-[600px] animate-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="p-4 bg-soc-card border-b border-soc-muted/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="bg-soc-red/10 p-2 rounded-lg border border-soc-red/30 text-soc-red glow-red">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-bold text-base text-white">Incident Replay: Suspected Account Takeover</h2>
              <p className="text-xs text-soc-muted">Tracking User: Rahul Sharma (Wealth Management)</p>
            </div>
          </div>
          <button
            onClick={() => setActiveReplayAlert(null)}
            className="p-1 hover:bg-soc-sidebar rounded-lg text-soc-muted hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 grid grid-cols-1 md:grid-cols-5 overflow-hidden">
          
          {/* Left Timeline Panel */}
          <div className="md:col-span-2 border-r border-soc-card bg-soc-bg/40 p-5 overflow-y-auto space-y-4">
            <h3 className="text-xs font-bold text-soc-muted uppercase tracking-wider mb-2">Replay Milestones</h3>
            <div className="relative border-l border-soc-card ml-3 space-y-4 py-2">
              {steps.map((s, idx) => {
                const SIcon = s.icon;
                const isPassed = idx <= currentStep;
                const isActive = idx === currentStep;
                return (
                  <div
                    key={idx}
                    onClick={() => { setCurrentStep(idx); setIsPlaying(false); }}
                    className={`relative pl-7 cursor-pointer transition-all ${isActive ? 'scale-102' : 'hover:opacity-85'}`}
                  >
                    {/* Circle Node */}
                    <span className={`absolute -left-[13px] top-0 h-6 w-6 rounded-full border flex items-center justify-center transition-all ${
                      isActive
                        ? 'bg-soc-blue border-soc-blue text-white shadow-lg glow-blue'
                        : isPassed
                        ? 'bg-soc-card border-soc-blue text-soc-blue'
                        : 'bg-soc-bg border-soc-card text-soc-muted'
                    }`}>
                      <SIcon className="w-3 h-3" />
                    </span>
                    
                    <div className="text-left">
                      <div className="flex justify-between items-center">
                        <span className={`text-xs font-bold ${isActive ? 'text-white' : isPassed ? 'text-soc-muted' : 'text-soc-muted/50'}`}>
                          {s.title}
                        </span>
                        <span className="text-[10px] text-soc-muted font-mono bg-soc-card px-1.5 py-0.5 rounded">
                          {s.time}
                        </span>
                      </div>
                      {isActive && (
                        <p className="text-[11px] text-soc-muted mt-1 leading-normal">
                          {s.desc}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Monitor & Logs Panel */}
          <div className="md:col-span-3 flex flex-col p-6 bg-soc-sidebar space-y-5 overflow-hidden">
            {/* Visual Screen Card */}
            <div className="flex-1 bg-soc-bg border border-soc-card rounded-2xl p-5 flex flex-col overflow-hidden relative">
              {/* Scanline overlay */}
              <div className="absolute inset-0 bg-gradient-to-b from-transparent via-soc-blue/5 to-transparent opacity-10 pointer-events-none"></div>

              {/* Status Header */}
              <div className="flex justify-between items-center mb-4">
                <span className="text-[10px] font-mono text-soc-muted uppercase tracking-widest">
                  Live Security Sandbox
                </span>
                <span className="flex items-center gap-1.5 text-xs text-soc-blue font-mono bg-soc-blue/5 px-2.5 py-1 rounded-full border border-soc-blue/20">
                  <Cpu className="w-3.5 h-3.5" />
                  ANALYSIS RUNNING
                </span>
              </div>

              {/* Main Step Alert Block */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentStep}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className={`p-4 rounded-xl border flex items-start gap-4 text-left ${step.color}`}
                >
                  <span className="p-2 rounded-lg bg-white/5 border border-white/10 shrink-0">
                    <Icon className="w-6 h-6" />
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-bold text-white uppercase tracking-wide">{step.title}</h4>
                      <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-black/25">
                        {step.time}
                      </span>
                    </div>
                    <p className="text-xs text-soc-text mt-1.5 leading-relaxed">
                      {step.desc}
                    </p>
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Terminal Logs */}
              <div className="flex-1 bg-black/60 rounded-xl p-4 mt-4 font-mono text-[11px] text-soc-muted overflow-y-auto space-y-1.5 text-left border border-soc-card">
                {step.terminal.map((log, lIdx) => (
                  <div key={lIdx} className="leading-relaxed">
                    <span className="text-soc-blue font-bold mr-1.5">&gt;</span>
                    {log}
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom Status bar / Risk Gauge */}
            <div className="flex items-center justify-between bg-soc-card border border-soc-muted/5 p-4 rounded-xl">
              <div className="text-left">
                <span className="text-[10px] text-soc-muted font-bold uppercase tracking-wider block">
                  {step.metric.label}
                </span>
                <span className={`text-xl font-bold tracking-wide font-mono ${
                  currentStep === 5 ? 'text-soc-green' : 'text-soc-red'
                }`}>
                  {step.metric.val}
                </span>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-soc-muted font-semibold uppercase tracking-wider block">
                  Heuristic Delta
                </span>
                <span className={`text-xs font-mono font-bold ${
                  currentStep === 5 ? 'text-soc-green' : 'text-soc-red bg-soc-red/5 px-2 py-0.5 border border-soc-red/10 rounded'
                }`}>
                  {step.metric.change}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Video playback controller */}
        <div className="p-4 bg-soc-card border-t border-soc-muted/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="p-2.5 rounded-xl bg-soc-blue hover:bg-soc-blue/90 text-white transition-colors cursor-pointer glow-blue/20"
              title={isPlaying ? "Pause" : "Play"}
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-white" />}
            </button>
            <button
              onClick={handleRestart}
              className="p-2.5 rounded-xl bg-soc-bg border border-soc-card text-soc-muted hover:text-white transition-colors cursor-pointer"
              title="Restart Replay"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          {/* Progress Timeline Tracker */}
          <div className="flex-1 mx-6 flex items-center gap-2">
            <div className="h-1.5 bg-soc-bg border border-soc-card rounded-full flex-1 overflow-hidden">
              <div
                className="h-full bg-soc-blue rounded-full transition-all duration-300 ease-out"
                style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
              ></div>
            </div>
            <span className="text-xs font-mono text-soc-muted whitespace-nowrap">
              0{currentStep + 1} / 0{steps.length}
            </span>
          </div>

          <div className="text-xs text-soc-muted font-mono flex items-center gap-1.5">
            <Shield className="w-4 h-4 text-soc-blue" />
            AI PROTECTED SCENARIO
          </div>
        </div>

      </div>
    </div>
  );
};
export default ReplayModal;
