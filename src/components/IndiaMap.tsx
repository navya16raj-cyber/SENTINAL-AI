import React from 'react';
import { motion } from 'framer-motion';

interface CityNode {
  name: string;
  x: number;
  y: number;
  status: 'Safe' | 'Suspicious' | 'Critical';
  risk: number;
}

const CITIES: Record<string, CityNode> = {
  "Delhi": { name: "Delhi", x: 220, y: 140, status: "Suspicious", risk: 72 },
  "Mumbai": { name: "Mumbai", x: 130, y: 310, status: "Critical", risk: 94 },
  "Bengaluru": { name: "Bengaluru", x: 210, y: 420, status: "Safe", risk: 12 },
  "Coimbatore": { name: "Coimbatore", x: 200, y: 450, status: "Safe", risk: 15 },
  "Chennai": { name: "Chennai", x: 240, y: 430, status: "Safe", risk: 8 },
  "Kolkata": { name: "Kolkata", x: 380, y: 250, status: "Safe", risk: 10 },
  "Singapore": { name: "Singapore", x: 500, y: 460, status: "Critical", risk: 92 }
};

interface IndiaMapProps {
  activePath?: string[]; // e.g. ["Coimbatore", "Delhi", "Singapore"]
  alerts?: Array<{ location: string; severity: string; type: string; status?: string }>;
}

export const IndiaMap: React.FC<IndiaMapProps> = ({ activePath = ["Coimbatore", "Delhi", "Singapore"], alerts = [] }) => {
  
  // Custom status color mapper
  const getMarkerColor = (status: 'Safe' | 'Suspicious' | 'Critical') => {
    if (status === 'Critical') return 'fill-soc-red stroke-soc-red/30';
    if (status === 'Suspicious') return 'fill-soc-yellow stroke-soc-yellow/30';
    return 'fill-soc-green stroke-soc-green/30';
  };

  // Convert active path into lines coordinates
  const pathCoordinates = activePath
    .map(name => CITIES[name])
    .filter(Boolean);

  return (
    <div className="relative w-full h-[450px] bg-soc-bg border border-soc-card rounded-2xl overflow-hidden flex flex-col p-5">
      {/* Map Header details */}
      <div className="flex justify-between items-start mb-4 z-10">
        <div>
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">Geographical Threat Vectors</h3>
          <p className="text-xs text-soc-muted">Active logins, VPN hops & impossible travel routes</p>
        </div>
        
        {/* Real-time indicator */}
        <div className="flex flex-col items-end gap-1.5">
          <span className="text-[10px] bg-soc-red/10 text-soc-red border border-soc-red/20 px-2.5 py-0.5 rounded font-mono font-bold flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-soc-red animate-ping"></span>
            Impossible Travel Alert
          </span>
          <span className="text-[11px] text-soc-text font-mono">
            {activePath.join(' ➔ ')}
          </span>
        </div>
      </div>

      {/* Interactive Map Visualizer */}
      <div className="flex-1 w-full relative flex items-center justify-center">
        <svg viewBox="0 0 560 520" className="w-full h-full max-h-[380px] text-soc-muted">
          {/* Subcontinent stylized background grids */}
          <circle cx="280" cy="260" r="230" fill="none" stroke="rgba(148, 163, 184, 0.03)" strokeWidth="1" strokeDasharray="5,5" />
          <circle cx="280" cy="260" r="160" fill="none" stroke="rgba(148, 163, 184, 0.02)" strokeWidth="1" strokeDasharray="3,3" />

          {/* India Boundary Stylized Path */}
          <path
            d="M 210,50 L 250,55 L 260,80 L 290,110 L 320,130 L 300,160 L 320,180 L 370,180 L 400,210 L 375,230 L 385,260 L 370,270 L 340,250 L 325,270 L 280,310 L 260,350 L 245,430 L 235,465 L 225,480 L 205,445 L 180,410 L 155,360 L 125,320 L 110,290 L 125,265 L 105,245 L 115,225 L 135,215 L 155,160 L 165,120 L 180,95 L 210,50 Z"
            fill="rgba(30, 41, 59, 0.3)"
            stroke="rgba(148, 163, 184, 0.08)"
            strokeWidth="2"
            strokeLinejoin="round"
          />

          {/* Singapore Offset Divider Box */}
          <line x1="430" y1="410" x2="540" y2="410" stroke="rgba(148, 163, 184, 0.15)" strokeWidth="1" strokeDasharray="4,4" />
          <line x1="430" y1="410" x2="430" y2="500" stroke="rgba(148, 163, 184, 0.15)" strokeWidth="1" strokeDasharray="4,4" />
          <text x="440" y="425" className="text-[9px] fill-soc-muted uppercase tracking-wider font-mono font-bold">ASEAN Hub</text>

          {/* Travel Vectors / Connective Arcs */}
          {pathCoordinates.length >= 2 && pathCoordinates.map((city, idx) => {
            if (idx === pathCoordinates.length - 1) return null;
            const nextCity = pathCoordinates[idx + 1];
            
            // Control points for curvature
            const dx = nextCity.x - city.x;
            const dy = nextCity.y - city.y;
            const cx = (city.x + nextCity.x) / 2 - dy * 0.2;
            const cy = (city.y + nextCity.y) / 2 + dx * 0.2;

            const pathD = `M ${city.x},${city.y} Q ${cx},${cy} ${nextCity.x},${nextCity.y}`;

            return (
              <g key={idx}>
                {/* Arc Glow */}
                <path
                  d={pathD}
                  fill="none"
                  stroke={idx === 0 ? "rgba(245, 158, 11, 0.25)" : "rgba(239, 68, 68, 0.25)"}
                  strokeWidth="4"
                  strokeLinecap="round"
                />
                {/* Dashed vector */}
                <motion.path
                  d={pathD}
                  fill="none"
                  stroke={idx === 0 ? "#F59E0B" : "#EF4444"}
                  strokeWidth="2"
                  strokeDasharray="8,5"
                  strokeLinecap="round"
                  initial={{ strokeDashoffset: 100 }}
                  animate={{ strokeDashoffset: 0 }}
                  transition={{ repeat: Infinity, duration: 4, ease: "linear" }}
                />
              </g>
            );
          })}

          {/* City Nodes */}
          {Object.values(CITIES).map((city) => {
            const isTargetAlert = alerts.some(a => a.location === city.name && a.status === 'Active');
            const calculatedStatus = isTargetAlert 
              ? (city.name === 'Singapore' || city.name === 'Mumbai' ? 'Critical' : 'Suspicious') 
              : city.status;
            
            return (
              <g key={city.name} className="cursor-pointer group">
                {/* Outer pulsing ring for anomalies */}
                {(calculatedStatus === 'Critical' || calculatedStatus === 'Suspicious') && (
                  <circle
                    cx={city.x}
                    cy={city.y}
                    r="12"
                    fill="none"
                    stroke={calculatedStatus === 'Critical' ? '#EF4444' : '#F59E0B'}
                    strokeWidth="1.5"
                    className="animate-ping origin-center"
                    style={{ transformOrigin: `${city.x}px ${city.y}px`, animationDuration: '2.5s' }}
                  />
                )}

                {/* Main Node Circle */}
                <circle
                  cx={city.x}
                  cy={city.y}
                  r="6"
                  className={`${getMarkerColor(calculatedStatus)} transition-all duration-200 stroke-2 group-hover:r-8`}
                />

                {/* City Label */}
                <text
                  x={city.x + 10}
                  y={city.y + 4}
                  className="text-[10px] font-bold font-sans fill-soc-text group-hover:fill-soc-blue transition-colors pointer-events-none"
                >
                  {city.name}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Floating details overlay on India map */}
        <div className="absolute bottom-4 left-4 bg-soc-sidebar/90 border border-soc-card px-3.5 py-2.5 rounded-xl text-left max-w-xs text-xs backdrop-blur space-y-1">
          <span className="text-[10px] font-bold text-soc-muted uppercase tracking-wider block">Target Path Timeline</span>
          <div className="space-y-1.5">
            <div className="flex items-center gap-1.5 text-white font-mono text-[11px]">
              <span className="text-soc-green font-bold">1</span> Coimbatore (09:55 - Home Base)
            </div>
            <div className="flex items-center gap-1.5 text-white font-mono text-[11px]">
              <span className="text-soc-yellow font-bold">2</span> Delhi (10:00 - VPN Failure)
            </div>
            <div className="flex items-center gap-1.5 text-white font-mono text-[11px]">
              <span className="text-soc-red font-bold">3</span> Singapore (10:08 - Wire Dispatch)
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
export default IndiaMap;
