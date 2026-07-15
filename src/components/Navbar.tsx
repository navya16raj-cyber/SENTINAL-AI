import React, { useState, useEffect } from 'react';
import { useSecurity } from '../context/SecurityContext';
import { Search, Bell, Sun, Moon, User } from 'lucide-react';

export const Navbar: React.FC = () => {
  const { searchQuery, setSearchQuery, alerts, setActivePage } = useSecurity();
  const [time, setTime] = useState<string>('');
  const [showNotifications, setShowNotifications] = useState(false);
  const [themeDark, setThemeDark] = useState(true);

  // Active critical alerts for notifications dropdown
  const activeAlerts = alerts.filter(a => a.status === 'Active').slice(0, 5);

  useEffect(() => {
    const updateTime = () => {
      const date = new Date();
      setTime(date.toLocaleString('en-IN', {
        timeZone: 'Asia/Kolkata',
        hour12: false,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleNotificationClick = (_userId: string) => {
    setShowNotifications(false);
    setActivePage('threat-explorer');
  };

  return (
    <header className="h-16 bg-soc-sidebar border-b border-soc-card flex items-center justify-between px-8 text-soc-text fixed top-0 right-0 left-64 z-10">
      {/* Search Input */}
      <div className="relative w-96">
        <span className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
          <Search className="h-4 w-4 text-soc-muted" />
        </span>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search user, alert, threat type or location..."
          className="w-full pl-10 pr-4 py-1.5 bg-soc-bg border border-soc-card rounded-xl text-sm focus:outline-none focus:border-soc-blue transition-colors text-soc-text placeholder-soc-muted"
        />
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-6">
        {/* Real-time Clock */}
        <div className="hidden lg:flex items-center gap-2 bg-soc-bg border border-soc-card px-3 py-1.5 rounded-xl font-mono text-xs text-soc-blue tracking-wide glow-blue/5">
          <span className="h-2 w-2 rounded-full bg-soc-blue animate-pulse"></span>
          <span>IST: {time}</span>
        </div>

        {/* Theme Toggle */}
        <button
          onClick={() => {
            setThemeDark(!themeDark);
            alert("Sentinel SOC Note: Dashboard styling locked to Professional Tactical Dark Theme for maximum high-contrast visibility and reduced eye-strain in operations rooms.");
          }}
          className="p-2 text-soc-muted hover:text-soc-text bg-soc-bg border border-soc-card rounded-xl transition-colors"
          title="Toggle Theme"
        >
          {themeDark ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4 text-soc-yellow" />}
        </button>

        {/* Alerts Bell */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-2 text-soc-muted hover:text-soc-text bg-soc-bg border border-soc-card rounded-xl transition-colors relative"
            title="Notifications"
          >
            <Bell className="w-4 h-4" />
            {activeAlerts.length > 0 && (
              <span className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-soc-red ring-2 ring-soc-sidebar animate-pulse"></span>
            )}
          </button>

          {/* Notifications Dropdown */}
          {showNotifications && (
            <div className="absolute right-0 mt-3 w-80 bg-soc-card border border-soc-muted/10 rounded-xl shadow-2xl overflow-hidden z-30">
              <div className="p-3 bg-soc-sidebar border-b border-soc-muted/10 flex items-center justify-between">
                <span className="text-xs font-semibold text-white">Active Incidents</span>
                <span className="text-[10px] bg-soc-red/10 text-soc-red border border-soc-red/20 px-2 py-0.5 rounded font-bold uppercase">
                  {activeAlerts.length} Unresolved
                </span>
              </div>
              <div className="divide-y divide-soc-muted/5 max-h-64 overflow-y-auto">
                {activeAlerts.length === 0 ? (
                  <div className="p-4 text-center text-xs text-soc-muted">
                    No active threat alerts
                  </div>
                ) : (
                  activeAlerts.map(alert => (
                    <div
                      key={alert.id}
                      onClick={() => handleNotificationClick(alert.userId)}
                      className="p-3 hover:bg-soc-bg cursor-pointer transition-colors text-left"
                    >
                      <div className="flex justify-between items-start mb-1">
                        <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold uppercase ${
                          alert.severity === 'Critical' ? 'bg-soc-red/10 text-soc-red' : 'bg-soc-yellow/10 text-soc-yellow'
                        }`}>
                          {alert.severity}
                        </span>
                        <span className="text-[10px] text-soc-muted">{new Date(alert.time).toLocaleTimeString()}</span>
                      </div>
                      <h4 className="text-xs font-semibold text-white truncate">{alert.type}</h4>
                      <p className="text-[11px] text-soc-muted truncate">{alert.userName} - {alert.location}</p>
                    </div>
                  ))
                )}
              </div>
              <div className="p-2 bg-soc-sidebar border-t border-soc-muted/10 text-center">
                <button
                  onClick={() => { setShowNotifications(false); setActivePage('threat-explorer'); }}
                  className="text-xs text-soc-blue hover:underline font-semibold"
                >
                  View All Threats
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Profile Info */}
        <div className="flex items-center gap-3 border-l border-soc-card pl-6">
          <div className="flex flex-col text-right">
            <span className="text-xs font-bold text-white">Devin Sharma</span>
            <span className="text-[10px] text-soc-blue font-semibold uppercase tracking-wider">Lead SOC Analyst</span>
          </div>
          <div className="h-9 w-9 rounded-xl bg-soc-blue/10 border border-soc-blue/30 flex items-center justify-center text-soc-blue relative">
            <User className="w-4 h-4" />
            <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-soc-green border-2 border-soc-sidebar"></span>
          </div>
        </div>
      </div>
    </header>
  );
};
export default Navbar;
