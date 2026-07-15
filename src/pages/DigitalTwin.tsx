import React, { useState } from 'react';
import { Smartphone, MapPin, DollarSign, Clock, Activity, ShieldCheck } from 'lucide-react';

interface BehavioralProfile {
  name: string;
  avatar: string;
  department: string;
  baseline: {
    avgTx: number;
    loginTime: string;
    device: string;
    location: string;
    dailyTxCount: number;
  };
  current: {
    avgTx: number;
    loginTime: string;
    device: string;
    location: string;
    dailyTxCount: number;
  };
  similarity: number;
  riskDiff: number; // Risk Difference
  aiSummary: string;
}

export const DigitalTwin: React.FC = () => {
  const [selectedProfileIndex, setSelectedProfileIndex] = useState(0);

  const profiles: BehavioralProfile[] = [
    {
      name: "Rahul Sharma",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150",
      department: "Wealth Management",
      baseline: {
        avgTx: 22000,
        loginTime: "09:00 - 18:00 (Business hours)",
        device: "Samsung Galaxy S23 (Android 14)",
        location: "Coimbatore, Tamil Nadu",
        dailyTxCount: 2.3
      },
      current: {
        avgTx: 250000,
        loginTime: "10:00 (Outbound Transfer Spike)",
        device: "Windows 11 Laptop (Chrome)",
        location: "Delhi, National Capital Region",
        dailyTxCount: 6.0
      },
      similarity: 16,
      riskDiff: 84, // +84% Risk difference
      aiSummary: "CRITICAL BEHAVIORAL DEVIATION: Today's login originates from Delhi using an unrecognized Windows Laptop, followed by an immediate ₹2,50,000 transfer representing an 11.3x transaction size spike. Critical alert is broadcasted, credentials frozen."
    },
    {
      name: "Priya Nair",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150",
      department: "Treasury",
      baseline: {
        avgTx: 180000,
        loginTime: "09:00 - 17:30 (Day shift)",
        device: "MacBook Pro M3 (Safari)",
        location: "Mumbai, Maharashtra",
        dailyTxCount: 1.8
      },
      current: {
        avgTx: 1500000,
        loginTime: "02:30 (Night shift / Tor Route)",
        device: "MacBook Pro M3 (Safari - Tor Agent)",
        location: "Singapore (Tor Exit Node)",
        dailyTxCount: 4.5
      },
      similarity: 12,
      riskDiff: 88, // +88% Risk difference
      aiSummary: "CRITICAL INSIDER THREAT SUSPICION: Active treasury access attempt at 02:30 AM routed through Singapore Tor exit nodes. Outsized wire request size: ₹15,00,000. Session terminated by system security lock."
    },
    {
      name: "Employee 21 (Safe)",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150",
      department: "Retail Banking",
      baseline: {
        avgTx: 8500,
        loginTime: "09:00 - 18:00 (Day shift)",
        device: "iPhone 15 Pro (iOS 17)",
        location: "Bengaluru, Karnataka",
        dailyTxCount: 1.2
      },
      current: {
        avgTx: 9200,
        loginTime: "11:20 (Standard login)",
        device: "iPhone 15 Pro (iOS 17)",
        location: "Bengaluru, Karnataka",
        dailyTxCount: 1.0
      },
      similarity: 98,
      riskDiff: 2, // 2% risk difference
      aiSummary: "BEHAVIOR IDENTICAL: Current login coordinates, device signature, transaction size, and database access logs correspond exactly with historical user baseline parameters. Security status: Safe."
    }
  ];

  const profile = profiles[selectedProfileIndex];

  return (
    <div className="space-y-6 select-none text-left font-sans">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-wide">Cognitive Digital Twin</h2>
          <p className="text-xs text-soc-muted">Compare historical user baselines against active session telemetry to isolate behavioral anomalies.</p>
        </div>

        {/* Profile Selector */}
        <div className="flex gap-2 bg-soc-sidebar border border-soc-card p-1.5 rounded-2xl">
          {profiles.map((p, idx) => (
            <button
              key={idx}
              onClick={() => setSelectedProfileIndex(idx)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                selectedProfileIndex === idx
                  ? 'bg-soc-blue text-white glow-blue/10'
                  : 'text-soc-muted hover:text-white'
              }`}
            >
              {p.name.split(' ')[0]}
            </button>
          ))}
        </div>
      </div>

      {/* Main Side-by-Side Comparison Matrix */}
      <div className="p-6 bg-soc-card border border-soc-muted/10 rounded-2xl glass-card space-y-6">
        
        {/* Table Headings */}
        <div className="grid grid-cols-1 md:grid-cols-3 border-b border-soc-muted/10 pb-4 text-xs font-bold text-soc-muted uppercase tracking-wider">
          <div>Behavioral Metric</div>
          <div className="flex items-center gap-2 text-soc-blue">
            <ShieldCheck className="w-4 h-4" />
            Normal Behaviour (Baseline)
          </div>
          <div className={`flex items-center gap-2 ${profile.similarity < 35 ? 'text-soc-red' : 'text-soc-green'}`}>
            <Activity className="w-4 h-4 animate-pulse" />
            Today's Behaviour (Active Session)
          </div>
        </div>

        {/* Comparison List rows */}
        <div className="space-y-4 divide-y divide-soc-muted/5">
          
          {/* Row 1: Location */}
          <div className="grid grid-cols-1 md:grid-cols-3 pt-3 items-center">
            <div className="flex items-center gap-2.5 text-xs text-white font-bold">
              <MapPin className="w-4 h-4 text-soc-blue" />
              <span>Location Node</span>
            </div>
            <div className="text-xs text-soc-muted">{profile.baseline.location}</div>
            <div className={`text-xs font-semibold ${
              profile.current.location !== profile.baseline.location ? 'text-soc-red font-bold' : 'text-soc-text'
            }`}>
              {profile.current.location}
            </div>
          </div>

          {/* Row 2: Device */}
          <div className="grid grid-cols-1 md:grid-cols-3 pt-3 items-center">
            <div className="flex items-center gap-2.5 text-xs text-white font-bold">
              <Smartphone className="w-4 h-4 text-soc-blue" />
              <span>Device Signature</span>
            </div>
            <div className="text-xs text-soc-muted truncate pr-4">{profile.baseline.device}</div>
            <div className={`text-xs font-semibold truncate pr-4 ${
              profile.current.device !== profile.baseline.device ? 'text-soc-red font-bold' : 'text-soc-text'
            }`}>
              {profile.current.device}
            </div>
          </div>

          {/* Row 3: Login Time */}
          <div className="grid grid-cols-1 md:grid-cols-3 pt-3 items-center">
            <div className="flex items-center gap-2.5 text-xs text-white font-bold">
              <Clock className="w-4 h-4 text-soc-blue" />
              <span>Access / Login Window</span>
            </div>
            <div className="text-xs text-soc-muted">{profile.baseline.loginTime}</div>
            <div className={`text-xs font-semibold ${
              profile.current.loginTime.includes("Night") || profile.current.loginTime.includes("Spike")
                ? 'text-soc-yellow font-bold' : 'text-soc-text'
            }`}>
              {profile.current.loginTime}
            </div>
          </div>

          {/* Row 4: Average Amount */}
          <div className="grid grid-cols-1 md:grid-cols-3 pt-3 items-center">
            <div className="flex items-center gap-2.5 text-xs text-white font-bold">
              <DollarSign className="w-4 h-4 text-soc-blue" />
              <span>Average Transaction Amount</span>
            </div>
            <div className="text-xs font-mono text-soc-muted">₹{profile.baseline.avgTx.toLocaleString()}</div>
            <div className={`text-xs font-mono font-semibold ${
              profile.current.avgTx > profile.baseline.avgTx * 3 ? 'text-soc-red font-bold' : 'text-soc-text'
            }`}>
              ₹{profile.current.avgTx.toLocaleString()}
            </div>
          </div>

          {/* Row 5: Transfer Frequency */}
          <div className="grid grid-cols-1 md:grid-cols-3 pt-3 items-center">
            <div className="flex items-center gap-2.5 text-xs text-white font-bold">
              <Activity className="w-4 h-4 text-soc-blue" />
              <span>Transfer Daily Frequency</span>
            </div>
            <div className="text-xs font-mono text-soc-muted">{profile.baseline.dailyTxCount} txs/day</div>
            <div className={`text-xs font-mono font-semibold ${
              profile.current.dailyTxCount > profile.baseline.dailyTxCount * 2 ? 'text-soc-yellow font-bold' : 'text-soc-text'
            }`}>
              {profile.current.dailyTxCount} txs/day
            </div>
          </div>

        </div>

      </div>

      {/* Analytics KPI Comparison footer cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Similarity card */}
        <div className="p-5 bg-soc-card border border-soc-muted/10 rounded-2xl glass-card flex flex-col justify-between h-36">
          <span className="text-[10px] text-soc-muted uppercase font-bold tracking-wider block">Behavior Similarity %</span>
          <div className="flex items-end justify-between">
            <span className={`text-4xl font-mono font-bold tracking-tight ${
              profile.similarity < 35 ? 'text-soc-red' : 'text-soc-green'
            }`}>
              {profile.similarity}%
            </span>
            <span className={`text-[10px] font-bold uppercase shrink-0 px-2 py-0.5 rounded ${
              profile.similarity < 35 ? 'bg-soc-red/10 text-soc-red border border-soc-red/20' : 'bg-soc-green/10 text-soc-green border border-soc-green/20'
            }`}>
              {profile.similarity < 35 ? 'Deviation Critical' : 'Match Confirmed'}
            </span>
          </div>
        </div>

        {/* Risk difference card */}
        <div className="p-5 bg-soc-card border border-soc-muted/10 rounded-2xl glass-card flex flex-col justify-between h-36">
          <span className="text-[10px] text-soc-muted uppercase font-bold tracking-wider block">Risk Deviation Difference</span>
          <div className="flex items-end justify-between">
            <span className={`text-4xl font-mono font-bold tracking-tight ${
              profile.riskDiff >= 50 ? 'text-soc-red' : 'text-soc-green'
            }`}>
              {profile.riskDiff >= 50 ? '+' : ''}{profile.riskDiff}%
            </span>
            <span className={`text-[10px] font-bold uppercase shrink-0 px-2 py-0.5 rounded ${
              profile.riskDiff >= 50 ? 'bg-soc-red/10 text-soc-red border border-soc-red/20 animate-pulse' : 'bg-soc-green/10 text-soc-green border border-soc-green/20'
            }`}>
              {profile.riskDiff >= 50 ? 'Risk Spike' : 'Variance Nominal'}
            </span>
          </div>
        </div>

        {/* AI summary */}
        <div className="p-5 bg-soc-card border border-soc-muted/10 rounded-2xl glass-card flex flex-col justify-between h-36">
          <span className="text-[10px] text-soc-muted uppercase font-bold tracking-wider block mb-1">AI Correlation Summary</span>
          <p className={`p-2.5 rounded-xl border text-[11px] leading-relaxed flex-1 flex items-center ${
            profile.similarity < 35 
              ? 'bg-soc-red/5 border-soc-red/15 text-soc-red' 
              : 'bg-soc-green/5 border-soc-green/15 text-soc-green'
          }`}>
            {profile.aiSummary}
          </p>
        </div>

      </div>

    </div>
  );
};
export default DigitalTwin;
