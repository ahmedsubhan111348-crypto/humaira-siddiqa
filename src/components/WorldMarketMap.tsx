import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

export interface MarketNode {
  id: string;
  name: string;
  region: string;
  x: number;
  y: number;
  ports: string;
  focusGrades: string;
}

export const TARGET_MARKETS: MarketNode[] = [
  {
    id: 'usa',
    name: 'United States',
    region: 'North America',
    x: 205,
    y: 168,
    ports: 'Los Angeles · Houston · New York / NJ',
    focusGrades: 'Edible Pink Salt, Coarse Grinder Salt, Bath & Spa Salt, Salt Lamps',
  },
  {
    id: 'uk',
    name: 'United Kingdom',
    region: 'Europe',
    x: 458,
    y: 122,
    ports: 'Felixstowe · Southampton · London Gateway',
    focusGrades: 'Food-Grade Fine & Coarse, Livestock Licks, Private Label Retail',
  },
  {
    id: 'germany',
    name: 'Germany',
    region: 'Europe',
    x: 498,
    y: 126,
    ports: 'Hamburg · Bremerhaven',
    focusGrades: 'Industrial Rock Salt, Halotherapy Tiles & Bricks, Gourmet Granules',
  },
  {
    id: 'france',
    name: 'France',
    region: 'Europe',
    x: 472,
    y: 142,
    ports: 'Le Havre · Marseille-Fos',
    focusGrades: 'Culinary Pink Salt, Cosmetic Bath Granules, Gourmet Crystals',
  },
  {
    id: 'uae',
    name: 'United Arab Emirates',
    region: 'Middle East (GCC)',
    x: 616,
    y: 215,
    ports: 'Jebel Ali (Dubai) · Khalifa Port (Abu Dhabi)',
    focusGrades: 'Bulk 25kg/50kg Edible Salt, Hospitality Spa Salt, Re-Export Hub',
  },
  {
    id: 'saudi',
    name: 'Saudi Arabia',
    region: 'Middle East (GCC)',
    x: 590,
    y: 218,
    ports: 'Jeddah Islamic Port · Dammam',
    focusGrades: 'Edible Fine & Coarse, Industrial Salt, Livestock Mineral Blocks',
  },
  {
    id: 'qatar',
    name: 'Qatar',
    region: 'Middle East (GCC)',
    x: 604,
    y: 208,
    ports: 'Hamad Port',
    focusGrades: 'Foodservice Culinary Salt, Architectural Salt Bricks & Spa Supply',
  },
  {
    id: 'oman',
    name: 'Oman',
    region: 'Middle East (GCC)',
    x: 628,
    y: 228,
    ports: 'Sohar · Salalah',
    focusGrades: 'Bulk Rock Salt, Livestock Mineral Licks, Industrial Grades',
  },
  {
    id: 'china',
    name: 'China',
    region: 'East Asia',
    x: 765,
    y: 175,
    ports: 'Shanghai · Qingdao · Ningbo · Tianjin',
    focusGrades: 'Bulk Rock Salt Lumps, Bath & Spa Salt, Decorative Salt Lamps',
  },
  {
    id: 'malaysia',
    name: 'Malaysia',
    region: 'Southeast Asia',
    x: 762,
    y: 274,
    ports: 'Port Klang · Tanjung Pelepas',
    focusGrades: 'Halal-Conscious Edible Pink Salt, Food Manufacturing Bulk Bags',
  },
];

const ORIGIN_PAKISTAN = { x: 668, y: 194 };

export const WorldMarketMap: React.FC = () => {
  const { navigate } = useApp();
  const [selected, setSelected] = useState<MarketNode>(TARGET_MARKETS[4]); // UAE default

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
      {/* Interactive SVG Map */}
      <div className="lg:col-span-8 bg-[#171717] border border-[#292929] rounded-xl p-5 sm:p-8 flex flex-col justify-between">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <div>
            <p className="text-xs font-mono text-[#D9A0A0]">Export Corridor Visualization</p>
            <h3 className="font-display text-lg font-semibold text-[#F8F6F2]">
              Pakistan Origin to International Target Markets
            </h3>
          </div>
          <div className="flex items-center gap-4 text-xs text-[#D6CEC2]">
            <span>Origin: Salt Range, Pakistan</span>
            <span aria-hidden="true">·</span>
            <span>Container Freight FCL</span>
          </div>
        </div>

        <div className="relative w-full aspect-[2/1] overflow-hidden rounded-lg bg-[#1F1F1F] border border-[#292929]">
          <svg
            viewBox="0 0 1000 500"
            className="w-full h-full"
            role="img"
            aria-label="World map highlighting Pakistan origin and international target export markets"
          >
            {/* Subtle coordinate graticule */}
            {[100, 200, 300, 400].map((y) => (
              <line key={y} x1="0" y1={y} x2="1000" y2={y} stroke="#2A2A2A" strokeWidth="1" />
            ))}
            {[200, 400, 600, 800].map((x) => (
              <line key={x} x1={x} y1="0" x2={x} y2="500" stroke="#2A2A2A" strokeWidth="1" />
            ))}

            {/* Stylized Continents Silhouette */}
            <g fill="#2D2B29" stroke="#3C3936" strokeWidth="1">
              {/* North America */}
              <path d="M95,90 L265,75 L300,125 L260,185 L220,235 L180,220 L145,195 L110,145 Z" />
              {/* South America */}
              <path d="M235,255 L315,275 L345,340 L295,435 L255,415 L235,330 Z" />
              {/* Europe */}
              <path d="M435,85 L545,75 L575,120 L535,160 L445,155 Z" />
              {/* Africa */}
              <path d="M445,175 L545,175 L585,245 L550,375 L485,375 L455,275 L430,225 Z" />
              {/* Middle East & Asia */}
              <path d="M555,155 L640,165 L695,120 L835,110 L860,195 L790,260 L740,295 L690,250 L625,245 L575,215 Z" />
              {/* Maritime SE Asia & Oceania */}
              <path d="M745,275 L795,285 L815,315 L750,310 Z" />
              <path d="M780,340 L875,345 L885,415 L795,420 Z" />
            </g>

            {/* Sea-Freight Corridor Arcs from Pakistan */}
            {TARGET_MARKETS.map((node) => {
              const cx = (ORIGIN_PAKISTAN.x + node.x) / 2;
              const cy = Math.min(ORIGIN_PAKISTAN.y, node.y) - 45;
              const isSelected = selected.id === node.id;
              return (
                <path
                  key={`arc-${node.id}`}
                  d={`M ${ORIGIN_PAKISTAN.x} ${ORIGIN_PAKISTAN.y} Q ${cx} ${cy} ${node.x} ${node.y}`}
                  fill="none"
                  stroke={isSelected ? '#D9A0A0' : '#5E5350'}
                  strokeWidth={isSelected ? 2.2 : 1.1}
                  strokeDasharray={isSelected ? 'none' : '4 4'}
                  opacity={isSelected ? 0.95 : 0.45}
                />
              );
            })}

            {/* Origin Marker: Pakistan */}
            <g transform={`translate(${ORIGIN_PAKISTAN.x}, ${ORIGIN_PAKISTAN.y})`}>
              <circle r="11" fill="#D9A0A0" fillOpacity="0.22" />
              <circle r="5.5" fill="#D9A0A0" stroke="#171717" strokeWidth="1.5" />
              <text
                x="10"
                y="-8"
                fill="#F8F6F2"
                fontSize="11"
                fontWeight="600"
                fontFamily="Manrope, sans-serif"
              >
                Pakistan (Origin)
              </text>
            </g>

            {/* Target Market Interactive Pins */}
            {TARGET_MARKETS.map((node) => {
              const isSelected = selected.id === node.id;
              return (
                <g
                  key={node.id}
                  transform={`translate(${node.x}, ${node.y})`}
                  onClick={() => setSelected(node)}
                  className="cursor-pointer"
                  role="button"
                  tabIndex={0}
                  aria-label={`Inspect ${node.name} target market`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelected(node);
                    }
                  }}
                >
                  <circle
                    r={isSelected ? 12 : 9}
                    fill={isSelected ? '#D9A0A0' : '#F8F6F2'}
                    fillOpacity={isSelected ? 0.28 : 0.12}
                  />
                  <circle
                    r={isSelected ? 5.5 : 4}
                    fill={isSelected ? '#D9A0A0' : '#F8F6F2'}
                    stroke="#171717"
                    strokeWidth="1.5"
                  />
                </g>
              );
            })}
          </svg>
        </div>

        {/* Market Quick Selector Bar */}
        <div className="mt-4 flex flex-wrap gap-1.5">
          {TARGET_MARKETS.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setSelected(m)}
              className={`px-3 py-1.5 text-xs rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                selected.id === m.id
                  ? 'bg-[#D9A0A0] text-[#171717] font-semibold'
                  : 'bg-[#292929] text-[#D6CEC2] hover:bg-[#363636]'
              }`}
            >
              {m.name}
            </button>
          ))}
        </div>
      </div>

      {/* Selected Target Market Specification Panel */}
      <div className="lg:col-span-4 bg-white border border-[#D6CEC2] rounded-xl p-6 sm:p-8 flex flex-col justify-between">
        <div className="space-y-5">
          <div>
            <p className="text-xs font-mono text-[#292929]/70 mb-1">
              Target Market · {selected.region}
            </p>
            <h3 className="font-display text-2xl font-bold text-[#171717]">{selected.name}</h3>
          </div>

          <div className="h-px bg-[#D6CEC2]" />

          <div className="space-y-4 text-sm">
            <div>
              <p className="text-xs font-semibold text-[#292929]/70 mb-1">Major Entry Ports Supported</p>
              <p className="text-[#171717] font-medium">{selected.ports}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-[#292929]/70 mb-1">Primary Import Categories</p>
              <p className="text-[#292929] leading-relaxed">{selected.focusGrades}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-[#292929]/70 mb-1">Container Terms</p>
              <p className="text-[#292929]">
                20FT & 40FT FCL · FOB Karachi / Port Qasim, CIF or CFR quoted per port
              </p>
            </div>
          </div>

          <p className="text-xs text-[#292929]/75 leading-relaxed pt-2 border-t border-[#D6CEC2]/60">
            Note: Highlighted regions represent international markets served for B2B export inquiries. Shipping schedules and port quotations are confirmed per order.
          </p>
        </div>

        <div className="pt-6 mt-6 border-t border-[#D6CEC2] flex flex-col gap-2.5">
          <button
            type="button"
            onClick={() => navigate('/request-quotation')}
            className="w-full py-3 px-4 bg-[#171717] text-[#F8F6F2] text-sm font-semibold rounded-md hover:bg-[#292929] transition-colors cursor-pointer"
          >
            Request Port Quotation for {selected.name}
          </button>
          <button
            type="button"
            onClick={() => navigate('/book-appointment')}
            className="w-full py-2.5 px-4 border border-[#D6CEC2] text-[#171717] text-sm font-medium rounded-md hover:bg-[#EFECE6] transition-colors cursor-pointer"
          >
            Schedule Market Consultation
          </button>
        </div>
      </div>
    </div>
  );
};
