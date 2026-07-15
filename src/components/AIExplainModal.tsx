import React, { useState, useEffect } from 'react';
import { useSecurity } from '../context/SecurityContext';
import { 
  X, Brain, Cpu, CheckSquare, 
  Activity, AlertCircle, RefreshCw 
} from 'lucide-react';

export const AIExplainModal: React.FC = () => {
  const { aiExplainAlert, setAiExplainAlert, getUserProfile, getAIAnalysis } = useSecurity();
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<any>(null);

  const compileExplanation = async () => {
    if (!aiExplainAlert) return;
    setLoading(true);
    setAnalysis(null);
    try {
      // Load target user profile
      const userProfile = await getUserProfile(aiExplainAlert.userId);
      if (userProfile) {
        const recentTx = userProfile.transactions?.[0] || null;
        const currentLogin = userProfile.logins?.[0] || null;
        const passwordChanged = userProfile.profile?.details?.toLowerCase().includes('password') || false;

        // Query real Gemini analysis
        const data = await getAIAnalysis(aiExplainAlert.userId, recentTx, currentLogin, passwordChanged);
        setAnalysis(data);
      }
    } catch (err) {
      console.error("AI Explain generation failed:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (aiExplainAlert) {
      compileExplanation();
    }
  }, [aiExplainAlert]);

  if (!aiExplainAlert) return null;

  return (
    <div className="fixed inset-0 bg-black/85 flex items-center justify-center z-55 p-4 backdrop-blur-md select-none">
      <div className="w-full max-w-3xl bg-soc-sidebar border border-soc-card rounded-2xl overflow-hidden shadow-2xl flex flex-col h-[520px] animate-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="p-4 bg-soc-card border-b border-soc-muted/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="bg-soc-blue/10 p-2 rounded-lg border border-soc-blue/30 text-soc-blue animate-pulse">
              <Brain className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-bold text-sm text-white">Gemini AI Explainer Panel</h2>
              <p className="text-xs text-soc-muted">Instant forensic audit analysis for active incident: {aiExplainAlert.id}</p>
            </div>
          </div>
          <button
            onClick={() => setAiExplainAlert(null)}
            className="p-1 hover:bg-soc-sidebar rounded-lg text-soc-muted hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Panel */}
        <div className="flex-1 p-6 overflow-y-auto space-y-5 text-xs text-left">
          
          {loading ? (
            <div className="h-full flex flex-col items-center justify-center space-y-4 animate-pulse">
              <RefreshCw className="w-8 h-8 text-soc-blue animate-spin" />
              <p className="text-xs font-bold uppercase tracking-wider text-soc-blue">
                Gemini compiling explainable security metrics...
              </p>
            </div>
          ) : !analysis ? (
            <div className="h-full flex flex-col items-center justify-center text-soc-muted">
              <AlertCircle className="w-8 h-8 text-soc-blue mb-2" />
              Failed to connect to security correlator. Reload and try again.
            </div>
          ) : (
            <div className="space-y-5 font-sans leading-relaxed text-soc-text">
              
              {/* Fallback Notice banner */}
              {analysis.isFallback && (
                <div className="p-3 bg-soc-yellow/10 border border-soc-yellow/20 rounded-xl text-soc-yellow font-bold text-[10px] flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 animate-pulse" />
                  <span>AI service temporarily offline. Loading rule-based explainers.</span>
                </div>
              )}

              {/* Status Header Metadata */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <div className="p-3 bg-soc-bg border border-soc-card rounded-xl">
                  <span className="text-[9px] text-soc-muted uppercase font-bold block">Target Account</span>
                  <span className="text-xs font-bold text-white block mt-0.5">{aiExplainAlert.userName}</span>
                </div>
                <div className="p-3 bg-soc-bg border border-soc-card rounded-xl">
                  <span className="text-[9px] text-soc-muted uppercase font-bold block">Assigned Risk</span>
                  <span className={`text-xs font-bold block mt-0.5 ${
                    analysis.riskScore >= 75 ? 'text-soc-red' : 'text-soc-yellow'
                  }`}>
                    {analysis.riskScore}%
                  </span>
                </div>
                <div className="p-3 bg-soc-bg border border-soc-card rounded-xl">
                  <span className="text-[9px] text-soc-muted uppercase font-bold block">Threat Category</span>
                  <span className="text-xs font-bold text-white truncate block mt-0.5">{analysis.threatCategory}</span>
                </div>
                <div className="p-3 bg-soc-bg border border-soc-card rounded-xl">
                  <span className="text-[9px] text-soc-muted uppercase font-bold block">AI Confidence</span>
                  <span className="text-xs font-bold text-soc-blue block mt-0.5">{analysis.confidenceLevel}% Accuracy</span>
                </div>
              </div>

              {/* Executive summary block */}
              <div className="p-4 bg-soc-card/30 border border-soc-muted/5 rounded-2xl">
                <h4 className="text-[10px] font-bold text-white uppercase tracking-wider mb-1 flex items-center gap-1">
                  <Activity className="w-3.5 h-3.5 text-soc-blue" />
                  Executive Audit Summary
                </h4>
                <p className="text-[11px] leading-relaxed text-soc-text font-medium">
                  {analysis.executiveSummary}
                </p>
              </div>

              {/* Technical analysis details */}
              <div className="p-4 bg-soc-bg border border-soc-card rounded-2xl">
                <h4 className="text-[10px] font-bold text-soc-blue uppercase tracking-wider mb-1">Technical Correlation Analysis</h4>
                <p className="text-[11px] leading-relaxed text-soc-muted">
                  {analysis.explainableAIReasoning}
                </p>
              </div>

              {/* Root Cause & Impact */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-soc-bg border border-soc-card rounded-2xl">
                  <span className="text-[9px] text-soc-muted uppercase font-bold block mb-1">Root Cause</span>
                  <p className="text-[11px] leading-relaxed text-soc-text">
                    {analysis.rootCause}
                  </p>
                </div>
                <div className="p-4 bg-soc-bg border border-soc-card rounded-2xl">
                  <span className="text-[9px] text-soc-muted uppercase font-bold block mb-1">Business Impact</span>
                  <p className="text-[11px] leading-relaxed text-soc-text">
                    {analysis.businessImpact}
                  </p>
                </div>
              </div>

              {/* Mitigations checklist & Predictions */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Mitigation Checklist */}
                <div className="p-4 bg-soc-bg border border-soc-card rounded-2xl space-y-2">
                  <h4 className="text-[10px] font-bold text-soc-blue uppercase tracking-wider border-b border-soc-muted/5 pb-1 flex items-center gap-1">
                    <CheckSquare className="w-3.5 h-3.5 text-soc-blue" />
                    Recommended Actions
                  </h4>
                  <div className="space-y-1.5 pt-1">
                    {analysis.recommendedActions?.map((act: string, idx: number) => (
                      <div key={idx} className="flex items-center gap-2 text-[11px] text-soc-text font-medium">
                        <input type="checkbox" defaultChecked className="rounded border-soc-card accent-soc-blue h-3.5 w-3.5 shrink-0" />
                        <span>{act}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* MITRE Mapping & Next possible attack */}
                <div className="p-4 bg-soc-bg border border-soc-card rounded-2xl space-y-3">
                  <div>
                    <span className="text-[9px] text-soc-muted uppercase font-bold block mb-1">Next Attacker Action</span>
                    <p className="text-[11px] text-soc-text">
                      {analysis.nextPossibleAttack}
                    </p>
                  </div>
                  {analysis.mitreAttackMapping && analysis.mitreAttackMapping.length > 0 && (
                    <div>
                      <span className="text-[9px] text-soc-muted uppercase font-bold block mb-1">MITRE ATT&CK Codes</span>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {analysis.mitreAttackMapping.map((code: string, idx: number) => (
                          <span key={idx} className="bg-soc-red/10 text-soc-red border border-soc-red/20 px-2 py-0.5 rounded text-[8px] font-mono font-bold">
                            MITRE {code}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

              </div>

            </div>
          )}

        </div>

        {/* Footer controls */}
        <div className="p-4 bg-soc-card border-t border-soc-muted/10 flex justify-between items-center text-[10px] text-soc-muted font-mono">
          <div className="flex items-center gap-1">
            <Cpu className="w-3.5 h-3.5 text-soc-blue" />
            <span>Remediation Engine: Gemini 1.5 Flash</span>
          </div>
          <button
            onClick={() => setAiExplainAlert(null)}
            className="px-4 py-1.5 bg-soc-bg hover:bg-soc-card border border-soc-card text-white hover:text-soc-blue rounded-xl font-bold cursor-pointer transition-colors"
          >
            Dismiss Brief
          </button>
        </div>

      </div>
    </div>
  );
};
export default AIExplainModal;
