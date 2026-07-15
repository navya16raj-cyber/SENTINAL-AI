import React, { createContext, useContext, useState, useEffect } from 'react';

export interface UserSummary {
  id: string;
  name: string;
  avatar: string;
  department: string;
  riskScore: number;
  currentStatus: string;
  location: string;
  device: string;
}

export interface Alert {
  id: string;
  userId: string;
  userName: string;
  type: string;
  severity: 'Low' | 'Medium' | 'High' | 'Critical';
  riskScore: number;
  confidence: number;
  time: string;
  location: string;
  device: string;
  status: 'Active' | 'Resolved';
  explanation: string;
}

export interface Transaction {
  id: string;
  userId: string;
  timestamp: string;
  amount: number;
  merchant: string;
  location: string;
  status: 'Completed' | 'Flagged';
  type: string;
  flagReason?: string;
}

export interface LoginEvent {
  id: string;
  userId: string;
  timestamp: string;
  device: string;
  ip: string;
  location: string;
  status: 'Success' | 'Failed';
  vpn: boolean;
}

export interface DashboardStats {
  totalTransactions: number;
  securityEvents: number;
  threatsDetected: number;
  highRiskAccounts: number;
  aiAccuracy: number;
  quantumRiskLevel: string;
  riskDistribution: {
    critical: number;
    high: number;
    medium: number;
    low: number;
  };
}

export interface UserProfileDetails {
  profile: {
    id: string;
    name: string;
    avatar: string;
    department: string;
    baseLocation: string;
    baseDevice: string;
    avgTxAmount: number;
    currentStatus: string;
    scenario: string;
    riskScore: number;
    details: string;
  };
  transactions: Transaction[];
  logins: LoginEvent[];
  alerts: Alert[];
}

export interface AIAnalysisResult {
  riskScore: number;
  threatCategory: string;
  executiveSummary: string;
  rootCause: string;
  explainableAIReasoning: string;
  confidenceLevel: number;
  businessImpact: string;
  fraudPattern: string;
  insiderThreatPossibility: string;
  recommendedActions: string[];
  nextPossibleAttack: string;
  socAnalystNotes: string;
  mitreAttackMapping: string[];
  aiModel?: string;
  isFallback?: boolean;
}

export interface AIPredictionsResult {
  predictions: {
    action: string;
    confidence: number;
    mitigation: string;
  }[];
  overallRiskIndex: 'Low' | 'Medium' | 'High' | 'Critical';
  aiModel?: string;
}

export interface AIExecutiveSummaryResult {
  threatLevel: 'Low' | 'Elevated' | 'High' | 'Critical';
  financialImpact: string;
  businessRisk: string;
  immediateActions: string[];
  futureRecommendations: string[];
  narrative: string;
  aiModel?: string;
  isFallback?: boolean;
}

interface SecurityContextType {
  activePage: string;
  setActivePage: (page: string) => void;
  selectedUserId: string | null;
  setSelectedUserId: (id: string | null) => void;
  stats: DashboardStats | null;
  alerts: Alert[];
  users: UserSummary[];
  transactions: Transaction[];
  logins: LoginEvent[];
  loading: boolean;
  activeReplayAlert: Alert | null;
  setActiveReplayAlert: (alert: Alert | null) => void;
  aiExplainAlert: Alert | null;
  setAiExplainAlert: (alert: Alert | null) => void;
  refreshData: () => Promise<void>;
  resetDemoData: (scenario: 'ransomware' | 'phishing' | 'insider' | 'normal') => Promise<void>;
  performUserAction: (userId: string, action: 'freeze' | 'mfa' | 'lock') => Promise<string>;
  uploadLogFile: (file: File) => Promise<{ recordsCount: number; alertsCreated: number; filename: string }>;
  resolveAlert: (alertId: string) => Promise<void>;
  getUserProfile: (userId: string) => Promise<UserProfileDetails | null>;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  
  // New Gemini AI methods
  getAIAnalysis: (userId: string, recentTx?: any, currentLogin?: any, passwordChanged?: boolean) => Promise<AIAnalysisResult | null>;
  getAIReport: (userId: string) => Promise<string | null>;
  getAIPredictions: (userId: string) => Promise<AIPredictionsResult | null>;
  getAIExecutiveSummary: () => Promise<AIExecutiveSummaryResult | null>;
}

const SecurityContext = createContext<SecurityContextType | undefined>(undefined);

const API_URL = import.meta.env.VITE_API_URL || '/api';

export const SecurityProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activePage, setActivePage] = useState<string>('dashboard');
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [users, setUsers] = useState<UserSummary[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [logins, setLogins] = useState<LoginEvent[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [activeReplayAlert, setActiveReplayAlert] = useState<Alert | null>(null);
  const [aiExplainAlert, setAiExplainAlert] = useState<Alert | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');

  const refreshData = async () => {
    try {
      setLoading(true);
      const [statsRes, alertsRes, usersRes, txsRes, loginsRes] = await Promise.all([
        fetch(`${API_URL}/stats`),
        fetch(`${API_URL}/alerts`),
        fetch(`${API_URL}/users`),
        fetch(`${API_URL}/transactions`),
        fetch(`${API_URL}/logins`),
      ]);

      const [statsData, alertsData, usersData, txsData, loginsData] = await Promise.all([
        statsRes.json(),
        alertsRes.json(),
        usersRes.json(),
        txsRes.json(),
        loginsRes.json(),
      ]);

      setStats(statsData);
      setAlerts(alertsData);
      setUsers(usersData);
      setTransactions(txsData);
      setLogins(loginsData);
    } catch (err) {
      console.error('Failed to load Sentinel SOC telemetry data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshData();
    const interval = setInterval(() => {
      refreshData();
    }, 20000);
    return () => clearInterval(interval);
  }, []);

  const resetDemoData = async (scenario: 'ransomware' | 'phishing' | 'insider' | 'normal') => {
    try {
      setLoading(true);
      const res = await fetch(`${API_URL}/reset`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scenario }),
      });
      const data = await res.json();
      console.log('Demo mode reset:', data.message);
      await refreshData();
    } catch (err) {
      console.error('Failed to reset demo data:', err);
    } finally {
      setLoading(false);
    }
  };

  const performUserAction = async (userId: string, action: 'freeze' | 'mfa' | 'lock'): Promise<string> => {
    try {
      const res = await fetch(`${API_URL}/users/${userId}/action`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      });
      const data = await res.json();
      await refreshData();
      return data.message || 'Mitigation action triggered successfully.';
    } catch (err) {
      console.error('Failed to execute mitigation action:', err);
      return 'Mitigation action failed.';
    }
  };

  const uploadLogFile = async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch(`${API_URL}/upload`, {
      method: 'POST',
      body: formData,
    });
    
    if (!res.ok) {
      const errData = await res.json();
      throw new Error(errData.error || 'Failed to upload and parse log file');
    }
    
    const result = await res.json();
    await refreshData();
    return result;
  };

  const resolveAlert = async (alertId: string) => {
    try {
      const res = await fetch(`${API_URL}/alerts/${alertId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'Resolved' }),
      });
      if (res.ok) {
        await refreshData();
      }
    } catch (err) {
      console.error('Failed to resolve alert:', err);
    }
  };

  const getUserProfile = async (userId: string): Promise<UserProfileDetails | null> => {
    try {
      const res = await fetch(`${API_URL}/users/${userId}`);
      if (!res.ok) return null;
      return await res.json();
    } catch (err) {
      console.error('Failed to fetch user profile details:', err);
      return null;
    }
  };

  // ----------------------------------------------------
  // GEMINI AI INTEGRATION METHODS
  // ----------------------------------------------------

  const getAIAnalysis = async (
    userId: string,
    recentTx?: any,
    currentLogin?: any,
    passwordChanged?: boolean
  ): Promise<AIAnalysisResult | null> => {
    try {
      const res = await fetch(`${API_URL}/ai/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, recentTx, currentLogin, passwordChanged }),
      });
      if (!res.ok) return null;
      return await res.json();
    } catch (err) {
      console.error('getAIAnalysis request failed:', err);
      return null;
    }
  };

  const getAIReport = async (userId: string): Promise<string | null> => {
    try {
      const res = await fetch(`${API_URL}/ai/report`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId }),
      });
      if (!res.ok) return null;
      const data = await res.json();
      return data.report;
    } catch (err) {
      console.error('getAIReport request failed:', err);
      return null;
    }
  };

  const getAIPredictions = async (userId: string): Promise<AIPredictionsResult | null> => {
    try {
      const res = await fetch(`${API_URL}/ai/predict`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId }),
      });
      if (!res.ok) return null;
      return await res.json();
    } catch (err) {
      console.error('getAIPredictions request failed:', err);
      return null;
    }
  };

  const getAIExecutiveSummary = async (): Promise<AIExecutiveSummaryResult | null> => {
    try {
      const res = await fetch(`${API_URL}/ai/executive-summary`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      if (!res.ok) return null;
      return await res.json();
    } catch (err) {
      console.error('getAIExecutiveSummary request failed:', err);
      return null;
    }
  };

  return (
    <SecurityContext.Provider
      value={{
        activePage,
        setActivePage,
        selectedUserId,
        setSelectedUserId,
        stats,
        alerts,
        users,
        transactions,
        logins,
        loading,
        activeReplayAlert,
        setActiveReplayAlert,
        aiExplainAlert,
        setAiExplainAlert,
        refreshData,
        resetDemoData,
        performUserAction,
        uploadLogFile,
        resolveAlert,
        getUserProfile,
        searchQuery,
        setSearchQuery,
        // AI methods
        getAIAnalysis,
        getAIReport,
        getAIPredictions,
        getAIExecutiveSummary,
      }}
    >
      {children}
    </SecurityContext.Provider>
  );
};

export const useSecurity = () => {
  const context = useContext(SecurityContext);
  if (!context) {
    throw new Error('useSecurity must be used within a SecurityProvider');
  }
  return context;
};
