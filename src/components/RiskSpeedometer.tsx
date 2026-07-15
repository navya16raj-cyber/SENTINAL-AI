import React from 'react';

interface RiskSpeedometerProps {
  score: number;
  size?: number;
}

export const RiskSpeedometer: React.FC<RiskSpeedometerProps> = ({ score, size = 150 }) => {
  // Convert 0-100 score into a rotation angle in degrees (-90 to +90)
  const angle = (score / 100) * 180 - 90;

  const getRiskLabel = (s: number) => {
    if (s >= 90) return { text: "CRITICAL", color: "text-soc-red font-bold" };
    if (s >= 70) return { text: "HIGH RISK", color: "text-soc-red/80 font-bold" };
    if (s >= 40) return { text: "MEDIUM", color: "text-soc-yellow font-bold" };
    if (s >= 20) return { text: "LOW RISK", color: "text-soc-blue font-bold" };
    return { text: "SAFE", color: "text-soc-green font-bold" };
  };

  const label = getRiskLabel(score);

  return (
    <div className="flex flex-col items-center select-none" style={{ width: size }}>
      
      {/* Speedometer Gauges */}
      <div className="relative overflow-hidden" style={{ width: size, height: size * 0.65 }}>
        
        {/* SVG Arc Gauge */}
        <svg viewBox="0 0 200 120" className="w-full h-full">
          <defs>
            <linearGradient id="gaugeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#22C55E" />    {/* Green */}
              <stop offset="25%" stopColor="#3B82F6" />   {/* Blue */}
              <stop offset="50%" stopColor="#EAB308" />   {/* Yellow */}
              <stop offset="75%" stopColor="#EF4444" />   {/* Red */}
              <stop offset="100%" stopColor="#DC2626" />  {/* Dark Red */}
            </linearGradient>
          </defs>

          {/* Track Arc */}
          <path
            d="M 20,110 A 80,80 0 0,1 180,110"
            fill="none"
            stroke="#1E293B"
            strokeWidth="12"
            strokeLinecap="round"
          />

          {/* Color Arc */}
          <path
            d="M 20,110 A 80,80 0 0,1 180,110"
            fill="none"
            stroke="url(#gaugeGrad)"
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray="251"
            strokeDashoffset="0"
          />

          {/* Anchor Center Pin */}
          <circle cx="100" cy="110" r="8" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
          <circle cx="100" cy="110" r="3" fill="#3B82F6" />

          {/* Needle Pin line */}
          <g transform={`rotate(${angle} 100 110)`} className="transition-transform duration-700 ease-out origin-[100px_110px]">
            <line
              x1="100"
              y1="110"
              x2="100"
              y2="30"
              stroke="#FFFFFF"
              strokeWidth="3.5"
              strokeLinecap="round"
              className="drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]"
            />
            <polygon
              points="96,110 104,110 100,24"
              fill="#FFFFFF"
            />
          </g>

          {/* Level Markers Text labels */}
          <text x="25" y="118" fill="#94A3B8" fontSize="8" textAnchor="middle" fontWeight="bold">0</text>
          <text x="175" y="118" fill="#94A3B8" fontSize="8" textAnchor="middle" fontWeight="bold">100</text>
        </svg>

        {/* Floating absolute text inside dial */}
        <div className="absolute bottom-1.5 inset-x-0 flex flex-col items-center justify-center leading-none">
          <span className="text-xl font-bold font-mono text-white">{score}%</span>
          <span className={`text-[8px] uppercase tracking-widest mt-1.5 font-bold ${label.color}`}>
            {label.text}
          </span>
        </div>

      </div>

    </div>
  );
};
export default RiskSpeedometer;
