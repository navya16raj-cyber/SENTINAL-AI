import React, { useState, useRef } from 'react';
import { useSecurity } from '../context/SecurityContext';
import { Upload, File, FileText, CheckCircle, AlertTriangle, Play, Sparkles } from 'lucide-react';

export const UploadPage: React.FC = () => {
  const { uploadLogFile } = useSecurity();
  const [file, setFile] = useState<File | null>(null);
  const [isDragActive, setIsDragActive] = useState(false);
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [msg, setMsg] = useState('');
  const [uploadResult, setUploadResult] = useState<{ recordsCount: number; alertsCreated: number; filename: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const validateAndSetFile = (selectedFile: File) => {
    const ext = selectedFile.name.split('.').pop()?.toLowerCase();
    if (ext === 'json' || ext === 'csv') {
      setFile(selectedFile);
      setStatus('idle');
      setMsg('');
      setUploadResult(null);
    } else {
      setStatus('error');
      setMsg('Invalid file type. Only CSV and JSON telemetry logs are accepted.');
      setFile(null);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const handleAnalyzeLogs = async () => {
    if (!file) return;

    setStatus('loading');
    setMsg('Uploading and correlating database indices...');
    
    try {
      // Simulate slightly longer processing to show off the beautiful upload animation
      await new Promise(resolve => setTimeout(resolve, 1800));
      
      const result = await uploadLogFile(file);
      setUploadResult(result);
      setStatus('success');
      setMsg(`Analysed successfully! Filename: ${result.filename}`);
    } catch (err: any) {
      console.error(err);
      setStatus('error');
      setMsg(err.message || 'Log analysis failed due to system corruption.');
    }
  };

  const handleResetUpload = () => {
    setFile(null);
    setStatus('idle');
    setMsg('');
    setUploadResult(null);
  };

  // Generate realistic template files for download
  const handleDownloadTemplate = (type: 'csv' | 'json') => {
    let content = "";
    let mime = "";
    let filename = "";
    
    if (type === 'json') {
      const data = [
        { userId: "U001", amount: 250000, merchant: "Zerodha", location: "Delhi", device: "Linux Workstation", vpn: true, passwordChanged: true },
        { userId: "U007", amount: 49999, merchant: "Groww", location: "Pune", device: "OnePlus 11", vpn: false, passwordChanged: false }
      ];
      content = JSON.stringify(data, null, 2);
      mime = "application/json";
      filename = "sentinel_sec_logs.json";
    } else {
      content = "userId,amount,merchant,location,device,vpn,passwordChanged\nU001,250000,Zerodha,Delhi,Linux Workstation,true,true\nU007,49999,Groww,Pune,OnePlus 11,false,false\n";
      mime = "text/csv";
      filename = "sentinel_sec_logs.csv";
    }

    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 select-none text-left">
      <div>
        <h2 className="text-2xl font-bold text-white tracking-wide">Audit Log Correlation Engine</h2>
        <p className="text-xs text-soc-muted">Ingest external transaction and authentication logs to run unified threat heuristics.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Column: Dragger */}
        <div className="md:col-span-2 space-y-6">
          <div
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            onClick={status === 'success' ? undefined : triggerFileInput}
            className={`h-72 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center p-6 text-center cursor-pointer transition-all duration-300 ${
              isDragActive
                ? 'border-soc-blue bg-soc-blue/5 glow-blue/5'
                : file
                ? 'border-soc-green/50 bg-soc-green/5'
                : 'border-soc-card hover:border-soc-blue/50 bg-soc-card/30'
            }`}
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleChange}
              accept=".csv,.json"
              className="hidden"
            />

            {status === 'loading' ? (
              <div className="space-y-4">
                <div className="animate-spin rounded-full h-10 w-10 border-2 border-soc-blue border-t-transparent mx-auto"></div>
                <div>
                  <h4 className="text-sm font-bold text-white">Running AI Heuristics...</h4>
                  <p className="text-xs text-soc-muted mt-1">Parsing headers, assessing travel velocity, calculating deviation</p>
                </div>
              </div>
            ) : status === 'success' ? (
              <div className="space-y-4">
                <CheckCircle className="w-12 h-12 text-soc-green mx-auto animate-bounce" />
                <div>
                  <h4 className="text-sm font-bold text-white">Correlated successfully</h4>
                  <p className="text-xs text-soc-muted mt-1">{file?.name}</p>
                </div>
              </div>
            ) : file ? (
              <div className="space-y-4">
                <FileText className="w-12 h-12 text-soc-blue mx-auto" />
                <div>
                  <h4 className="text-sm font-bold text-white">{file.name}</h4>
                  <p className="text-xs text-soc-muted mt-1">Size: {(file.size / 1024).toFixed(2)} KB • Press Analyze to verify</p>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="p-3 bg-soc-bg border border-soc-card rounded-2xl w-fit mx-auto text-soc-blue">
                  <Upload className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Drag and drop security logs here</h4>
                  <p className="text-xs text-soc-muted mt-1">Accepts CSV or JSON file types containing transaction details.</p>
                </div>
              </div>
            )}
          </div>

          {/* Action buttons */}
          {file && (
            <div className="flex gap-4 justify-end">
              <button
                onClick={handleResetUpload}
                disabled={status === 'loading'}
                className="px-5 py-2.5 bg-soc-card hover:bg-soc-sidebar border border-soc-muted/10 text-soc-text text-xs font-bold rounded-xl cursor-pointer transition-colors disabled:opacity-50"
              >
                Clear File
              </button>
              {status !== 'success' && (
                <button
                  onClick={handleAnalyzeLogs}
                  disabled={status === 'loading'}
                  className="flex items-center gap-2 px-6 py-2.5 bg-soc-blue hover:bg-soc-blue/90 text-white text-xs font-bold rounded-xl cursor-pointer transition-all disabled:opacity-50 glow-blue/20"
                >
                  <Play className="w-4 h-4 fill-white" />
                  Analyze Log Stream
                </button>
              )}
            </div>
          )}
        </div>

        {/* Right Column: Templates / Correlation report details */}
        <div className="space-y-6">
          {/* Status logs alerts */}
          {status === 'error' && (
            <div className="p-4 bg-soc-red/10 border border-soc-red/20 rounded-2xl flex gap-3 text-xs text-soc-red">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              <div>
                <h4 className="font-bold">Execution Terminated</h4>
                <p className="mt-1 leading-normal text-soc-muted">{msg}</p>
              </div>
            </div>
          )}

          {/* Successful result details panel */}
          {uploadResult && (
            <div className="p-5 bg-soc-card border border-soc-muted/10 rounded-2xl space-y-4 animate-in fade-in slide-in-from-right-3 duration-250">
              <h3 className="text-xs font-bold text-soc-muted uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-soc-blue" />
                Ingestion Results
              </h3>
              
              <div className="space-y-3 font-mono text-[11px] text-soc-muted border-t border-soc-muted/5 pt-3">
                <div className="flex justify-between">
                  <span>File Parsed:</span>
                  <span className="text-white truncate max-w-[130px]" title={uploadResult.filename}>{uploadResult.filename}</span>
                </div>
                <div className="flex justify-between">
                  <span>Correlated Items:</span>
                  <span className="text-white font-bold">{uploadResult.recordsCount} records</span>
                </div>
                <div className="flex justify-between">
                  <span>Created Threats:</span>
                  <span className={`font-bold ${uploadResult.alertsCreated > 0 ? 'text-soc-red' : 'text-soc-green'}`}>
                    +{uploadResult.alertsCreated} active flags
                  </span>
                </div>
              </div>

              <div className="bg-soc-bg border border-soc-card p-3 rounded-xl text-xs text-soc-muted leading-relaxed">
                Logs mapped to corresponding user IDs. Suspicious activities have been flagged on the <button onClick={() => {}} className="text-soc-blue hover:underline">Threat Explorer</button> panel.
              </div>
            </div>
          )}

          {/* Guidelines Box */}
          <div className="p-5 bg-soc-card border border-soc-muted/10 rounded-2xl space-y-4">
            <h3 className="text-xs font-bold text-soc-muted uppercase tracking-wider">Log Templates</h3>
            <p className="text-xs text-soc-muted leading-relaxed">
              Test the Sentinel correlation engine by downloading and uploading these preset suspicious audit templates.
            </p>
            <div className="flex flex-col gap-2 pt-2">
              <button
                onClick={() => handleDownloadTemplate('csv')}
                className="flex items-center justify-between p-2.5 bg-soc-bg border border-soc-card hover:bg-soc-sidebar rounded-xl text-xs text-white transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <File className="w-4 h-4 text-soc-blue" />
                  Telemetry Log Template
                </span>
                <span className="text-[10px] bg-soc-card px-1.5 py-0.5 rounded font-mono text-soc-muted">.CSV</span>
              </button>
              <button
                onClick={() => handleDownloadTemplate('json')}
                className="flex items-center justify-between p-2.5 bg-soc-bg border border-soc-card hover:bg-soc-sidebar rounded-xl text-xs text-white transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <File className="w-4 h-4 text-soc-yellow" />
                  Telemetry Log Template
                </span>
                <span className="text-[10px] bg-soc-card px-1.5 py-0.5 rounded font-mono text-soc-muted">.JSON</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default UploadPage;
