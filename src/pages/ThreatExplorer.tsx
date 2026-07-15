import React, { useState } from 'react';
import { useSecurity } from '../context/SecurityContext';
import { UserProfile } from './UserProfile';
import { Search, Filter, ArrowUpDown, ShieldAlert } from 'lucide-react';

export const ThreatExplorer: React.FC = () => {
  const { alerts, searchQuery, setSearchQuery, selectedUserId, setSelectedUserId, resolveAlert, setActiveReplayAlert, setAiExplainAlert } = useSecurity();
  const [filterSeverity, setFilterSeverity] = useState<string>('All');
  const [filterType, setFilterType] = useState<string>('All');
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');

  const filteredAlerts = alerts
    .filter(alert => {
      const query = searchQuery.toLowerCase();
      const matchSearch =
        alert.userName.toLowerCase().includes(query) ||
        alert.type.toLowerCase().includes(query) ||
        alert.location.toLowerCase().includes(query) ||
        alert.userId.toLowerCase().includes(query) ||
        alert.id.toLowerCase().includes(query);

      const matchSeverity = filterSeverity === 'All' || alert.severity === filterSeverity;
      const matchType = filterType === 'All' || alert.type === filterType;

      return matchSearch && matchSeverity && matchType;
    })
    .sort((a, b) => {
      return sortOrder === 'desc' ? b.riskScore - a.riskScore : a.riskScore - b.riskScore;
    });

  const uniqueTypes = Array.from(new Set(alerts.map(a => a.type)));

  const handleResolveAlert = (e: React.MouseEvent, alertId: string) => {
    e.stopPropagation();
    resolveAlert(alertId);
  };

  const toggleSortOrder = () => {
    setSortOrder(prev => prev === 'desc' ? 'asc' : 'desc');
  };

  const getSeverityStyles = (severity: string) => {
    switch (severity) {
      case 'Critical':
        return 'bg-soc-red/10 text-soc-red border border-soc-red/25';
      case 'High':
        return 'bg-soc-red/10 text-soc-red/80 border border-soc-red/15';
      case 'Medium':
        return 'bg-soc-yellow/10 text-soc-yellow border border-soc-yellow/20';
      default:
        return 'bg-soc-blue/10 text-soc-blue border border-soc-blue/20';
    }
  };

  return (
    <div className="space-y-6 select-none text-left font-sans">
      <div>
        <h2 className="text-2xl font-bold text-white tracking-wide">Threat Command & Explorer</h2>
        <p className="text-xs text-soc-muted">Perform threat hunting across active banking transactions and suspicious authentication alerts.</p>
      </div>

      {/* Filter and control bar */}
      <div className="p-4 bg-soc-card border border-soc-muted/10 rounded-2xl flex flex-wrap items-center justify-between gap-4 glass-card">
        
        {/* Search */}
        <div className="relative w-72">
          <span className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
            <Search className="h-3.5 w-3.5 text-soc-muted" />
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search target user or origin..."
            className="w-full pl-9 pr-4 py-1.5 bg-soc-bg border border-soc-card rounded-xl text-xs focus:outline-none focus:border-soc-blue text-soc-text placeholder-soc-muted"
          />
        </div>

        {/* Dropdowns */}
        <div className="flex flex-wrap items-center gap-3">
          
          {/* Severity Dropdown */}
          <div className="flex items-center gap-2 bg-soc-bg border border-soc-card px-2.5 py-1.5 rounded-xl text-xs text-soc-text">
            <Filter className="w-3.5 h-3.5 text-soc-blue" />
            <select
              value={filterSeverity}
              onChange={(e) => setFilterSeverity(e.target.value)}
              className="bg-transparent focus:outline-none cursor-pointer"
            >
              <option value="All" className="bg-soc-card">All Severities</option>
              <option value="Critical" className="bg-soc-card">Critical</option>
              <option value="High" className="bg-soc-card">High</option>
              <option value="Medium" className="bg-soc-card">Medium</option>
              <option value="Low" className="bg-soc-card">Low</option>
            </select>
          </div>

          {/* Threat Type Dropdown */}
          <div className="flex items-center gap-2 bg-soc-bg border border-soc-card px-2.5 py-1.5 rounded-xl text-xs text-soc-text">
            <ShieldAlert className="w-3.5 h-3.5 text-soc-blue" />
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="bg-transparent focus:outline-none cursor-pointer max-w-[150px]"
            >
              <option value="All" className="bg-soc-card">All Threat Types</option>
              {uniqueTypes.map((type, idx) => (
                <option key={idx} value={type} className="bg-soc-card">{type}</option>
              ))}
            </select>
          </div>

          {/* Risk Sorting Button */}
          <button
            onClick={toggleSortOrder}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-soc-bg border border-soc-card hover:bg-soc-sidebar rounded-xl text-xs text-soc-text cursor-pointer transition-colors"
          >
            <ArrowUpDown className="w-3.5 h-3.5 text-soc-blue" />
            Sort: {sortOrder === 'desc' ? 'High Risk' : 'Low Risk'}
          </button>
        </div>

      </div>

      {/* Main threats table panel */}
      <div className="p-6 bg-soc-card border border-soc-muted/10 rounded-2xl glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-soc-muted/10 text-soc-muted font-bold">
                <th className="pb-3 uppercase tracking-wider text-[10px]">User Profile</th>
                <th className="pb-3 uppercase tracking-wider text-[10px]">Severity</th>
                <th className="pb-3 uppercase tracking-wider text-[10px]">Threat Vector</th>
                <th className="pb-3 uppercase tracking-wider text-[10px]">Risk Score</th>
                <th className="pb-3 uppercase tracking-wider text-[10px]">Confidence</th>
                <th className="pb-3 uppercase tracking-wider text-[10px]">Origin Node</th>
                <th className="pb-3 uppercase tracking-wider text-[10px]">Current Status</th>
                <th className="pb-3 uppercase tracking-wider text-[10px] text-right">MITIGATE</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-soc-muted/5">
              {filteredAlerts.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-soc-muted">
                    No matching threat incidents detected in the active sweep.
                  </td>
                </tr>
              ) : (
                filteredAlerts.map((alert) => (
                  <tr
                    key={alert.id}
                    onClick={() => setSelectedUserId(alert.userId)}
                    className="hover:bg-soc-sidebar/45 transition-colors group cursor-pointer"
                  >
                    {/* User Metadata */}
                    <td className="py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-lg bg-soc-blue/5 border border-soc-muted/10 flex items-center justify-center font-bold text-white">
                          {alert.userName.charAt(0)}
                        </div>
                        <div>
                          <span className="font-bold text-white group-hover:text-soc-blue transition-colors block">
                            {alert.userName}
                          </span>
                          <span className="text-[10px] text-soc-muted font-mono">{alert.userId}</span>
                        </div>
                      </div>
                    </td>

                    {/* Severity Badge */}
                    <td className="py-3.5">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${getSeverityStyles(alert.severity)}`}>
                        {alert.severity}
                      </span>
                    </td>

                    {/* Threat Category */}
                    <td className="py-3.5">
                      <span className="font-medium text-soc-text">{alert.type}</span>
                    </td>

                    {/* Risk Score */}
                    <td className="py-3.5">
                      <div className="flex items-center gap-1.5">
                        <div className="w-12 bg-soc-bg h-1.5 rounded-full overflow-hidden border border-soc-card">
                          <div
                            className={`h-full rounded-full ${
                              alert.riskScore >= 90 ? 'bg-soc-red' :
                              alert.riskScore >= 70 ? 'bg-soc-yellow' : 'bg-soc-blue'
                            }`}
                            style={{ width: `${alert.riskScore}%` }}
                          ></div>
                        </div>
                        <span className="font-mono font-bold text-white">{alert.riskScore}%</span>
                      </div>
                    </td>

                    {/* AI Confidence */}
                    <td className="py-3.5 font-mono text-soc-blue font-bold">
                      {alert.confidence}%
                    </td>

                    {/* Location Node */}
                    <td className="py-3.5 text-soc-muted">
                      {alert.location}
                    </td>

                    {/* Current Resolve state */}
                    <td className="py-3.5">
                      <span className={`flex items-center gap-1 text-[10px] font-bold uppercase ${
                        alert.status === 'Active' ? 'text-soc-red' : 'text-soc-green'
                      }`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${
                          alert.status === 'Active' ? 'bg-soc-red animate-pulse' : 'bg-soc-green'
                        }`}></span>
                        {alert.status}
                      </span>
                    </td>

                    {/* Action Triggers */}
                    <td className="py-3.5 text-right" onClick={(e) => e.stopPropagation()}>
                      <div className="flex justify-end gap-1.5">
                        <button
                          onClick={() => setAiExplainAlert(alert)}
                          className="px-2.5 py-1 bg-soc-blue/10 hover:bg-soc-blue/20 border border-soc-blue/20 text-soc-blue font-bold rounded-lg text-[10px] cursor-pointer transition-colors"
                        >
                          AI Explain
                        </button>
                        {alert.status === 'Active' ? (
                          <button
                            onClick={(e) => handleResolveAlert(e, alert.id)}
                            className="px-2 py-1 bg-soc-green/10 hover:bg-soc-green/20 border border-soc-green/20 text-soc-green font-bold rounded-lg text-[10px] cursor-pointer transition-colors"
                          >
                            Resolve Alert
                          </button>
                        ) : (
                          <span className="text-[10px] font-bold text-soc-muted uppercase px-2">Remediated</span>
                        )}
                        {(alert.type === 'Account Takeover' || alert.type === 'Impossible Travel') && (
                          <button
                            onClick={() => setActiveReplayAlert(alert)}
                            className="px-2 py-1 bg-soc-red/10 hover:bg-soc-red/25 border border-soc-red/20 text-soc-red font-bold rounded-lg text-[10px] cursor-pointer transition-colors"
                          >
                            Replay
                          </button>
                        )}
                      </div>
                    </td>

                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Floating profile drawer/modal */}
      {selectedUserId && (
        <UserProfile userId={selectedUserId} onClose={() => setSelectedUserId(null)} />
      )}

    </div>
  );
};
export default ThreatExplorer;
