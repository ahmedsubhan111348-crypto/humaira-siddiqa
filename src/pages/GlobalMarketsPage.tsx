import React, { useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { TARGET_MARKETS, WorldMarketMap } from '../components/WorldMarketMap';

export const GlobalMarketsPage: React.FC = () => {
  const { navigate, logAnalyticsEvent } = useApp();

  useEffect(() => {
    logAnalyticsEvent('page_view', '/global-markets');
  }, [logAnalyticsEvent]);

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-8 py-12 sm:py-16 space-y-16">
      <div>
        <Breadcrumbs items={[{ label: 'Global Markets' }]} />
        <div className="max-w-3xl space-y-4">
          <p className="text-xs font-mono text-[#292929]/70">International Trade Corridors</p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#171717]">
            Global Target Markets & Container Destinations
          </h1>
          <p className="text-base text-[#292929]/85 leading-relaxed">
            Nation Group – Fast Target Co. prepares full-container Himalayan salt exports from Pakistan for wholesale importers, food packers, industrial buyers, and wellness distributors across North America, Europe, the GCC Middle East, and Asia-Pacific.
          </p>
        </div>
      </div>

      <WorldMarketMap />

      <section className="space-y-6">
        <h2 className="font-display text-2xl font-bold text-[#171717]">
          Target Regional Port & Specification Matrix
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {TARGET_MARKETS.map((m) => (
            <div key={m.id} className="bg-white border border-[#D6CEC2] rounded-xl p-6 space-y-3">
              <div className="flex items-center justify-between text-xs text-[#292929]/70 font-mono">
                <span>{m.region}</span>
                <span>FCL Sea Freight</span>
              </div>
              <h3 className="font-display text-lg font-bold text-[#171717]">{m.name}</h3>
              <p className="text-xs text-[#292929]">
                <strong className="text-[#171717]">Ports:</strong> {m.ports}
              </p>
              <p className="text-xs text-[#292929]/85 leading-relaxed">{m.focusGrades}</p>
            </div>
          ))}
          <div className="bg-[#171717] text-[#F8F6F2] border border-[#292929] rounded-xl p-6 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <p className="text-xs font-mono text-[#D9A0A0]">Worldwide Destinations</p>
              <h3 className="font-display text-lg font-bold">Other International Markets</h3>
              <p className="text-xs text-[#D6CEC2] leading-relaxed">
                Import inquiries for Canada, Australia, Japan, South Korea, East Africa, and Latin America are coordinated on FOB, CIF, or CFR container terms.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/request-quotation')}
              className="px-4 py-2.5 bg-[#D9A0A0] text-[#171717] text-xs font-semibold rounded-md cursor-pointer self-start"
            >
              Inquire for Your Port
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
