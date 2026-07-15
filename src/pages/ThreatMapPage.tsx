import React, { useState } from 'react';
import { IndiaMap } from '../components/IndiaMap';
import { useSecurity } from '../context/SecurityContext';
import { MapPin, Globe, ArrowRight, ShieldAlert } from 'lucide-react';

interface GeoTrack {
  userId: string;
  userName: string;
  threatType: string;
  locations: string[];
  description: string;
  riskScore: number;
}

export const ThreatMapPage: React.FC = () => {
  const { alerts } = useSecurity();
  const [selectedTrackIndex, setSelectedTrackIndex] = useState(0);

  const geoTracks: GeoTrack[] = [
    {
      userId: "U005",
      userName: "Rajesh Sen",
      threatType: "Impossible Travel Anomaly",
      locations: ["Coimbatore", "Delhi", "Singapore"],
      description: "Coimbatore login verified at 09:43. Delhi login authenticated at 09:55. Singapore transaction requested at 10:08. Absolute travel velocity indicates impossible physical traversal (Speed > 1,200 km/h). AI model flags ATO.",
      riskScore: 92
    },
    {
      userId: "U001",
      userName: "Rahul Sharma",
      threatType: "Account Takeover",
      locations: ["Coimbatore", "Delhi"],
      description: "Coimbatore home terminal inactive. Windows Laptop session authenticated from Delhi. ₹2.5 Lakh outbound transfer requested within 5 minutes. Credentials modified.",
      riskScore: 88
    },
    {
      userId: "U002",
      userName: "Priya Nair",
      threatType: "Insider Treasury Threat",
      locations: ["Mumbai", "Singapore"],
      description: "Mumbai local database query at 01:15 AM. Singapore Tor exit node routing session established at 02:00 AM. Privilege abuse suspected.",
      riskScore: 94
    }
  ];

  const track = geoTracks[selectedTrackIndex];
  
  const mapAlerts = alerts
    .filter(a => a.status === 'Active')
    .map(a => ({ location: a.location, severity: a.severity, type: a.type }));

  return (
    <div className="space-y-6 select-none text-left font-sans">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-wide">Geographical Threat Map</h2>
          <p className="text-xs text-soc-muted">Geographical correlation of active authorization logs, VPN jumps, and physical impossible speed violations.</p>
        </div>

        {/* Track selectors */}
        <div className="flex gap-2 bg-soc-sidebar border border-soc-card p-1.5 rounded-2xl">
          {geoTracks.map((gt, idx) => (
            <button
              key={idx}
              onClick={() => setSelectedTrackIndex(idx)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                selectedTrackIndex === idx
                  ? 'bg-soc-blue text-white glow-blue/10'
                  : 'text-soc-muted hover:text-white'
              }`}
            >
              {gt.userName.split(' ')[0]} Track
            </button>
          ))}
        </div>
      </div>

      {/* Main Grid Map left, Details right */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Map Canvas */}
        <div className="lg:col-span-2">
          <IndiaMap activePath={track.locations} alerts={mapAlerts} />
        </div>

        {/* Path audit details */}
        <div className="p-6 bg-soc-card border border-soc-muted/10 rounded-2xl glass-card flex flex-col justify-between">
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-soc-muted uppercase tracking-wider flex items-center gap-2">
              <Globe className="w-4 h-4 text-soc-blue" />
              Routing Diagnostics
            </h3>

            <div className="border-t border-soc-muted/5 pt-3 space-y-3">
              <div className="text-xs">
                <span className="text-soc-muted block">Identity Target</span>
                <span className="text-white font-bold text-sm">{track.userName}</span>
              </div>
              <div className="text-xs">
                <span className="text-soc-muted block">Geographical Path</span>
                <span className="text-white font-mono flex flex-wrap items-center gap-1 mt-1 text-[11px] font-bold">
                  {track.locations.map((loc, lIdx) => (
                    <React.Fragment key={lIdx}>
                      <span className="bg-soc-bg px-2 py-0.5 rounded border border-soc-card flex items-center gap-1">
                        <MapPin className={`w-3.5 h-3.5 ${lIdx === track.locations.length - 1 ? 'text-soc-red' : 'text-soc-blue'}`} />
                        {loc}
                      </span>
                      {lIdx < track.locations.length - 1 && <ArrowRight className="w-3 h-3 text-soc-muted" />}
                    </React.Fragment>
                  ))}
                </span>
              </div>
              <div className="text-xs">
                <span className="text-soc-muted block">Correlation Anomaly</span>
                <span className="text-soc-red font-bold font-mono">{track.threatType}</span>
              </div>
            </div>

            <div className="p-3.5 bg-soc-bg/60 border border-soc-card rounded-xl text-xs text-soc-muted leading-relaxed">
              {track.description}
            </div>
          </div>

          {/* AI confirmation box */}
          <div className="p-4 bg-soc-red/5 border border-soc-red/20 rounded-xl flex items-start gap-3 mt-4">
            <ShieldAlert className="w-5 h-5 text-soc-red shrink-0" />
            <div>
              <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                Impossible Travel Confirmed
                <span className="text-[9px] bg-soc-red text-white px-1.5 py-0.5 rounded font-mono font-bold">AI Flagged</span>
              </h4>
              <p className="text-[11px] text-soc-muted mt-1 leading-normal">
                Correlation engine indicates physical velocity required to travel this route exceeds commercial aviation capability. Session block enforced.
              </p>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
export default ThreatMapPage;
