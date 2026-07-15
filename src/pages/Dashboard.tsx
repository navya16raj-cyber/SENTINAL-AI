import React, { useState, useEffect, useRef } from 'react';
import { useSecurity } from '../context/SecurityContext';
import {
  LineChart, Line, BarChart, Bar, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import {
  ShieldAlert, DollarSign, Activity, Users, Percent, Cpu, Upload, FileText, Play, RotateCcw, ShieldCheck, Terminal
} from 'lucide-react';

// Count-up helper
const AnimatedNumber: React.FC<{ value: number; formatter?: (v: number) => string }> = ({ value, formatter }) => {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    let start = 0;
    const end = value;
    if (start === end) return;
    
    const totalDuration = 1200; // ms
    const incrementTime = 30; // ms
    const totalSteps = totalDuration / incrementTime;
    const stepSize = Math.ceil(end / totalSteps);
    
    const timer = setInterval(() => {
      start += stepSize;
      if (start >= end) {
        setCurrent(end);
        clearInterval(timer);
      } else {
        setCurrent(start);
      }
    }, incrementTime);
    
    return () => clearInterval(timer);
  }, [value]);

  return <span>{formatter ? formatter(current) : current}</span>;
};

interface FeedEvent {
  time: string;
  msg: string;
  severity: 'info' | 'warn' | 'critical';
}

export const Dashboard: React.FC = () => {
  const {
    stats,
    alerts,
    users,
    refreshData,
    resetDemoData,
    setActivePage,
    setSelectedUserId,
    setActiveReplayAlert,
    setAiExplainAlert
  } = useSecurity();

  const [analyzing, setAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<string | null>(null);
  
  // Live SOC Threat Feed states
  const [feedEvents, setFeedEvents] = useState<FeedEvent[]>([
    { time: "22:15:02", msg: "INFO: System telemetry initialized.", severity: "info" },
    { time: "22:16:10", msg: "INFO: Core Swift ledger pathways secure.", severity: "info" },
    { time: "22:17:45", msg: "WARN: Unrecognized device connection handshake requested.", severity: "warn" },
    { time: "22:19:12", msg: "INFO: Post-Quantum TLS handshake upgraded.", severity: "info" },
    { time: "22:20:00", msg: "CRITICAL: Suspicious transfer attempt blocked on Rahul Sharma.", severity: "critical" }
  ]);
  const feedRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (feedRef.current) {
      feedRef.current.scrollTo({ top: feedRef.current.scrollHeight, behavior: 'smooth' });
    }
  }, [feedEvents]);

  // Simulate streaming events in live SOC feed
  useEffect(() => {
    const feedPool = [
      { msg: "INFO: Connection verified from Coimbatore Office (User Rahul Sharma)", severity: "info" },
      { msg: "WARN: VPN Tunnel detected on Treasury routing channel.", severity: "warn" },
      { msg: "INFO: Sentinel AI correlation sweep running on active sessions.", severity: "info" },
      { msg: "CRITICAL: Login velocity mismatch: impossible travel flagged.", severity: "critical" },
      { msg: "CRITICAL: Large transaction ₹2,50,000 held for verification.", severity: "critical" },
      { msg: "INFO: SOC lead resolved security alert code AL-9011.", severity: "info" },
      { msg: "WARN: Failed logins threshold exceeded on wealth manager portal.", severity: "warn" },
      { msg: "CRITICAL: Host lock MITIGATE_FREEZE executed successfully for U001", severity: "critical" },
      { msg: "INFO: NIST Post-Quantum cipher upgrades deployed on Swift routers.", severity: "info" }
    ];

    const interval = setInterval(() => {
      const randomEvent = feedPool[Math.floor(Math.random() * feedPool.length)];
      const now = new Date();
      const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`;
      
      setFeedEvents(prev => {
        const updated = [...prev, { time: timeStr, msg: randomEvent.msg, severity: randomEvent.severity as any }];
        if (updated.length > 25) {
          updated.shift();
        }
        return updated;
      });
    }, 4500);

    return () => clearInterval(interval);
  }, []);

  if (loadingVerify()) {
    return (
      <div className="flex-1 flex items-center justify-center h-full text-soc-blue">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-soc-blue"></div>
      </div>
    );
  }

  function loadingVerify() {
    return !stats;
  }

  const topSuspicious = users.filter(u => u.riskScore >= 60).slice(0, 4);
  const recentAlerts = alerts.slice(0, 5);

  const handleTriggerAnalysis = () => {
    setAnalyzing(true);
    setAnalysisResult(null);
    setTimeout(() => {
      setAnalyzing(false);
      setAnalysisResult("AI Correlator completed: Scanned 1,000 transactions and 500 logins. Calculated 2 anomalous sessions.");
      refreshData();
    }, 2000);
  };

  const threatTrendData = [
    { name: 'Mon', threats: 12 },
    { name: 'Tue', threats: 19 },
    { name: 'Wed', threats: 15 },
    { name: 'Thu', threats: 28 },
    { name: 'Fri', threats: 22 },
    { name: 'Sat', threats: 9 },
    { name: 'Sun', threats: 14 }
  ];

  const riskDistData = stats ? [
    { name: 'Low (<40)', count: stats.riskDistribution.low },
    { name: 'Med (40-70)', count: stats.riskDistribution.medium },
    { name: 'High (70-90)', count: stats.riskDistribution.high },
    { name: 'Crit (>90)', count: stats.riskDistribution.critical }
  ] : [];

  const txVolumeData = [
    { time: '00:00', volume: 15 },
    { time: '04:00', volume: 8 },
    { time: '08:00', volume: 45 },
    { time: '12:00', volume: 110 },
    { time: '16:00', volume: 95 },
    { time: '20:00', volume: 60 }
  ];

  const loginAttemptsData = [
    { hour: '00:00', success: 40, failed: 2 },
    { hour: '04:00', success: 15, failed: 8 },
    { hour: '08:00', success: 120, failed: 4 },
    { hour: '12:00', success: 180, failed: 15 },
    { hour: '16:00', success: 140, failed: 5 },
    { hour: '20:00', success: 90, failed: 12 }
  ];

  const heroCards = [
    { title: "Total Transactions", value: stats?.totalTransactions || 0, icon: DollarSign, color: "text-soc-blue", bg: "bg-soc-blue/10 border-soc-blue/20" },
    { title: "Security Events", value: stats?.securityEvents || 0, icon: Activity, color: "text-white", bg: "bg-soc-card border-soc-muted/10" },
    { title: "Threats Flagged", value: stats?.threatsDetected || 0, icon: ShieldAlert, color: "text-soc-red", bg: "bg-soc-red/10 border-soc-red/20 glow-red/5" },
    { title: "High Risk Accounts", value: stats?.highRiskAccounts || 0, icon: Users, color: "text-soc-yellow", bg: "bg-soc-yellow/10 border-soc-yellow/20 glow-yellow/5" },
    { title: "AI Decision Accuracy", value: 96.8, isPercent: true, icon: Percent, color: "text-soc-green", bg: "bg-soc-green/10 border-soc-green/20" },
    { title: "Quantum Threat Index", value: "CRITICAL", sub: stats?.quantumRiskLevel || "ECC Vulnerable", icon: Cpu, color: "text-soc-red animate-pulse", bg: "bg-soc-red/10 border-soc-red/20" }
  ];

  const handleRowClick = (userId: string) => {
    setSelectedUserId(userId);
    setActivePage('threat-explorer');
  };

  return (
    <div className="space-y-8 select-none font-sans">
      
      {/* Upper header section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-wide">SOC Executive Dashboard</h2>
          <p className="text-xs text-soc-muted">Real-time banking transaction correlation and threat analytics</p>
        </div>

        {/* Hackathon Demo controls */}
        <div className="flex items-center gap-2.5 bg-soc-sidebar border border-soc-card p-2 rounded-2xl">
          <span className="text-[10px] uppercase font-bold text-soc-yellow px-2 font-mono">Demo Control Panel</span>
          <button
            onClick={() => resetDemoData('phishing')}
            className="text-[11px] bg-soc-card hover:bg-soc-blue/20 border border-soc-muted/10 text-soc-text px-3 py-1.5 rounded-xl cursor-pointer transition-colors"
          >
            Deploy Phishing
          </button>
          <button
            onClick={() => resetDemoData('ransomware')}
            className="text-[11px] bg-soc-card hover:bg-soc-blue/20 border border-soc-muted/10 text-soc-text px-3 py-1.5 rounded-xl cursor-pointer transition-colors"
          >
            Deploy Ransomware
          </button>
          <button
            onClick={() => resetDemoData('insider')}
            className="text-[11px] bg-soc-card hover:bg-soc-blue/20 border border-soc-muted/10 text-soc-text px-3 py-1.5 rounded-xl cursor-pointer transition-colors"
          >
            Deploy Insider threat
          </button>
          <button
            onClick={() => resetDemoData('normal')}
            className="p-1.5 bg-soc-bg hover:bg-soc-card border border-soc-card text-soc-muted hover:text-white rounded-xl cursor-pointer transition-colors"
            title="Reset to Baseline"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Hero Metrics Grid with animated numbers */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-6">
        {heroCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div key={idx} className={`p-5 rounded-2xl border ${card.bg} flex flex-col justify-between h-28 glass-card`}>
              <div className="flex justify-between items-center">
                <span className="text-[11px] text-soc-muted font-semibold uppercase tracking-wider">{card.title}</span>
                <Icon className={`w-4 h-4 ${card.color}`} />
              </div>
              <div className="mt-2 text-left">
                <h3 className="text-xl font-bold font-mono tracking-wide text-white">
                  {typeof card.value === 'number' ? (
                    card.isPercent ? (
                      <span><AnimatedNumber value={96} />.8%</span>
                    ) : (
                      <AnimatedNumber value={card.value} />
                    )
                  ) : (
                    card.value
                  )}
                </h3>
                {card.sub && <span className="text-[10px] font-mono text-soc-muted uppercase">{card.sub}</span>}
              </div>
            </div>
          );
        })}
      </div>

      {/* Primary Graphs Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Threat Trend */}
        <div className="p-6 bg-soc-card border border-soc-muted/10 rounded-2xl flex flex-col h-80 glass-card">
          <h3 className="text-xs font-bold text-soc-muted uppercase tracking-wider mb-4 text-left">Incident Log Volume Trend</h3>
          <div className="flex-1 w-full min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={threatTrendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} />
                <YAxis stroke="#94A3B8" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#111827', border: '1px solid #1E293B', borderRadius: '10px' }} />
                <Line type="monotone" dataKey="threats" stroke="#EF4444" strokeWidth={2} dot={{ fill: '#EF4444' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* User Risk Distribution */}
        <div className="p-6 bg-soc-card border border-soc-muted/10 rounded-2xl flex flex-col h-80 glass-card">
          <h3 className="text-xs font-bold text-soc-muted uppercase tracking-wider mb-4 text-left">Internal Employee Risk Distribution</h3>
          <div className="flex-1 w-full min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={riskDistData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} />
                <YAxis stroke="#94A3B8" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#111827', border: '1px solid #1E293B', borderRadius: '10px' }} />
                <Bar dataKey="count" fill="#3B82F6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Transaction Volume */}
        <div className="p-6 bg-soc-card border border-soc-muted/10 rounded-2xl flex flex-col h-80 glass-card">
          <h3 className="text-xs font-bold text-soc-muted uppercase tracking-wider mb-4 text-left">Real-Time transaction Velocity (TPS)</h3>
          <div className="flex-1 w-full min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={txVolumeData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                <XAxis dataKey="time" stroke="#94A3B8" fontSize={11} />
                <YAxis stroke="#94A3B8" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#111827', border: '1px solid #1E293B', borderRadius: '10px' }} />
                <Area type="monotone" dataKey="volume" stroke="#22C55E" fill="rgba(34, 197, 150, 0.1)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Login Success vs Failed */}
        <div className="p-6 bg-soc-card border border-soc-muted/10 rounded-2xl flex flex-col h-80 glass-card">
          <h3 className="text-xs font-bold text-soc-muted uppercase tracking-wider mb-4 text-left">Login Attempts Correlation (Success vs Fail)</h3>
          <div className="flex-1 w-full min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={loginAttemptsData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                <XAxis dataKey="hour" stroke="#94A3B8" fontSize={11} />
                <YAxis stroke="#94A3B8" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#111827', border: '1px solid #1E293B', borderRadius: '10px' }} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="success" name="Successful Logins" fill="#22C55E" radius={[2, 2, 0, 0]} />
                <Bar dataKey="failed" name="Failed Logins (Anomalous)" fill="#EF4444" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Quick Action buttons */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-5 bg-soc-card border border-soc-muted/10 rounded-2xl glass-card">
        <div className="text-left">
          <h4 className="text-sm font-bold text-white">Operational Security Actions</h4>
          <p className="text-[11px] text-soc-muted">Deploy log diagnostics, generate printable reports or run manual AI correlation sweeps.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => setActivePage('upload-logs')}
            className="flex items-center gap-2 px-4 py-2 bg-soc-bg hover:bg-soc-sidebar border border-soc-card text-soc-text text-xs rounded-xl font-bold cursor-pointer transition-colors"
          >
            <Upload className="w-4 h-4 text-soc-blue" />
            Upload Telemetry Logs
          </button>
          
          <button
            onClick={() => setActivePage('incident-reports')}
            className="flex items-center gap-2 px-4 py-2 bg-soc-bg hover:bg-soc-sidebar border border-soc-card text-soc-text text-xs rounded-xl font-bold cursor-pointer transition-colors"
          >
            <FileText className="w-4 h-4 text-soc-yellow" />
            Generate Incident Report
          </button>

          <button
            onClick={handleTriggerAnalysis}
            disabled={analyzing}
            className="flex items-center gap-2 px-5 py-2.5 bg-soc-blue hover:bg-soc-blue/90 text-white text-xs rounded-xl font-bold cursor-pointer transition-all disabled:opacity-55 glow-blue/15"
          >
            <Play className="w-4 h-4 fill-white" />
            {analyzing ? "AI Executing Sweep..." : "Run AI Correlation Sweep"}
          </button>
        </div>

        {analysisResult && (
          <div className="w-full mt-3 p-3 bg-soc-blue/10 border border-soc-blue/20 rounded-xl text-xs text-soc-blue text-left flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" />
              {analysisResult}
            </span>
            <button onClick={() => setAnalysisResult(null)} className="text-[10px] hover:underline font-bold uppercase">Dismiss</button>
          </div>
        )}
      </div>

      {/* Bottom Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Recent Alerts */}
        <div className="lg:col-span-2 p-6 bg-soc-card border border-soc-muted/10 rounded-2xl flex flex-col glass-card">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xs font-bold text-soc-muted uppercase tracking-wider text-left">Recent Security Incidents</h3>
            <button onClick={() => setActivePage('threat-explorer')} className="text-xs text-soc-blue hover:underline">View All Alerts</button>
          </div>
          <div className="overflow-x-auto font-sans">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="border-b border-soc-muted/10 text-soc-muted font-bold">
                  <th className="pb-3 uppercase tracking-wider text-[10px]">Severity</th>
                  <th className="pb-3 uppercase tracking-wider text-[10px]">User</th>
                  <th className="pb-3 uppercase tracking-wider text-[10px]">Threat Type</th>
                  <th className="pb-3 uppercase tracking-wider text-[10px]">Risk Score</th>
                  <th className="pb-3 uppercase tracking-wider text-[10px]">Origin</th>
                  <th className="pb-3 uppercase tracking-wider text-[10px] text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-soc-muted/5">
                {recentAlerts.map((alert) => (
                  <tr key={alert.id} className="hover:bg-soc-sidebar/40 transition-colors group">
                    <td className="py-3.5">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        alert.severity === 'Critical' ? 'bg-soc-red/10 text-soc-red border border-soc-red/20' :
                        alert.severity === 'High' ? 'bg-soc-red/10 text-soc-red/80' :
                        alert.severity === 'Medium' ? 'bg-soc-yellow/10 text-soc-yellow' :
                        'bg-soc-blue/10 text-soc-blue'
                      }`}>
                        {alert.severity}
                      </span>
                    </td>
                    <td onClick={() => handleRowClick(alert.userId)} className="py-3.5 font-bold text-white cursor-pointer hover:underline">
                      {alert.userName}
                    </td>
                    <td className="py-3.5 text-soc-text font-medium">{alert.type}</td>
                    <td className="py-3.5 font-mono font-bold text-white">{alert.riskScore}%</td>
                    <td className="py-3.5 text-soc-muted">{alert.location}</td>
                    <td className="py-3.5 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {/* Gemini explain button */}
                        <button
                          onClick={() => setAiExplainAlert(alert)}
                          className="px-2 py-1 bg-soc-blue/10 hover:bg-soc-blue/20 border border-soc-blue/20 text-soc-blue font-bold rounded-lg text-[10px] cursor-pointer transition-colors"
                        >
                          AI Explain
                        </button>
                        {alert.type === 'Account Takeover' || alert.type === 'Impossible Travel' ? (
                          <button
                            onClick={() => setActiveReplayAlert(alert)}
                            className="px-2.5 py-1 bg-soc-red/10 hover:bg-soc-red/25 border border-soc-red/20 text-soc-red font-bold rounded-lg text-[10px] cursor-pointer transition-colors"
                          >
                            Watch Replay
                          </button>
                        ) : (
                          <button
                            onClick={() => handleRowClick(alert.userId)}
                            className="px-2.5 py-1 bg-soc-bg hover:bg-soc-sidebar border border-soc-muted/10 text-soc-text font-bold rounded-lg text-[10px] cursor-pointer transition-colors"
                          >
                            Inspect
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Column Stack: SOC Threat Feed + Elevated Risk profiles */}
        <div className="flex flex-col gap-6">
          
          {/* Live SOC Threat Feed (Auto-scrolling) */}
          <div className="p-6 bg-soc-card border border-soc-muted/10 rounded-2xl glass-card flex flex-col h-[230px] overflow-hidden text-left relative">
            <div className="absolute top-4 right-4 flex items-center gap-1.5 text-[9px] text-soc-muted font-mono uppercase bg-soc-bg border border-soc-card px-2 py-0.5 rounded">
              <Terminal className="w-3 h-3 text-soc-blue" />
              Live SOC Feed
            </div>
            
            <h3 className="text-xs font-bold text-soc-muted uppercase tracking-wider mb-3">Live Operations Feed</h3>
            
            <div ref={feedRef} className="flex-1 overflow-y-auto space-y-2 font-mono text-[10px] pr-1">
              {feedEvents.map((evt, idx) => (
                <div key={idx} className="flex gap-2 leading-relaxed">
                  <span className="text-soc-blue shrink-0">{evt.time}</span>
                  <span className={`font-medium ${
                    evt.severity === 'critical' ? 'text-soc-red font-bold' :
                    evt.severity === 'warn' ? 'text-soc-yellow' :
                    'text-soc-text'
                  }`}>
                    {evt.msg}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Top Suspicious Accounts */}
          <div className="p-6 bg-soc-card border border-soc-muted/10 rounded-2xl flex flex-col glass-card text-left">
            <h3 className="text-xs font-bold text-soc-muted uppercase tracking-wider mb-4">Top Elevated Risk Profiles</h3>
            <div className="space-y-3">
              {topSuspicious.map((user) => (
                <div
                  key={user.id}
                  onClick={() => handleRowClick(user.id)}
                  className="flex items-center justify-between p-3 rounded-xl bg-soc-sidebar/60 border border-soc-muted/5 hover:border-soc-blue/30 cursor-pointer transition-all duration-200"
                >
                  <div className="flex items-center gap-3">
                    <img src={user.avatar} alt={user.name} className="h-8 w-8 rounded-xl object-cover border border-soc-muted/20" />
                    <div>
                      <h4 className="font-bold text-xs text-white">{user.name}</h4>
                      <span className="text-[10px] text-soc-muted uppercase tracking-wider">{user.department}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] px-2 py-0.5 rounded font-bold ${
                      user.riskScore >= 90 ? 'bg-soc-red/10 text-soc-red border border-soc-red/20' :
                      user.riskScore >= 70 ? 'bg-soc-yellow/10 text-soc-yellow border border-soc-yellow/20' :
                      'bg-soc-blue/10 text-soc-blue border border-soc-blue/20'
                    }`}>
                      {user.riskScore}% Risk
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
export default Dashboard;
