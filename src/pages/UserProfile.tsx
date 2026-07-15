import React, { useState, useEffect, useRef } from 'react';
import { useSecurity } from '../context/SecurityContext';
import { 
  X, Shield, ShieldCheck, MapPin, Laptop, Smartphone, Lock, 
  UserX, KeyRound, FileDown, Cpu, AlertTriangle, AlertCircle, 
  Calendar, Sparkles, TrendingUp, GitCommit
} from 'lucide-react';
import RiskSpeedometer from '../components/RiskSpeedometer';

interface UserProfileProps {
  userId: string;
  onClose: () => void;
}

interface GraphNode {
  id: string;
  label: string;
  type: string;
  x: number;
  y: number;
  desc: string;
}

interface GraphLink {
  source: string;
  target: string;
  animated?: boolean;
}

export const UserProfile: React.FC<UserProfileProps> = ({ userId, onClose }) => {
  const { getUserProfile, performUserAction, getAIAnalysis, getAIPredictions, setActivePage } = useSecurity();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [actionMsg, setActionMsg] = useState('');
  const [actionStatus, setActionStatus] = useState<'idle' | 'success'>('idle');

  // Tab configurations
  const [activeTab, setActiveTab] = useState<'telemetry' | 'forensics' | 'graph'>('telemetry');
  const [aiAnalysis, setAiAnalysis] = useState<any>(null);
  const [aiPredictions, setAiPredictions] = useState<any>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [analysisTime, setAnalysisTime] = useState<string | null>(null);

  // Threat Graph drag and click states
  const [nodes, setNodes] = useState<GraphNode[]>([]);
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);
  const [draggingNode, setDraggingNode] = useState<string | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const getGraphNodesForUser = (uid: string, userName: string) => {
    if (uid === 'U001') {
      return [
        { id: 'user', label: `${userName} (User)`, type: 'user', x: 250, y: 150, desc: 'Central user identity. Baseline average transaction size is ₹22,000.' },
        { id: 'device', label: 'Windows Laptop', type: 'device', x: 100, y: 70, desc: 'Active hardware node mismatch: Windows Laptop Chrome session. Baselines Samsung S23.' },
        { id: 'ip', label: 'IP 103.45.210.98', type: 'ip', x: 380, y: 60, desc: 'Geographical IP coordinate route originating in Delhi pool.' },
        { id: 'vpn', label: 'Active VPN Proxy', type: 'vpn', x: 260, y: 35, desc: 'Residential proxy route masked routing. Triggered security weight multiplier.' },
        { id: 'location', label: 'Delhi (Location)', type: 'location', x: 420, y: 140, desc: 'Active authentication coordinates. Traversed at 1,200 km/h impossible travel speed.' },
        { id: 'tx', label: 'Transfer ₹2,50,000', type: 'transaction', x: 110, y: 220, desc: 'Outsized transfer request. Exceeds 10x average user deviation.' },
        { id: 'beneficiary', label: 'Zerodha (Beneficiary)', type: 'beneficiary', x: 60, y: 290, desc: 'Target payout recipient. Newly added beneficiary profile.' },
        { id: 'threat', label: 'Account Takeover (Threat)', type: 'threat', x: 260, y: 270, desc: 'Confirmed threat category. Triggered instant account freeze and escrow holdings.' }
      ];
    } else if (uid === 'U002') {
      return [
        { id: 'user', label: `${userName} (User)`, type: 'user', x: 250, y: 150, desc: 'Central user identity. Treasury Department clearing admin.' },
        { id: 'device', label: 'MacBook Pro M3', type: 'device', x: 100, y: 70, desc: 'Standard registered employee terminal. Security agent running.' },
        { id: 'ip', label: 'Singapore Tor IP', type: 'ip', x: 380, y: 60, desc: 'Anomalous Singapore exit node proxy IP. High risk flag raised.' },
        { id: 'vpn', label: 'Tor Router Agent', type: 'vpn', x: 260, y: 35, desc: 'Masked onion routing interface. Active query session locked.' },
        { id: 'location', label: 'Singapore (Loc)', type: 'location', x: 420, y: 140, desc: 'Access location. Mismatch with home base of Mumbai.' },
        { id: 'tx', label: 'Wire ₹15,00,000', type: 'transaction', x: 110, y: 220, desc: 'Outsized Swift routing transfer. Exceeds standard limit authorization parameters.' },
        { id: 'beneficiary', label: 'SG Bank (Beneficiary)', type: 'beneficiary', x: 60, y: 290, desc: 'Singapore ledger transfer endpoint. Held for validation.' },
        { id: 'threat', label: 'Insider Threat', type: 'threat', x: 260, y: 270, desc: 'Insider threat suspicion. Outbound logs sweep initiated.' }
      ];
    } else {
      return [
        { id: 'user', label: `${userName} (User)`, type: 'user', x: 250, y: 150, desc: 'Central user identity.' },
        { id: 'device', label: 'Registered Mobile', type: 'device', x: 100, y: 70, desc: 'Base device footprint. Verified hardware hash matches.' },
        { id: 'ip', label: 'IP Baseline Pool', type: 'ip', x: 380, y: 60, desc: 'Standard office subnet routing address.' },
        { id: 'vpn', label: 'No VPN detected', type: 'vpn', x: 260, y: 35, desc: 'Clear WAN route channel verified.' },
        { id: 'location', label: 'Coimbatore Base', type: 'location', x: 420, y: 140, desc: 'Primary registered employee location node.' },
        { id: 'tx', label: 'Standard Transfer', type: 'transaction', x: 110, y: 220, desc: 'Transaction size checks normal. Below 1x baseline.' },
        { id: 'beneficiary', label: 'Known Payee', type: 'beneficiary', x: 60, y: 290, desc: 'White-listed beneficiary profile verified.' },
        { id: 'threat', label: 'Safe status', type: 'threat', x: 260, y: 270, desc: 'Behavior checks clean. Risk level safe.' }
      ];
    }
  };

  const links: GraphLink[] = [
    { source: 'user', target: 'device', animated: true },
    { source: 'user', target: 'location', animated: true },
    { source: 'user', target: 'ip', animated: true },
    { source: 'ip', target: 'vpn', animated: true },
    { source: 'user', target: 'tx', animated: true },
    { source: 'tx', target: 'beneficiary', animated: true },
    { source: 'user', target: 'threat', animated: true }
  ];

  const loadAiData = async (userObj: any) => {
    setAiLoading(true);
    setAnalysisTime(null);
    try {
      const recentTx = userObj.transactions?.[0] || null;
      const currentLogin = userObj.logins?.[0] || null;
      const passwordChanged = userObj.profile?.details?.toLowerCase().includes('password') || false;

      const [analysis, predictions] = await Promise.all([
        getAIAnalysis(userId, recentTx, currentLogin, passwordChanged),
        getAIPredictions(userId)
      ]);

      setAiAnalysis(analysis);
      setAiPredictions(predictions);
      setAnalysisTime(new Date().toLocaleString());
    } catch (err) {
      console.error("Failed to compile Gemini forensics details:", err);
    } finally {
      setAiLoading(false);
    }
  };

  const loadProfile = async () => {
    setLoading(true);
    const profileData = await getUserProfile(userId);
    setData(profileData);
    setLoading(false);
    
    if (profileData) {
      loadAiData(profileData);
      const graphNodes = getGraphNodesForUser(userId, profileData.profile.name);
      setNodes(graphNodes);
      setSelectedNode(graphNodes[0]); // default select user node
    }
  };

  useEffect(() => {
    loadProfile();
  }, [userId]);

  const handleAction = async (action: 'freeze' | 'mfa' | 'lock') => {
    setActionMsg('');
    setActionStatus('idle');
    const msg = await performUserAction(userId, action);
    setActionMsg(msg);
    setActionStatus('success');
    loadProfile();
  };

  // Drag handlers for SVG graph nodes
  const handleMouseDown = (nodeId: string) => {
    setDraggingNode(nodeId);
  };

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement, MouseEvent>) => {
    if (!draggingNode || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setNodes(prev => prev.map(n => n.id === draggingNode ? { ...n, x: Math.max(10, Math.min(x, 490)), y: Math.max(10, Math.min(y, 340)) } : n));
  };

  const handleMouseUp = () => {
    setDraggingNode(null);
  };

  const getNodeCoordinates = (nodeId: string) => {
    const node = nodes.find(n => n.id === nodeId);
    return node ? { x: node.x, y: node.y } : { x: 250, y: 150 };
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-40 backdrop-blur-xs">
        <div className="bg-soc-sidebar border border-soc-card p-8 rounded-2xl flex items-center gap-3">
          <div className="animate-spin w-5 h-5 rounded-full border-t-2 border-b-2 border-soc-blue"></div>
          <span className="text-xs text-soc-muted font-bold uppercase tracking-wider">Compiling Profile...</span>
        </div>
      </div>
    );
  }

  if (!data) return null;

  const { profile, transactions = [], logins = [] } = data;
  const displayRiskScore = aiAnalysis ? aiAnalysis.riskScore : profile.riskScore;

  const getNodeColor = (type: string) => {
    switch (type) {
      case 'user': return 'fill-soc-blue stroke-white';
      case 'device': return 'fill-soc-blue/30 stroke-soc-blue';
      case 'location': return 'fill-soc-yellow/30 stroke-soc-yellow';
      case 'ip': return 'fill-soc-yellow/40 stroke-soc-yellow';
      case 'vpn': return 'fill-soc-yellow/55 stroke-soc-yellow';
      case 'transaction': return 'fill-soc-red/30 stroke-soc-red';
      case 'threat': return 'fill-soc-red/50 stroke-soc-red';
      case 'beneficiary': return 'fill-soc-blue/20 stroke-soc-blue';
      default: return 'fill-soc-card stroke-soc-muted';
    }
  };

  const ForensicSkeleton = () => (
    <div className="space-y-5 animate-pulse pt-2 text-left">
      <div className="h-10 bg-soc-bg border border-soc-card rounded-xl w-3/4"></div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="h-16 bg-soc-bg border border-soc-card rounded-xl"></div>
        <div className="h-16 bg-soc-bg border border-soc-card rounded-xl"></div>
        <div className="h-16 bg-soc-bg border border-soc-card rounded-xl"></div>
      </div>
      <div className="h-24 bg-soc-bg border border-soc-card rounded-xl"></div>
      <div className="h-24 bg-soc-bg border border-soc-card rounded-xl"></div>
      <div className="h-28 bg-soc-bg border border-soc-card rounded-xl"></div>
    </div>
  );

  return (
    <div className="fixed inset-0 bg-black/75 flex items-center justify-center z-40 p-4 backdrop-blur-xs select-none">
      
      {/* CSS injection for dash connections animation */}
      <style>{`
        @keyframes dashMove {
          to {
            stroke-dashoffset: -20;
          }
        }
        .graph-marching-link {
          stroke-dasharray: 6,4;
          animation: dashMove 1.2s linear infinite;
        }
      `}</style>

      <div className="w-full max-w-5xl bg-soc-sidebar border border-soc-card rounded-2xl overflow-hidden shadow-2xl flex flex-col h-[650px] animate-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="p-4 bg-soc-card border-b border-soc-muted/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-soc-blue/10 p-2 rounded-lg border border-soc-blue/30 text-soc-blue">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-bold text-sm text-white">Identity Audit Center</h2>
              <p className="text-xs text-soc-muted">Detailed authentication, behavioral indices & correlation alerts</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-soc-sidebar rounded-lg text-soc-muted hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content grid */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 overflow-hidden">
          
          {/* Left panel: Info & Actions */}
          <div className="p-6 border-r border-soc-card bg-soc-bg/20 flex flex-col justify-between overflow-y-auto space-y-6">
            
            {/* User Meta */}
            <div className="flex items-center gap-4 text-left">
              <img src={profile.avatar} alt={profile.name} className="h-16 w-16 rounded-2xl object-cover border border-soc-muted/20" />
              <div>
                <h3 className="font-bold text-base text-white">{profile.name}</h3>
                <span className="text-[11px] text-soc-muted uppercase tracking-wider block font-semibold">{profile.department}</span>
                <span className={`mt-1.5 inline-block text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                  profile.currentStatus === 'Frozen' ? 'bg-soc-red/10 text-soc-red border border-soc-red/20' :
                  profile.currentStatus === 'Suspicious' || profile.currentStatus === 'Locked' ? 'bg-soc-yellow/10 text-soc-yellow border border-soc-yellow/20 animate-pulse' :
                  'bg-soc-green/10 text-soc-green border border-soc-green/20'
                }`}>
                  Status: {profile.currentStatus}
                </span>
              </div>
            </div>

            {/* Speedometer Risk Gauge (Wow Upgrade) */}
            <div className="flex flex-col items-center py-4 bg-soc-card/30 rounded-2xl border border-soc-muted/5">
              <RiskSpeedometer score={displayRiskScore} size={165} />
            </div>

            {/* Devices & Location info */}
            <div className="space-y-2.5 text-left text-xs bg-soc-card/20 p-4 rounded-2xl border border-soc-muted/5">
              <span className="text-[10px] font-bold text-soc-muted uppercase tracking-wider block mb-1">Baseline Profile</span>
              <div className="flex items-center gap-2 text-white">
                <MapPin className="w-3.5 h-3.5 text-soc-blue" />
                <span className="font-medium">Origin city:</span>
                <span className="text-soc-muted font-mono">{profile.baseLocation}</span>
              </div>
              <div className="flex items-center gap-2 text-white">
                <Smartphone className="w-3.5 h-3.5 text-soc-blue" />
                <span className="font-medium">Baseline device:</span>
                <span className="text-soc-muted truncate font-mono" title={profile.baseDevice}>{profile.baseDevice}</span>
              </div>
              <div className="flex items-center gap-2 text-white">
                <Laptop className="w-3.5 h-3.5 text-soc-blue" />
                <span className="font-medium">Avg Transaction:</span>
                <span className="text-soc-muted font-mono">₹{profile.avgTxAmount?.toLocaleString()}</span>
              </div>
            </div>

            {/* Mitigation Controls */}
            <div className="space-y-2">
              <span className="text-[10px] font-bold text-soc-muted uppercase tracking-wider block text-left">Mitigation Controls</span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => handleAction('freeze')}
                  className="flex items-center justify-center gap-1.5 p-2 bg-soc-red/10 hover:bg-soc-red/20 border border-soc-red/25 text-soc-red rounded-xl text-xs font-bold transition-all cursor-pointer"
                >
                  <UserX className="w-3.5 h-3.5" />
                  Freeze Account
                </button>
                <button
                  onClick={() => handleAction('lock')}
                  className="flex items-center justify-center gap-1.5 p-2 bg-soc-card hover:bg-soc-sidebar border border-soc-muted/10 text-soc-text rounded-xl text-xs font-bold transition-all cursor-pointer"
                >
                  <Lock className="w-3.5 h-3.5 text-soc-yellow" />
                  Lock Session
                </button>
                <button
                  onClick={() => handleAction('mfa')}
                  className="flex items-center justify-center gap-1.5 p-2 bg-soc-card hover:bg-soc-sidebar border border-soc-muted/10 text-soc-text rounded-xl text-xs font-bold transition-all cursor-pointer"
                >
                  <KeyRound className="w-3.5 h-3.5 text-soc-blue" />
                  Force MFA
                </button>
                <button
                  onClick={() => { onClose(); setActivePage('incident-reports'); }}
                  className="flex items-center justify-center gap-1.5 p-2 bg-soc-blue/10 hover:bg-soc-blue/20 border border-soc-blue/20 text-soc-blue rounded-xl text-xs font-bold transition-all cursor-pointer"
                >
                  <FileDown className="w-3.5 h-3.5" />
                  Report Doc
                </button>
              </div>

              {actionStatus === 'success' && (
                <div className="p-2.5 bg-soc-green/10 border border-soc-green/20 rounded-xl text-[10px] text-soc-green text-center font-semibold mt-2">
                  {actionMsg}
                </div>
              )}
            </div>

          </div>

          {/* Right Panel: Tab-driven Table or Forensics */}
          <div className="lg:col-span-2 p-6 flex flex-col overflow-hidden space-y-4 text-left">
            
            {/* Custom Tab selectors (3 Tabs now) */}
            <div className="flex gap-4 border-b border-soc-muted/10 pb-2">
              <button
                onClick={() => setActiveTab('telemetry')}
                className={`pb-2 text-xs font-bold uppercase transition-all cursor-pointer ${
                  activeTab === 'telemetry'
                    ? 'border-b-2 border-soc-blue text-white'
                    : 'text-soc-muted hover:text-white'
                }`}
              >
                Telemetry Logs
              </button>
              <button
                onClick={() => setActiveTab('forensics')}
                className={`pb-2 text-xs font-bold uppercase transition-all cursor-pointer flex items-center gap-1.5 ${
                  activeTab === 'forensics'
                    ? 'border-b-2 border-soc-blue text-white'
                    : 'text-soc-muted hover:text-white'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-soc-blue" />
                AI Forensics & Predictions
              </button>
              <button
                onClick={() => setActiveTab('graph')}
                className={`pb-2 text-xs font-bold uppercase transition-all cursor-pointer flex items-center gap-1.5 ${
                  activeTab === 'graph'
                    ? 'border-b-2 border-soc-blue text-white'
                    : 'text-soc-muted hover:text-white'
                }`}
              >
                <GitCommit className="w-3.5 h-3.5 text-soc-yellow" />
                Investigation Graph
              </button>
            </div>

            {/* TAB CONTENT: TELEMETRY LOGS */}
            {activeTab === 'telemetry' && (
              <div className="flex-1 flex flex-col space-y-4 overflow-hidden min-h-0">
                <div className="p-4 bg-soc-blue/5 border border-soc-blue/15 rounded-2xl space-y-1.5">
                  <span className="text-[10px] font-bold text-soc-blue uppercase tracking-wider flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Sentinel Explainable AI Diagnosis
                  </span>
                  <p className="text-[11px] text-soc-text leading-relaxed">
                    {profile.details || "No threat metrics detected on baseline profile configuration."}
                  </p>
                </div>

                <div className="flex-1 min-h-0 grid grid-rows-2 gap-4">
                  {/* Transactions Table */}
                  <div className="flex flex-col bg-soc-card/30 border border-soc-muted/5 rounded-2xl p-4 overflow-hidden">
                    <span className="text-[10px] font-bold text-soc-muted uppercase tracking-wider block mb-2.5">Recent Transaction Log (Correlated)</span>
                    <div className="flex-1 overflow-y-auto min-h-0">
                      <table className="w-full text-[11px] border-collapse">
                        <thead>
                          <tr className="border-b border-soc-muted/5 text-soc-muted font-bold text-left">
                            <th className="pb-2">Tx ID</th>
                            <th className="pb-2">Merchant</th>
                            <th className="pb-2">Amount</th>
                            <th className="pb-2">Location</th>
                            <th className="pb-2 text-right">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-soc-muted/5 font-mono">
                          {transactions.length === 0 ? (
                            <tr>
                              <td colSpan={5} className="py-4 text-center text-soc-muted">No transactions on record</td>
                            </tr>
                          ) : (
                            transactions.map((tx: any) => (
                              <tr key={tx.id} className="hover:bg-soc-sidebar/40">
                                <td className="py-2 text-soc-blue font-bold">{tx.id}</td>
                                <td className="py-2 text-white truncate max-w-[120px]" title={tx.merchant}>{tx.merchant}</td>
                                <td className="py-2 text-white font-bold">₹{tx.amount.toLocaleString()}</td>
                                <td className="py-2 text-soc-muted">{tx.location}</td>
                                <td className="py-2 text-right">
                                  <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase ${
                                    tx.status === 'Flagged' ? 'bg-soc-red/10 text-soc-red border border-soc-red/20' : 'bg-soc-green/10 text-soc-green border border-soc-green/20'
                                  }`}>
                                    {tx.status}
                                  </span>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Login Table */}
                  <div className="flex flex-col bg-soc-card/30 border border-soc-muted/5 rounded-2xl p-4 overflow-hidden">
                    <span className="text-[10px] font-bold text-soc-muted uppercase tracking-wider block mb-2.5">Authentication Audits (Last 20)</span>
                    <div className="flex-1 overflow-y-auto min-h-0">
                      <table className="w-full text-[11px] border-collapse">
                        <thead>
                          <tr className="border-b border-soc-muted/5 text-soc-muted font-bold text-left">
                            <th className="pb-2">Timestamp</th>
                            <th className="pb-2">Device</th>
                            <th className="pb-2">IP Addr</th>
                            <th className="pb-2">Location</th>
                            <th className="pb-2">VPN</th>
                            <th className="pb-2 text-right">Auth</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-soc-muted/5 font-mono">
                          {logins.length === 0 ? (
                            <tr>
                              <td colSpan={6} className="py-4 text-center text-soc-muted">No login audit tracks available</td>
                            </tr>
                          ) : (
                            logins.map((login: any) => (
                              <tr key={login.id} className="hover:bg-soc-sidebar/40">
                                <td className="py-2 text-soc-muted">{new Date(login.timestamp).toLocaleString()}</td>
                                <td className="py-2 text-white truncate max-w-[120px]" title={login.device}>{login.device}</td>
                                <td className="py-2 text-soc-muted">{login.ip}</td>
                                <td className="py-2 text-white">{login.location}</td>
                                <td className="py-2">
                                  {login.vpn ? (
                                    <span className="text-soc-yellow font-bold uppercase text-[9px] bg-soc-yellow/10 px-1 py-0.5 rounded border border-soc-yellow/20">VPN</span>
                                  ) : (
                                    <span className="text-soc-muted">-</span>
                                  )}
                                </td>
                                <td className="py-2 text-right">
                                  <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase ${
                                    login.status === 'Failed' ? 'bg-soc-red/10 text-soc-red' : 'bg-soc-green/10 text-soc-green'
                                  }`}>
                                    {login.status}
                                  </span>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB CONTENT: AI FORENSICS & PREDICTIONS */}
            {activeTab === 'forensics' && (
              <div className="flex-1 flex flex-col space-y-4 overflow-y-auto min-h-0 pr-1 text-xs">
                {aiLoading ? (
                  <ForensicSkeleton />
                ) : !aiAnalysis ? (
                  <div className="py-12 text-center text-soc-muted border border-dashed border-soc-card rounded-2xl">
                    <AlertCircle className="w-8 h-8 text-soc-blue mx-auto mb-2" />
                    Failed to compile Gemini forensics details. Try reloading the window.
                  </div>
                ) : (
                  <div className="space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-soc-card/40 border border-soc-muted/10 rounded-xl">
                      <div className="flex items-center gap-1.5">
                        <Cpu className="w-4 h-4 text-soc-blue" />
                        <span className="font-bold text-white uppercase text-[10px]">AI Engine:</span>
                        <span className="text-soc-blue font-mono text-[10px] font-bold">{aiAnalysis.aiModel || "Gemini 1.5 Flash"}</span>
                      </div>
                      {analysisTime && (
                        <div className="flex items-center gap-1.5 text-soc-muted text-[10px] font-mono">
                          <Calendar className="w-3.5 h-3.5" />
                          <span>Audit Sweep: {analysisTime}</span>
                        </div>
                      )}
                    </div>

                    {aiAnalysis.isFallback && (
                      <div className="p-3 bg-soc-yellow/10 border border-soc-yellow/20 rounded-xl text-soc-yellow font-bold text-[10px] flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4 animate-pulse shrink-0" />
                        <span>AI service offline. Loading rule-based backup analyses.</span>
                      </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                      <div className="p-3 bg-soc-bg border border-soc-card rounded-xl text-left">
                        <span className="text-[9px] text-soc-muted uppercase font-bold block">Assigned Risk</span>
                        <span className={`text-base font-bold font-mono ${
                          aiAnalysis.riskScore >= 75 ? 'text-soc-red' : aiAnalysis.riskScore >= 40 ? 'text-soc-yellow' : 'text-soc-green'
                        }`}>
                          {aiAnalysis.riskScore}%
                        </span>
                      </div>
                      <div className="p-3 bg-soc-bg border border-soc-card rounded-xl text-left">
                        <span className="text-[9px] text-soc-muted uppercase font-bold block">AI Confidence</span>
                        <span className="text-base font-bold font-mono text-soc-blue">
                          {aiAnalysis.confidenceLevel}%
                        </span>
                      </div>
                      <div className="p-3 bg-soc-bg border border-soc-card rounded-xl text-left">
                        <span className="text-[9px] text-soc-muted uppercase font-bold block">Threat Category</span>
                        <span className="text-xs font-bold text-white truncate block mt-0.5" title={aiAnalysis.threatCategory}>
                          {aiAnalysis.threatCategory}
                        </span>
                      </div>
                      <div className="p-3 bg-soc-bg border border-soc-card rounded-xl text-left">
                        <span className="text-[9px] text-soc-muted uppercase font-bold block">Fraud Pattern</span>
                        <span className="text-xs font-bold text-white truncate block mt-0.5" title={aiAnalysis.fraudPattern || 'Baseline'}>
                          {aiAnalysis.fraudPattern || 'Baseline'}
                        </span>
                      </div>
                    </div>

                    <div className="p-4 bg-soc-card/30 border border-soc-muted/5 rounded-2xl text-left space-y-1.5">
                      <h4 className="text-[10px] font-bold text-white uppercase tracking-wider">Executive Overview</h4>
                      <p className="text-[11px] text-soc-text leading-relaxed font-sans">
                        {aiAnalysis.executiveSummary}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="p-4 bg-soc-bg border border-soc-card rounded-2xl text-left space-y-1.5">
                        <h4 className="text-[10px] font-bold text-soc-blue uppercase tracking-wider flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5 text-soc-blue" />
                          Root Cause Anomaly
                        </h4>
                        <p className="text-[11px] text-soc-muted leading-relaxed">
                          {aiAnalysis.rootCause}
                        </p>
                      </div>
                      <div className="p-4 bg-soc-bg border border-soc-card rounded-2xl text-left space-y-1.5">
                        <h4 className="text-[10px] font-bold text-soc-blue uppercase tracking-wider flex items-center gap-1">
                          <Cpu className="w-3.5 h-3.5 text-soc-blue" />
                          Explainable AI Reasoning
                        </h4>
                        <p className="text-[11px] text-soc-muted leading-relaxed">
                          {aiAnalysis.explainableAIReasoning}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="p-4 bg-soc-bg border border-soc-card rounded-2xl text-left space-y-1.5">
                        <span className="text-[9px] text-soc-muted uppercase font-bold block">Business Exposure Impact</span>
                        <p className="text-[11px] text-soc-text leading-relaxed">
                          {aiAnalysis.businessImpact}
                        </p>
                      </div>
                      <div className="p-4 bg-soc-bg border border-soc-card rounded-2xl text-left space-y-1.5">
                        <span className="text-[9px] text-soc-muted uppercase font-bold block">Next Predicted Action</span>
                        <p className="text-[11px] text-soc-text leading-relaxed">
                          {aiAnalysis.nextPossibleAttack}
                        </p>
                      </div>
                    </div>

                    {aiPredictions && (
                      <div className="p-4 bg-soc-card/30 border border-soc-muted/5 rounded-2xl text-left space-y-3">
                        <h4 className="text-[10px] font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                          <TrendingUp className="w-3.5 h-3.5 text-soc-yellow" />
                          Gemini Attacker Path Predictions
                        </h4>
                        <div className="space-y-3">
                          {aiPredictions.predictions?.map((pred: any, idx: number) => (
                            <div key={idx} className="bg-soc-bg border border-soc-card p-3 rounded-xl space-y-1.5">
                              <div className="flex justify-between items-center text-xs">
                                <span className="font-bold text-white flex items-center gap-1.5">
                                  <span className="text-soc-blue font-mono">➔</span>
                                  {pred.action}
                                </span>
                                <span className="font-bold font-mono text-[10px] px-1.5 py-0.5 rounded bg-soc-card border border-soc-muted/10 text-soc-blue">
                                  {pred.confidence}% Conf.
                                </span>
                              </div>
                              <div className="text-[11px] text-soc-muted font-sans flex items-start gap-1">
                                <span className="text-[10px] uppercase font-bold text-soc-blue shrink-0">Remedy:</span>
                                <span>{pred.mitigation}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* TAB CONTENT: INTERACTIVE INVESTIGATION RELATIONSHIP GRAPH */}
            {activeTab === 'graph' && (
              <div className="flex-1 flex flex-col space-y-4 overflow-hidden min-h-0">
                <div className="p-3 bg-soc-yellow/5 border border-soc-yellow/15 rounded-2xl text-[10px] text-soc-yellow flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 animate-pulse" />
                  <span>Interactive Node Sandbox. Click and drag nodes to rearrange. Click any node to inspect details below.</span>
                </div>

                {/* SVG Relationship Graph area */}
                <div className="flex-1 bg-black/60 rounded-2xl border border-soc-card relative overflow-hidden">
                  <svg
                    ref={svgRef}
                    className="w-full h-full cursor-grab active:cursor-grabbing"
                    onMouseMove={handleMouseMove}
                    onMouseUp={handleMouseUp}
                    onMouseLeave={handleMouseUp}
                  >
                    {/* Render connection links */}
                    {links.map((link, idx) => {
                      const from = getNodeCoordinates(link.source);
                      const to = getNodeCoordinates(link.target);
                      return (
                        <line
                          key={idx}
                          x1={from.x}
                          y1={from.y}
                          x2={to.x}
                          y2={to.y}
                          stroke="#1E293B"
                          strokeWidth="2.5"
                          className={link.animated ? "stroke-soc-blue/50 graph-marching-link" : ""}
                        />
                      );
                    })}

                    {/* Render node circles */}
                    {nodes.map((node) => {
                      const isSelected = selectedNode?.id === node.id;
                      return (
                        <g
                          key={node.id}
                          transform={`translate(${node.x},${node.y})`}
                          className="cursor-pointer"
                          onClick={() => setSelectedNode(node)}
                          onMouseDown={() => handleMouseDown(node.id)}
                        >
                          {/* Outer glow ring for selected node */}
                          {isSelected && (
                            <circle
                              r="18"
                              className="fill-none stroke-soc-blue stroke-2 animate-ping opacity-40"
                            />
                          )}
                          
                          {/* Main node circle */}
                          <circle
                            r="12"
                            className={`${getNodeColor(node.type)} stroke-2 transition-all hover:scale-115`}
                          />
                          
                          {/* Inner core marker */}
                          <circle r="4" fill="#FFFFFF" opacity="0.8" />
                          
                          {/* Node label text */}
                          <text
                            y="22"
                            textAnchor="middle"
                            fill={isSelected ? "#3B82F6" : "#FFFFFF"}
                            fontSize="8"
                            fontWeight="bold"
                            className="pointer-events-none drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)] font-sans"
                          >
                            {node.label}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>

                {/* Node Details Inspection Display card */}
                {selectedNode && (
                  <div className="p-4 bg-soc-card/40 border border-soc-muted/10 rounded-2xl text-left space-y-1.5 animate-in slide-in-from-bottom-2 duration-150">
                    <div className="flex justify-between items-center">
                      <span className="text-[9px] font-bold text-soc-blue uppercase tracking-wider font-mono">
                        Node Inspector // Type: {selectedNode.type.toUpperCase()}
                      </span>
                      <span className="text-[9px] text-soc-muted font-mono bg-soc-bg border border-soc-card px-2 py-0.5 rounded">
                        ID: {selectedNode.id}
                      </span>
                    </div>
                    <h4 className="text-xs font-bold text-white uppercase">{selectedNode.label}</h4>
                    <p className="text-[11px] text-soc-muted leading-relaxed font-sans">
                      {selectedNode.desc}
                    </p>
                  </div>
                )}
              </div>
            )}

          </div>

        </div>

      </div>
    </div>
  );
};
export default UserProfile;
