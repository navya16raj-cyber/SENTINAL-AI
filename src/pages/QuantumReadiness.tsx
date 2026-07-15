import React from 'react';
import { AlertTriangle, ArrowRight, KeyRound } from 'lucide-react';

interface CryptoAlgorithm {
  name: string;
  type: string;
  status: 'Vulnerable' | 'Secure' | 'Migrated';
  deployment: number;
  quantumVulnerable: boolean;
  upgradePath: string;
}

export const QuantumReadiness: React.FC = () => {
  const algorithms: CryptoAlgorithm[] = [
    { name: "RSA-2048", type: "Asymmetric (Signing/Key Exchange)", status: "Vulnerable", deployment: 84, quantumVulnerable: true, upgradePath: "ML-KEM-1024 (Kyber)" },
    { name: "ECDSA P-256", type: "Asymmetric (User Signature)", status: "Vulnerable", deployment: 62, quantumVulnerable: true, upgradePath: "ML-DSA-87 (Dilithium)" },
    { name: "ECDH X25519", type: "Asymmetric (Key agreement)", status: "Vulnerable", deployment: 45, quantumVulnerable: true, upgradePath: "Kyber-768 hybrid" },
    { name: "AES-256 GCM", type: "Symmetric (Data at Rest/Transit)", status: "Secure", deployment: 98, quantumVulnerable: false, upgradePath: "None (Increase key sizes if needed)" },
    { name: "SHA-256", type: "Hashing (Checksums)", status: "Secure", deployment: 100, quantumVulnerable: false, upgradePath: "None (Secure)" }
  ];

  const migrationProjects = [
    { title: "Core Financial Ledger Database Migration", progress: 35, category: "Database" },
    { title: "Outer API Gateway TLS Cipher Migration", progress: 68, category: "Network" },
    { title: "User Credential & Password Vault Key migration", progress: 12, category: "Vault" },
    { title: "Inter-Bank RTGS Swft Message Encryption Upgrade", progress: 50, category: "Transfers" }
  ];

  const getStatusStyle = (status: 'Vulnerable' | 'Secure' | 'Migrated') => {
    switch (status) {
      case 'Vulnerable': return 'bg-soc-red/10 text-soc-red border border-soc-red/20';
      case 'Migrated': return 'bg-soc-green/10 text-soc-green border border-soc-green/20';
      default: return 'bg-soc-blue/10 text-soc-blue border border-soc-blue/20';
    }
  };

  return (
    <div className="space-y-6 select-none text-left font-sans">
      <div>
        <h2 className="text-2xl font-bold text-white tracking-wide">Post-Quantum Cryptography Readiness</h2>
        <p className="text-xs text-soc-muted">Track the bank's vulnerability index and project migrations from classical asymmetric algorithms (RSA/ECC) to quantum-resistant standards (ML-KEM/ML-DSA).</p>
      </div>

      {/* Hero cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Quantum readiness score card */}
        <div className="p-6 bg-soc-card border border-soc-muted/10 rounded-2xl glass-card flex flex-col justify-between h-44">
          <div>
            <h3 className="text-xs font-bold text-soc-muted uppercase tracking-wider mb-2">Quantum Migration Score</h3>
            <p className="text-[11px] text-soc-muted">Quantifying algorithm transitions across all banking nodes.</p>
          </div>
          <div className="flex items-end justify-between">
            <span className="text-5xl font-mono font-bold tracking-tight text-soc-yellow">42%</span>
            <span className="text-xs font-bold uppercase text-soc-yellow">INCOMPLETE STATE</span>
          </div>
        </div>

        {/* HNDL Warning card */}
        <div className="p-6 bg-soc-red/10 border border-soc-red/25 rounded-2xl flex flex-col justify-between h-44">
          <div>
            <h3 className="text-xs font-bold text-soc-red uppercase tracking-wider mb-1 flex items-center gap-1.5 animate-pulse">
              <AlertTriangle className="w-4 h-4" />
              HNDL EXPOSURE DETECTED
            </h3>
            <p className="text-[11px] text-soc-muted leading-relaxed">
              **Harvest Now Decrypt Later:** State-sponsored actors are actively harvesting transit traffic logs to decrypt them post-CRQC (Cryptanalytically Relevant Quantum Computer) emergence.
            </p>
          </div>
          <div className="text-[10px] text-soc-red font-bold font-mono">VULNERABILITY INDEX: HIGH (84%)</div>
        </div>

        {/* Recommendations Quick Box */}
        <div className="p-6 bg-soc-card border border-soc-muted/10 rounded-2xl glass-card flex flex-col justify-between h-44">
          <div>
            <h3 className="text-xs font-bold text-soc-muted uppercase tracking-wider mb-2">Strategic SOC Directive</h3>
            <p className="text-[11px] text-soc-muted">Transition all TLS endpoints to X25519Kyber768 hybrid cipher suites immediately.</p>
          </div>
          <div className="text-[10px] text-soc-blue font-bold font-mono flex items-center gap-1">
            <KeyRound className="w-3.5 h-3.5 text-soc-blue" />
            NIST SP 800-203 COMPLIANCE PENDING
          </div>
        </div>

      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Algorithms Matrix */}
        <div className="p-6 bg-soc-card border border-soc-muted/10 rounded-2xl glass-card flex flex-col">
          <h3 className="text-xs font-bold text-soc-muted uppercase tracking-wider mb-4">Cryptographic Infrastructure Audit</h3>
          <div className="overflow-x-auto flex-1">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="border-b border-soc-muted/5 text-soc-muted font-bold">
                  <th className="pb-2">Algorithm</th>
                  <th className="pb-2">Type</th>
                  <th className="pb-2">Exposure</th>
                  <th className="pb-2">Deployment</th>
                  <th className="pb-2 text-right">Upgrade Path</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-soc-muted/5 font-mono">
                {algorithms.map((algo, idx) => (
                  <tr key={idx} className="hover:bg-soc-sidebar/40">
                    <td className="py-2.5 font-bold text-white">{algo.name}</td>
                    <td className="py-2.5 text-soc-muted text-[10px]">{algo.type}</td>
                    <td className="py-2.5">
                      <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase ${getStatusStyle(algo.status)}`}>
                        {algo.status}
                      </span>
                    </td>
                    <td className="py-2.5 text-white font-bold">{algo.deployment}%</td>
                    <td className="py-2.5 text-right text-soc-blue hover:underline cursor-pointer flex items-center justify-end gap-1 text-[11px] font-bold">
                      {algo.upgradePath}
                      {algo.quantumVulnerable && <ArrowRight className="w-3 h-3 text-soc-blue" />}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Project Migrations */}
        <div className="p-6 bg-soc-card border border-soc-muted/10 rounded-2xl glass-card space-y-5">
          <h3 className="text-xs font-bold text-soc-muted uppercase tracking-wider mb-4">Quantum Migration Project Milestones</h3>
          
          <div className="space-y-4">
            {migrationProjects.map((proj, idx) => (
              <div key={idx} className="space-y-1.5 text-left">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-white font-bold">{proj.title}</span>
                  <span className="text-soc-blue font-bold font-mono">{proj.progress}%</span>
                </div>
                <div className="h-2.5 bg-soc-bg border border-soc-card rounded-full overflow-hidden flex">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      proj.progress > 60 ? 'bg-soc-green' :
                      proj.progress > 30 ? 'bg-soc-yellow' : 'bg-soc-blue'
                    }`}
                    style={{ width: `${proj.progress}%` }}
                  ></div>
                </div>
                <span className="text-[9px] text-soc-muted uppercase tracking-wider font-mono">project domain: {proj.category}</span>
              </div>
            ))}
          </div>

        </div>

      </div>

    </div>
  );
};
export default QuantumReadiness;
