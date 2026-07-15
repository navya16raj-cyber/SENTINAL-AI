import React from 'react';
import { useSecurity } from '../context/SecurityContext';
import {
  LayoutDashboard,
  ShieldAlert,
  GitCommit,
  Bot,
  Map,
  Cpu,
  FileText,
  Settings as SettingsIcon,
  Activity,
  Shield,
  TrendingUp
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const { activePage, setActivePage, alerts, stats } = useSecurity();

  const activeAlertsCount = alerts.filter(a => a.status === 'Active' && (a.severity === 'Critical' || a.severity === 'High')).length;

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'threat-explorer', label: 'Threat Explorer', icon: ShieldAlert, badge: activeAlertsCount > 0 ? activeAlertsCount : undefined },
    { id: 'attack-timeline', label: 'Attack Timeline', icon: GitCommit },
    { id: 'digital-twin', label: 'Digital Twin', icon: Activity },
    { id: 'ai-investigator', label: 'AI Investigator', icon: Bot },
    { id: 'threat-map', label: 'Threat Map', icon: Map },
    { id: 'quantum-readiness', label: 'Quantum Readiness', icon: Cpu, badge: 'Vulnerable' },
    { id: 'incident-reports', label: 'Incident Reports', icon: FileText },
    { id: 'executive-view', label: 'Executive View', icon: TrendingUp, highlight: true },
    { id: 'settings', label: 'Settings', icon: SettingsIcon },
  ];

  return (
    <aside className="w-64 bg-soc-sidebar border-r border-soc-card flex flex-col h-screen fixed left-0 top-0 text-soc-text select-none z-20">
      {/* Brand Header */}
      <div className="p-6 border-b border-soc-card flex items-center gap-3">
        <div className="bg-soc-blue/10 p-2 rounded-lg border border-soc-blue/30 glow-blue">
          <Shield className="w-6 h-6 text-soc-blue" />
        </div>
        <div>
          <h1 className="font-bold text-lg tracking-wider text-white">SENTINEL AI</h1>
          <span className="text-[10px] text-soc-muted uppercase font-semibold tracking-widest">Bank Security SOC</span>
        </div>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActivePage(item.id)}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-200 group text-left ${
                isActive
                  ? 'bg-soc-blue text-white glow-blue'
                  : item.highlight
                  ? 'bg-soc-yellow/5 hover:bg-soc-yellow/10 border border-soc-yellow/20 text-soc-yellow'
                  : 'hover:bg-soc-card text-soc-muted hover:text-soc-text'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon className={`w-5 h-5 transition-transform duration-200 group-hover:scale-110 ${
                  isActive ? 'text-white' : item.highlight ? 'text-soc-yellow' : 'text-soc-muted group-hover:text-soc-blue'
                }`} />
                <span className="font-medium text-sm">{item.label}</span>
              </div>
              {item.badge && (
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                  isActive
                    ? 'bg-white text-soc-blue'
                    : item.badge === 'Vulnerable'
                    ? 'bg-soc-red/10 text-soc-red border border-soc-red/20'
                    : 'bg-soc-red text-white'
                }`}>
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer System Status */}
      <div className="p-4 border-t border-soc-card bg-soc-bg/40">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-soc-muted">Guard Mode</span>
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-soc-green opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-soc-green"></span>
          </span>
        </div>
        <div className="text-[11px] text-soc-muted space-y-1 font-mono">
          <div>Engine V4.2 - ACTIVE</div>
          <div>Threats blocked today: {stats?.threatsDetected || 0}</div>
        </div>
      </div>
    </aside>
  );
};
export default Sidebar;
