import React, { useState, useEffect } from 'react';
import { useSecurity } from '../context/SecurityContext';
import { 
  ShieldCheck, AlertTriangle, Cpu, DollarSign, Star, 
  Sparkles, TrendingUp, Download 
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

// Simple client-side count-up component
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

export const ExecutiveView: React.FC = () => {
  const { getAIExecutiveSummary } = useSecurity();
  const [summary, setSummary] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [generatingBrief, setGeneratingBrief] = useState(false);

  const savedChartData = [
    { month: 'Feb', blocked: 4 },
    { month: 'Mar', blocked: 9 },
    { month: 'Apr', blocked: 12 },
    { month: 'May', blocked: 15 },
    { month: 'Jun', blocked: 19 },
    { month: 'Jul', blocked: 27 }
  ];

  const loadSummary = async () => {
    setLoading(true);
    try {
      const data = await getAIExecutiveSummary();
      setSummary(data);
    } catch (err) {
      console.error("Failed to compile executive boardroom briefing:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSummary();
  }, []);

  const handleDownloadBrief = () => {
    if (!summary) return;
    setGeneratingBrief(true);
    
    setTimeout(() => {
      // Build markdown layout for SOC Brief
      const content = `# SENTINEL AI - DAILY SOC AUDIT BRIEF
Generated: ${new Date().toLocaleString()}
AI Engine Model: ${summary.aiModel || 'Gemini 1.5 Flash'}
Security Status: CONFIDENTIAL // EXECUTIVE VIEW ONLY

## 1. Executive Operations Summary
${summary.narrative || 'Sentinel SOC correlated banking transactions and blocked active threats.'}

## 2. Telemetry & Posture Metrics
* **Today's Financial Capital Preserved:** ${summary.financialImpact || '₹18,40,000'}
* **Security Posture Score:** 92/100 (Benchmarked)
* **Overall Threat Index:** ${summary.threatLevel || 'Elevated'}
* **Post-Quantum Crypto Migration Status:** 42% (Quantum Vulnerable)

## 3. High Risk Incident Detections
* Blocked active Account Takeovers (Delhi login impossibles).
* Quarantined Tor connections attempting outbound swift routing.

## 4. Immediate Remediation Directives
${(summary.immediateActions || []).map((act: string, idx: number) => `${idx + 1}. [ACTION] ${act}`).join('\n')}

## 5. Strategic Recommendations
${(summary.futureRecommendations || []).map((rec: string, idx: number) => `${idx + 1}. [UPGRADE] ${rec}`).join('\n')}

---
Audit Log verification signature: SEC-ENG-${Date.now().toString().slice(-4)}
`;

      const blob = new Blob([content], { type: 'text/markdown;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.setAttribute("href", url);
      link.setAttribute("download", `Sentinel_AI_Daily_SOC_Brief_${Date.now().toString().slice(-4)}.md`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setGeneratingBrief(false);
    }, 1200);
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse select-none text-left font-sans">
        <div className="h-10 bg-soc-card rounded-2xl w-1/3"></div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="h-28 bg-soc-card rounded-2xl"></div>
          <div className="h-28 bg-soc-card rounded-2xl"></div>
          <div className="h-28 bg-soc-card rounded-2xl"></div>
          <div className="h-28 bg-soc-card rounded-2xl"></div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-80 bg-soc-card rounded-2xl"></div>
          <div className="h-80 bg-soc-card rounded-2xl"></div>
        </div>
      </div>
    );
  }

  const threatLevel = summary?.threatLevel || "Elevated";

  // CEO KPI Cards Setup (8 Cards total)
  const ceoStats = [
    { title: "Money Saved Today", value: "₹18,40,000", sub: "Blocked wire transfers", icon: DollarSign, color: "text-soc-green", bg: "bg-soc-green/10 border-soc-green/20" },
    { title: "Potential Fraud Prevented", value: "32 Cases", sub: "Threat alerts resolved", icon: ShieldCheck, color: "text-soc-blue", bg: "bg-soc-blue/10 border-soc-blue/20" },
    { title: "Critical Threats", value: "3 Profiles active", sub: "Quarantined accounts", icon: AlertTriangle, color: "text-soc-red", bg: "bg-soc-red/10 border-soc-red/20 glow-red/5" },
    { title: "AI Decision Confidence", value: "96.8%", sub: "Validation benchmark", icon: Sparkles, color: "text-soc-yellow", bg: "bg-soc-yellow/10 border-soc-yellow/20" },
    { title: "Overall Risk Level", value: threatLevel.toUpperCase(), sub: "Enterprise threat rating", icon: AlertTriangle, color: "text-soc-yellow", bg: "bg-soc-card border-soc-muted/10" },
    { title: "Quantum Readiness Status", value: "42% Migrated", sub: "ECC/RSA vulnerable", icon: Cpu, color: "text-soc-red animate-pulse", bg: "bg-soc-red/10 border-soc-red/20" },
    { title: "Security posture Score", value: "92 / 100", sub: "Industry standard score", icon: ShieldCheck, color: "text-soc-green", bg: "bg-soc-green/10 border-soc-green/20" },
    { title: "Top Recommendation", value: "FIDO2 Enforce", sub: "Yubikeys deployment", icon: Star, color: "text-soc-blue", bg: "bg-soc-blue/10 border-soc-blue/20" }
  ];

  const directives = [
    ...(summary?.immediateActions || []).map((action: string) => ({
      title: action,
      priority: "Critical Priority",
      desc: "Immediate tactical remediation required to secure active ledger nodes."
    })),
    ...(summary?.futureRecommendations || []).map((rec: string) => ({
      title: rec,
      priority: "Strategic Upgrade",
      desc: "Long-term architecture upgrade recommended to achieve full NIST post-quantum compliance."
    }))
  ];

  return (
    <div className="space-y-6 select-none text-left font-sans">
      
      {/* Title block */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-wide">Boardroom Executive View</h2>
          <p className="text-xs text-soc-muted">Executive summary outlining capital preserved, prevented fraud occurrences, and high-level cybersecurity posture reports.</p>
        </div>

        {/* Dynamic actions */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handleDownloadBrief}
            disabled={generatingBrief}
            className="flex items-center gap-2 px-4 py-2 bg-soc-blue hover:bg-soc-blue/90 text-white text-xs font-bold rounded-xl cursor-pointer transition-colors glow-blue/15"
          >
            <Download className="w-4 h-4" />
            {generatingBrief ? "Compiling SOC Brief..." : "Generate Daily SOC Brief"}
          </button>
          
          <button
            onClick={loadSummary}
            className="flex items-center gap-2 px-4 py-2 bg-soc-sidebar hover:bg-soc-card border border-soc-card text-white text-xs font-bold rounded-xl cursor-pointer transition-colors"
          >
            Refresh Posture
          </button>
        </div>
      </div>

      {/* Fallback warning */}
      {summary?.isFallback && (
        <div className="p-3.5 bg-soc-yellow/10 border border-soc-yellow/20 rounded-2xl text-soc-yellow font-bold text-xs flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 animate-pulse shrink-0" />
          <span>AI service temporarily unavailable. Showing rule-based analysis.</span>
        </div>
      )}

      {/* Money Saved Calculator (Wow Feature Cards) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Card 1: Today's Savings */}
        <div className="p-6 bg-soc-green/10 border border-soc-green/20 rounded-2xl flex items-center justify-between h-28 glass-card">
          <div className="text-left space-y-1">
            <span className="text-[10px] text-soc-muted uppercase font-bold tracking-wider block">Today's Savings Preserved</span>
            <h3 className="text-3xl font-bold font-mono text-soc-green tracking-tight">
              ₹<AnimatedNumber value={1840000} formatter={(v) => v.toLocaleString()} />
            </h3>
            <span className="text-[9px] text-soc-muted block">Correlated AI transaction intercepts</span>
          </div>
          <DollarSign className="w-10 h-10 text-soc-green/40" />
        </div>

        {/* Card 2: Monthly Savings */}
        <div className="p-6 bg-soc-blue/10 border border-soc-blue/20 rounded-2xl flex items-center justify-between h-28 glass-card">
          <div className="text-left space-y-1">
            <span className="text-[10px] text-soc-muted uppercase font-bold tracking-wider block">Monthly Cumulative Savings</span>
            <h3 className="text-3xl font-bold font-mono text-soc-blue tracking-tight">
              ₹<AnimatedNumber value={24000000} formatter={(v) => (v / 10000000).toFixed(1) + ' Crore'} />
            </h3>
            <span className="text-[9px] text-soc-muted block">Calculated institutional fraud avoidance</span>
          </div>
          <TrendingUp className="w-10 h-10 text-soc-blue/40" />
        </div>

        {/* Card 3: Fraud Prevented cases */}
        <div className="p-6 bg-soc-red/10 border border-soc-red/20 rounded-2xl flex items-center justify-between h-28 glass-card">
          <div className="text-left space-y-1">
            <span className="text-[10px] text-soc-muted uppercase font-bold tracking-wider block">Total Fraud Prevented</span>
            <h3 className="text-3xl font-bold font-mono text-soc-red tracking-tight">
              <AnimatedNumber value={32} /> Cases
            </h3>
            <span className="text-[9px] text-soc-muted block">Remediated account takeovers & insider threats</span>
          </div>
          <ShieldCheck className="w-10 h-10 text-soc-red/40" />
        </div>

      </div>

      {/* CEO Strategic Briefing Card */}
      {summary?.narrative && (
        <div className="p-5 bg-soc-blue/5 border border-soc-blue/20 rounded-2xl space-y-2 glass-card">
          <div className="flex justify-between items-center border-b border-soc-blue/10 pb-2">
            <h3 className="text-xs font-bold text-soc-blue uppercase tracking-wider flex items-center gap-1.5">
              <Star className="w-4 h-4 text-soc-blue animate-pulse" />
              CISO Strategic Boardroom Briefing
            </h3>
            <span className="text-[9px] font-mono text-soc-muted">Model: {summary.aiModel || "Gemini 1.5 Flash"}</span>
          </div>
          <p className="text-xs text-soc-text leading-relaxed font-sans font-medium">
            {summary.narrative}
          </p>
        </div>
      )}

      {/* Grid CEO KPI Cards */}
      <div>
        <h3 className="text-xs font-bold text-soc-muted uppercase tracking-wider mb-4">Enterprise Key Performance Indicators</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {ceoStats.map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <div key={idx} className={`p-5 rounded-2xl border ${stat.bg} flex flex-col justify-between h-28 glass-card`}>
                <div className="flex justify-between items-center">
                  <span className="text-[10px] text-soc-muted font-bold uppercase tracking-wider">{stat.title}</span>
                  <Icon className={`w-4 h-4 ${stat.color}`} />
                </div>
                <div className="mt-2 text-left">
                  <h3 className="text-base font-bold font-mono tracking-wide text-white truncate">{stat.value}</h3>
                  <span className="text-[9px] text-soc-muted font-mono uppercase truncate block" title={stat.sub}>{stat.sub}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Chart & Action Directives */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Money saved chart */}
        <div className="lg:col-span-2 p-6 bg-soc-card border border-soc-muted/10 rounded-2xl glass-card flex flex-col h-80">
          <h3 className="text-xs font-bold text-soc-muted uppercase tracking-wider mb-4">Cumulative Preserved Capital Trends (Lakhs)</h3>
          <div className="flex-1 w-full min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={savedChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                <XAxis dataKey="month" stroke="#94A3B8" fontSize={11} />
                <YAxis stroke="#94A3B8" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#111827', border: '1px solid #1E293B', borderRadius: '10px' }} />
                <Area type="monotone" dataKey="blocked" name="Loss Avoided (₹ Lakhs)" stroke="#22C55E" fill="rgba(34, 197, 94, 0.1)" strokeWidth={2.5} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Boardroom Recommendations */}
        <div className="p-6 bg-soc-card border border-soc-muted/10 rounded-2xl glass-card flex flex-col space-y-4">
          <h3 className="text-xs font-bold text-soc-muted uppercase tracking-wider flex items-center gap-1.5">
            <Star className="w-4 h-4 text-soc-yellow" />
            AI Executive Directives
          </h3>
          <div className="divide-y divide-soc-muted/5 flex-1 overflow-y-auto space-y-3 pr-1">
            {directives.length === 0 ? (
              <div className="pt-8 text-center text-soc-muted text-xs">
                No active strategic recommendations compiled today.
              </div>
            ) : (
              directives.map((rec, idx) => (
                <div key={idx} className="pt-3 text-left space-y-1">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-white font-bold max-w-[70%] truncate" title={rec.title}>{rec.title}</span>
                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded font-mono shrink-0 ${
                      rec.priority.includes("Critical") ? 'bg-soc-red/10 text-soc-red' :
                      rec.priority.includes("Strategic") ? 'bg-soc-blue/10 text-soc-blue' :
                      'bg-soc-yellow/10 text-soc-yellow'
                    }`}>{rec.priority}</span>
                  </div>
                  <p className="text-[11px] text-soc-muted leading-relaxed font-sans">
                    {rec.desc}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

    </div>
  );
};
export default ExecutiveView;
