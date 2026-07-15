import React, { useState, useEffect } from 'react';
import { useSecurity } from '../context/SecurityContext';
import { FileText, Printer, Cpu, Clock, Calendar } from 'lucide-react';

export const IncidentReports: React.FC = () => {
  const { getAIReport } = useSecurity();
  const [selectedReportIndex, setSelectedReportIndex] = useState(0);
  const [socNotes, setSocNotes] = useState('Analyst Audit notes: Mitigated actively by Sentinel AI. Account is frozen. Active transaction hashes held inside routing vaults. Awaiting physical biometric identification and manager override.');
  const [reportMarkdown, setReportMarkdown] = useState<string>('');
  const [loadingReport, setLoadingReport] = useState<boolean>(true);
  const [reportTime, setReportTime] = useState<string | null>(null);

  const reports = [
    { userId: "U001", userName: "Rahul Sharma", threatType: "Account Takeover (ATO)", severity: "Critical", riskScore: 88 },
    { userId: "U002", userName: "Priya Nair", threatType: "Insider Threat / Data Exfiltration", severity: "Critical", riskScore: 94 },
    { userId: "U005", userName: "Rajesh Sen", threatType: "Impossible Travel Route Anomaly", severity: "High", riskScore: 92 }
  ];

  const currentProfile = reports[selectedReportIndex];

  const fetchReport = async (userId: string) => {
    setLoadingReport(true);
    setReportMarkdown('');
    setReportTime(null);
    try {
      const markdown = await getAIReport(userId);
      if (markdown) {
        setReportMarkdown(markdown);
        setReportTime(new Date().toLocaleString());
      } else {
        setReportMarkdown("Heuristics failure: Could not contact central Gemini API report generator. Check system configuration.");
      }
    } catch (err) {
      console.error("Failed to compile dynamic audit report:", err);
      setReportMarkdown("Heuristics failure: Connection timed out.");
    } finally {
      setLoadingReport(false);
    }
  };

  useEffect(() => {
    fetchReport(currentProfile.userId);
  }, [selectedReportIndex]);

  const handlePrint = () => {
    window.print();
  };

  // Convert Gemini Markdown to stylized React Elements
  const renderMarkdown = (text: string) => {
    if (!text) return null;
    return text.split('\n').map((line, idx) => {
      // Remove starting alert formatting tags
      const trimmed = line.trim();
      
      if (trimmed.startsWith('# ')) {
        return (
          <h1 key={idx} className="text-lg font-bold text-white border-b border-soc-muted/10 pb-3 mt-5 mb-3 uppercase tracking-wide print-title">
            {trimmed.replace('# ', '')}
          </h1>
        );
      }
      if (trimmed.startsWith('## ')) {
        return (
          <h2 key={idx} className="text-xs font-bold text-soc-blue uppercase tracking-wider mt-5 mb-2.5 border-b border-soc-muted/5 pb-1 flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5" />
            {trimmed.replace('## ', '')}
          </h2>
        );
      }
      if (trimmed.startsWith('* ') || trimmed.startsWith('- ')) {
        return (
          <li key={idx} className="text-xs text-soc-text ml-4 list-disc py-0.5 font-sans leading-relaxed">
            {trimmed.replace(/^[\*\-]\s+/, '')}
          </li>
        );
      }
      if (trimmed.startsWith('>')) {
        return (
          <div key={idx} className="p-3 bg-soc-sidebar/60 border-l-2 border-soc-blue rounded-r-xl text-xs text-soc-muted italic my-3 leading-relaxed font-sans">
            {trimmed.replace(/^>\s*/, '').replace(/\[!(WARNING|NOTE|TIP|IMPORTANT|CAUTION)\]\s*/, '')}
          </div>
        );
      }
      if (trimmed === '') return <div key={idx} className="h-2"></div>;
      
      return (
        <p key={idx} className="text-xs text-soc-text leading-relaxed font-sans mb-2">
          {trimmed}
        </p>
      );
    });
  };

  return (
    <div className="space-y-6 select-none text-left font-sans">
      
      {/* Print-specific style tag injected locally */}
      <style dangerouslySetInnerHTML={{__html: `
        @media print {
          body { background: white !important; color: black !important; }
          aside, header, select, button, textarea, .no-print { display: none !important; }
          main { margin: 0 !important; padding: 0 !important; }
          .print-container { border: none !important; background: transparent !important; padding: 0 !important; box-shadow: none !important; color: black !important; }
          .print-title { color: black !important; font-size: 20px !important; margin-top: 10px !important; }
          .print-card { border: 1px solid #ccc !important; background: white !important; color: black !important; padding: 15px !important; margin-bottom: 15px !important; }
          .text-white { color: black !important; }
          .text-soc-muted { color: #555 !important; }
          .text-soc-blue { color: #0055cc !important; }
          .text-soc-red { color: #cc0000 !important; }
          .bg-soc-bg { background: white !important; }
          .bg-soc-sidebar { background: #f9f9f9 !important; border: 1px solid #ccc !important; }
          .border-soc-card { border-color: #ccc !important; }
        }
      `}} />

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 no-print">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-wide">Incident Reports Center</h2>
          <p className="text-xs text-soc-muted">Compile and print executive-grade SOC incident reports for compliance audits and management reviews.</p>
        </div>

        {/* Selectors & Print trigger */}
        <div className="flex items-center gap-3">
          <select
            value={selectedReportIndex}
            onChange={(e) => setSelectedReportIndex(parseInt(e.target.value))}
            className="bg-soc-sidebar border border-soc-card px-3 py-2 rounded-xl text-xs text-white focus:outline-none cursor-pointer"
          >
            {reports.map((r, idx) => (
              <option key={idx} value={idx} className="bg-soc-card">{r.userName} ({r.threatType})</option>
            ))}
          </select>

          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-4 py-2 bg-soc-blue hover:bg-soc-blue/90 text-white text-xs font-bold rounded-xl cursor-pointer transition-colors glow-blue/15"
          >
            <Printer className="w-4 h-4" />
            Print / PDF Report
          </button>
        </div>
      </div>

      {/* Main Report Container */}
      <div className="p-8 bg-soc-card border border-soc-muted/10 rounded-2xl glass-card space-y-6 print-container">
        
        {/* Document Header */}
        <div className="flex justify-between items-start border-b border-soc-muted/10 pb-5">
          <div className="text-left">
            <h1 className="text-xl font-bold text-white tracking-wide print-title">SENTINEL AI INCIDENT AUDIT REPORT</h1>
            <div className="flex items-center gap-4 mt-1.5 flex-wrap">
              <span className="text-xs text-soc-muted font-mono">Doc Reference ID: INC-{currentProfile.userId}-{currentProfile.riskScore}</span>
              {reportTime && (
                <span className="text-xs text-soc-muted font-mono flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-soc-blue" />
                  Compiled: {reportTime}
                </span>
              )}
            </div>
          </div>
          <div className="text-right">
            <span className="text-[10px] bg-soc-blue/10 text-soc-blue border border-soc-blue/20 px-2.5 py-1 rounded font-mono font-bold tracking-widest uppercase">
              CONFIDENTIAL // BANK SEC Operations
            </span>
          </div>
        </div>

        {/* Report metadata block */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-soc-bg border border-soc-card p-4 rounded-xl print-card">
          <div className="text-left">
            <span className="text-[10px] text-soc-muted uppercase font-bold block">Assigned Risk Score</span>
            <span className="text-lg font-mono font-bold text-soc-red">{currentProfile.riskScore}% Critical</span>
          </div>
          <div className="text-left">
            <span className="text-[10px] text-soc-muted uppercase font-bold block">Threat Category</span>
            <span className="text-lg font-bold text-white truncate block">{currentProfile.threatType}</span>
          </div>
          <div className="text-left">
            <span className="text-[10px] text-soc-muted uppercase font-bold block">Affected Employee</span>
            <span className="text-lg font-bold text-white block">{currentProfile.userName}</span>
          </div>
          <div className="text-left">
            <span className="text-[10px] text-soc-muted uppercase font-bold block">Target ID</span>
            <span className="text-lg font-mono font-bold text-soc-blue block">{currentProfile.userId}</span>
          </div>
        </div>

        {/* Generated Report Content */}
        {loadingReport ? (
          <div className="py-20 text-center space-y-4">
            <div className="animate-spin w-8 h-8 rounded-full border-t-2 border-b-2 border-soc-blue mx-auto"></div>
            <p className="text-xs font-bold text-soc-blue uppercase tracking-widest animate-pulse flex items-center justify-center gap-1.5">
              <Cpu className="w-4 h-4 text-soc-blue" />
              Gemini compiles forensic intelligence...
            </p>
          </div>
        ) : (
          <div className="space-y-4 print-card text-left">
            {renderMarkdown(reportMarkdown)}
          </div>
        )}

        {/* Editable SOC notes */}
        <div className="space-y-2 text-left print-card no-print">
          <h3 className="text-xs font-bold text-soc-blue uppercase tracking-wider flex items-center gap-1">
            <Clock className="w-4 h-4" />
            Auditor Lead Analyst Field Notes
          </h3>
          <textarea
            value={socNotes}
            onChange={(e) => setSocNotes(e.target.value)}
            rows={3}
            placeholder="Enter manual auditor notes here..."
            className="w-full bg-soc-bg border border-soc-card rounded-xl p-3 text-xs text-soc-text focus:outline-none focus:border-soc-blue placeholder-soc-muted leading-relaxed"
          />
        </div>

      </div>

    </div>
  );
};
export default IncidentReports;
