import { useState } from 'react';

interface CorridorHub {
  id: string;
  name: string;
  region: string;
  x: number;
  y: number;
  role: string;
  transit: string;
}

const HUBS: CorridorHub[] = [
  {
    id: 'usa',
    name: 'United States',
    region: 'North America HQ & Federal Contracting',
    x: 195,
    y: 138,
    role: 'Advisory, US Compliance, Retail & Distribution',
    transit: '18–26 days ocean · 3–5 days air',
  },
  {
    id: 'africa',
    name: 'West & East Africa',
    region: 'Lagos · Accra · Nairobi · Dakar',
    x: 472,
    y: 215,
    role: 'Agro-Processing, Heavy Machinery & Infrastructure',
    transit: '28–38 days ocean · 5–7 days air',
  },
  {
    id: 'china',
    name: 'China Manufacturing',
    region: 'Guangzhou · Shenzhen · Yiwu · Ningbo',
    x: 722,
    y: 148,
    role: 'OEM Sourcing, Factory Audits & Bilingual QC',
    transit: 'Direct Factory Origin',
  },
  {
    id: 'europe',
    name: 'European Gateways',
    region: 'Rotterdam · Hamburg',
    x: 458,
    y: 110,
    role: 'Transshipment & Commercial Cargo Relay',
    transit: '24–30 days ocean from Ningbo',
  },
];

export function TradeRoutesMap() {
  const [selectedHub, setSelectedHub] = useState<CorridorHub>(HUBS[2]);

  return (
    <div className="bg-[#0B192C]/90 border border-white/15 rounded-xl p-5 text-white">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <p className="text-xs font-medium text-[#C89B3C]">Active International Trade Corridors</p>
          <h3 className="font-display text-base font-semibold text-white">
            USA · Africa · China · Global Freight Network
          </h3>
        </div>
        <div className="flex items-center gap-1.5">
          {HUBS.map((hub) => (
            <button
              key={hub.id}
              type="button"
              onClick={() => setSelectedHub(hub)}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                selectedHub.id === hub.id
                  ? 'bg-[#EA580C] text-white'
                  : 'bg-white/10 text-slate-200 hover:bg-white/20'
              }`}
            >
              {hub.name.split(' ')[0]}
            </button>
          ))}
        </div>
      </div>

      <div className="relative w-full overflow-hidden rounded-lg bg-[#071224] border border-white/10">
        <svg
          viewBox="0 0 900 340"
          className="w-full h-auto block"
          role="img"
          aria-label="Animated international trade route map connecting USA, Africa, Europe, and China"
        >
          {/* Subtle coordinate grid */}
          <g stroke="rgba(255,255,255,0.06)" strokeWidth="1">
            <line x1="0" y1="85" x2="900" y2="85" />
            <line x1="0" y1="170" x2="900" y2="170" />
            <line x1="0" y1="255" x2="900" y2="255" />
            <line x1="180" y1="0" x2="180" y2="340" />
            <line x1="360" y1="0" x2="360" y2="340" />
            <line x1="540" y1="0" x2="540" y2="340" />
            <line x1="720" y1="0" x2="720" y2="340" />
          </g>

          {/* Stylized continental silhouettes */}
          <g fill="#162E4D" stroke="#284B78" strokeWidth="1">
            {/* North America */}
            <path d="M85,78 L235,68 L272,112 L244,162 L185,182 L146,166 L108,125 Z" />
            {/* South America */}
            <path d="M210,192 L268,198 L290,248 L255,308 L220,285 L205,228 Z" />
            {/* Europe */}
            <path d="M408,74 L498,64 L525,105 L485,130 L422,126 Z" />
            {/* Africa */}
            <path d="M416,144 L515,142 L554,194 L526,275 L474,296 L444,242 L412,190 Z" />
            {/* Asia / China */}
            <path d="M532,74 L768,62 L810,126 L776,178 L698,196 L622,182 L552,146 Z" />
            {/* Oceania */}
            <path d="M726,232 L808,228 L826,278 L758,288 Z" />
          </g>

          {/* Trade Routes (Curved Gold + Animated Orange Flow) */}
          <g fill="none">
            {/* China to USA Trans-Pacific / Panama corridor */}
            <path
              d="M722,148 Q460,34 195,138"
              stroke="rgba(200,155,60,0.35)"
              strokeWidth="2"
            />
            <path
              d="M722,148 Q460,34 195,138"
              stroke="#EA580C"
              strokeWidth="2.2"
              className="trade-route-dash"
            />

            {/* China to Africa Maritime Corridor */}
            <path
              d="M722,148 Q610,252 472,215"
              stroke="rgba(200,155,60,0.35)"
              strokeWidth="2"
            />
            <path
              d="M722,148 Q610,252 472,215"
              stroke="#C89B3C"
              strokeWidth="2.2"
              className="trade-route-dash"
            />

            {/* USA to Africa Trans-Atlantic Corridor */}
            <path
              d="M195,138 Q335,148 472,215"
              stroke="rgba(200,155,60,0.3)"
              strokeWidth="1.8"
            />
            <path
              d="M195,138 Q335,148 472,215"
              stroke="#F97316"
              strokeWidth="2"
              className="trade-route-dash"
            />

            {/* China to Europe Corridor */}
            <path
              d="M722,148 Q590,82 458,110"
              stroke="rgba(255,255,255,0.28)"
              strokeWidth="1.5"
              className="trade-route-dash"
            />
          </g>

          {/* Interactive Hub Markers */}
          {HUBS.map((hub) => {
            const active = selectedHub.id === hub.id;
            return (
              <g
                key={hub.id}
                onClick={() => setSelectedHub(hub)}
                className="cursor-pointer"
              >
                <circle
                  cx={hub.x}
                  cy={hub.y}
                  r={active ? 14 : 9}
                  fill={active ? 'rgba(234,88,12,0.28)' : 'rgba(200,155,60,0.2)'}
                />
                <circle
                  cx={hub.x}
                  cy={hub.y}
                  r={active ? 6 : 4.5}
                  fill={active ? '#EA580C' : '#C89B3C'}
                  stroke="#FFFFFF"
                  strokeWidth="1.5"
                />
                <text
                  x={hub.x}
                  y={hub.y + 22}
                  textAnchor="middle"
                  fill="#F8FAFC"
                  fontSize="11"
                  fontWeight="600"
                >
                  {hub.name}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="mt-3.5 pt-3.5 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
        <div>
          <span className="font-semibold text-white">{selectedHub.name}</span>
          <span className="text-slate-400 mx-2">·</span>
          <span className="text-[#C89B3C]">{selectedHub.region}</span>
          <p className="text-slate-300 mt-0.5">{selectedHub.role}</p>
        </div>
        <span className="font-mono text-slate-300 tabular-nums whitespace-nowrap">
          {selectedHub.transit}
        </span>
      </div>
    </div>
  );
}
