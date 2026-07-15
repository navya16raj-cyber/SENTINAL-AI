import React, { useState } from 'react';
import { Bell, Cpu, Shield, KeyRound, Globe, User, Save } from 'lucide-react';

export const Settings: React.FC = () => {
  const [model, setModel] = useState('Gemini 1.5 Flash (Default)');
  const [apiKey, setApiKey] = useState(localStorage.getItem('GEMINI_API_KEY') || '');
  const [lang, setLang] = useState('English (IN)');
  const [smsAlerts, setSmsAlerts] = useState(true);
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [slackAlerts, setSlackAlerts] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    localStorage.setItem('GEMINI_API_KEY', apiKey);
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      alert("Sentinel SOC Config: Security settings saved and committed to system registry.");
    }, 1000);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 select-none text-left font-sans">
      <div>
        <h2 className="text-2xl font-bold text-white tracking-wide">Platform Config & Settings</h2>
        <p className="text-xs text-soc-muted">Tweak heuristic parameters, configure artificial intelligence backends, and tune SOC notifications.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Left Column Tabs */}
        <div className="space-y-2.5">
          <div className="p-4 bg-soc-card border border-soc-muted/10 rounded-2xl space-y-1 glass-card">
            <button className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-soc-blue text-white text-xs font-bold transition-all">
              <Shield className="w-4 h-4" />
              General Parameters
            </button>
            <button className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-soc-muted hover:bg-soc-bg hover:text-white text-xs font-semibold transition-all">
              <KeyRound className="w-4 h-4" />
              AI Keys & Credentials
            </button>
            <button className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-soc-muted hover:bg-soc-bg hover:text-white text-xs font-semibold transition-all">
              <Bell className="w-4 h-4" />
              Notification Targets
            </button>
          </div>
        </div>

        {/* Right Columns Settings Body */}
        <div className="md:col-span-2 space-y-6">
          <div className="p-6 bg-soc-card border border-soc-muted/10 rounded-2xl glass-card space-y-6">
            
            {/* Profile Section */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-soc-muted uppercase tracking-wider flex items-center gap-2 border-b border-soc-muted/5 pb-2">
                <User className="w-4 h-4 text-soc-blue" />
                SOC Analyst Profile
              </h3>
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-xl bg-soc-blue/10 border border-soc-blue/30 flex items-center justify-center text-soc-blue font-bold">
                  DS
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Devin Sharma</h4>
                  <span className="text-xs text-soc-muted">Lead Security Administrator • Wealth Audit Group</span>
                </div>
              </div>
            </div>

            {/* AI Model Settings */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-soc-muted uppercase tracking-wider flex items-center gap-2 border-b border-soc-muted/5 pb-2">
                <Cpu className="w-4 h-4 text-soc-blue" />
                AI Investigation Model
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="text-left space-y-1.5">
                  <label className="text-[10px] text-soc-muted font-bold uppercase block">Active AI Model</label>
                  <select
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                    className="w-full bg-soc-bg border border-soc-card px-3 py-2 rounded-xl text-xs text-white focus:outline-none cursor-pointer"
                  >
                    <option value="Gemini 1.5 Flash (Default)">Gemini 1.5 Flash (Recommended)</option>
                    <option value="Gemini 1.5 Pro">Gemini 1.5 Pro</option>
                    <option value="Llama 3 70B (Local)">Llama 3 70B (Local Inference)</option>
                    <option value="Rule-Based Engine Only">Rule-Based Fallback Only</option>
                  </select>
                </div>
                <div className="text-left space-y-1.5">
                  <label className="text-[10px] text-soc-muted font-bold uppercase block">Gemini API Key</label>
                  <input
                    type="password"
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder="Enter API key for real synthesis..."
                    className="w-full bg-soc-bg border border-soc-card px-3 py-2 rounded-xl text-xs focus:outline-none focus:border-soc-blue text-soc-text placeholder-soc-muted font-mono"
                  />
                </div>
              </div>
            </div>

            {/* Language & Toggles */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Language */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold text-soc-muted uppercase tracking-wider flex items-center gap-2 border-b border-soc-muted/5 pb-2">
                  <Globe className="w-4 h-4 text-soc-blue" />
                  Language Selection
                </h3>
                <select
                  value={lang}
                  onChange={(e) => setLang(e.target.value)}
                  className="w-full bg-soc-bg border border-soc-card px-3 py-2 rounded-xl text-xs text-white focus:outline-none cursor-pointer"
                >
                  <option value="English (IN)">English (IN)</option>
                  <option value="Hindi">Hindi (हिंदी)</option>
                  <option value="Tamil">Tamil (தமிழ்)</option>
                  <option value="Spanish">Spanish (Español)</option>
                </select>
              </div>

              {/* Alerts Toggles */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold text-soc-muted uppercase tracking-wider flex items-center gap-2 border-b border-soc-muted/5 pb-2">
                  <Bell className="w-4 h-4 text-soc-blue" />
                  Notification Routes
                </h3>
                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-xs text-soc-text cursor-pointer">
                    <input
                      type="checkbox"
                      checked={smsAlerts}
                      onChange={(e) => setSmsAlerts(e.target.checked)}
                      className="rounded border-soc-card accent-soc-blue h-3.5 w-3.5"
                    />
                    SMS Anomaly Broadcasts
                  </label>
                  <label className="flex items-center gap-2 text-xs text-soc-text cursor-pointer">
                    <input
                      type="checkbox"
                      checked={emailAlerts}
                      onChange={(e) => setEmailAlerts(e.target.checked)}
                      className="rounded border-soc-card accent-soc-blue h-3.5 w-3.5"
                    />
                    Email Audit Summaries
                  </label>
                  <label className="flex items-center gap-2 text-xs text-soc-text cursor-pointer">
                    <input
                      type="checkbox"
                      checked={slackAlerts}
                      onChange={(e) => setSlackAlerts(e.target.checked)}
                      className="rounded border-soc-card accent-soc-blue h-3.5 w-3.5"
                    />
                    Slack Operations Webhook
                  </label>
                </div>
              </div>

            </div>

            {/* Save trigger */}
            <div className="border-t border-soc-muted/5 pt-4 flex justify-end">
              <button
                onClick={handleSave}
                className="flex items-center gap-2 px-5 py-2.5 bg-soc-blue hover:bg-soc-blue/90 text-white text-xs font-bold rounded-xl cursor-pointer transition-all glow-blue/10"
              >
                <Save className="w-4 h-4" />
                {saved ? "Saving configuration..." : "Save Settings"}
              </button>
            </div>

          </div>
        </div>

      </div>

    </div>
  );
};
export default Settings;
