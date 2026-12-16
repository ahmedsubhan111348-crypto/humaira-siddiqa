import React, { useEffect } from 'react';
import { ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { ResilientImage } from '../components/ResilientImage';
import { IMAGES } from '../data/catalog';

const GALLERY_ITEMS = [
  {
    image: IMAGES.heroMine,
    title: 'Himalayan Salt Mines',
    caption: 'Natural halite mineral strata in Pakistan’s Salt Range region.',
  },
  {
    image: IMAGES.edibleFine,
    title: 'Salt Processing & Sieving',
    caption: 'Controlled milling and mesh separation for edible and fine grades.',
  },
  {
    image: IMAGES.pinkCrystals,
    title: 'Quality Inspection & Sorting',
    caption: 'Visual color grading and crystalline clarity verification.',
  },
  {
    image: IMAGES.industrialBlocks,
    title: 'Packaging & Palletization',
    caption: 'Sawn mineral blocks, drilled livestock licks, and export pallet preparation.',
  },
  {
    image: IMAGES.exportPort,
    title: 'Shipping Containers & Port Dispatch',
    caption: '20FT and 40FT container coordination for international maritime transit.',
  },
  {
    image: IMAGES.decorativeLamp,
    title: 'Crafted Export Operations',
    caption: 'Carved salt lamps, candle holders, and architectural salt tiles.',
  },
];

const OPERATIONAL_TIMELINE = [
  {
    phase: '01. Origin Sourcing',
    title: 'Direct Salt Range Mineral Selection',
    detail:
      'Sourcing raw halite seams across food-grade, industrial, livestock, and architectural crystal tiers from trusted mining channels in Pakistan.',
  },
  {
    phase: '02. Processing & Grading',
    title: 'Precision Crushing, Sieving & Color Sorting',
    detail:
      'Coordinating washing, drying, magnetic inspection, and mesh calibration according to each importer’s technical specifications.',
  },
  {
    phase: '03. Export Packaging',
    title: 'Moisture-Barrier & Private Label Execution',
    detail:
      'Preparing 25kg/50kg PP woven bags with PE liners, 1,000kg–1,250kg FIBC jumbo bags, and retail private-label packs.',
  },
  {
    phase: '04. Global Partnerships',
    title: 'Full-Container Export & Documentation',
    detail:
      'Managing pre-shipment lot inspections, Certificate of Origin, Commercial Invoices, and container dispatch to international seaports.',
  },
];

export const AboutPage: React.FC = () => {
  const { settings, navigate, logAnalyticsEvent } = useApp();

  useEffect(() => {
    logAnalyticsEvent('page_view', '/about');
  }, [logAnalyticsEvent]);

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-8 py-12 sm:py-16 space-y-20">
      <div>
        <Breadcrumbs items={[{ label: 'About Us' }]} />

        <div className="max-w-4xl space-y-5">
          <p className="text-xs font-mono text-[#292929]/70">Company Profile · Nation Group – Fast Target Co.</p>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#171717] [text-wrap:balance]">
            {settings.aboutTitle}
          </h1>
          <p className="text-base sm:text-lg text-[#292929] leading-relaxed max-w-3xl">
            {settings.aboutIntro}
          </p>
        </div>
      </div>

      {/* Mission, Vision, Quality & Sourcing Pillars */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-[#D6CEC2] rounded-xl p-8 space-y-3">
          <p className="text-xs font-mono text-[#292929]/70">01. Our Mission</p>
          <h2 className="font-display text-2xl font-bold text-[#171717]">Responsible Global Supply</h2>
          <p className="text-sm text-[#292929] leading-relaxed">
            {settings.mission}
          </p>
        </div>

        <div className="bg-white border border-[#D6CEC2] rounded-xl p-8 space-y-3">
          <p className="text-xs font-mono text-[#292929]/70">02. Our Vision</p>
          <h2 className="font-display text-2xl font-bold text-[#171717]">Long-Term Trade Partnerships</h2>
          <p className="text-sm text-[#292929] leading-relaxed">
            {settings.vision}
          </p>
        </div>

        <div className="bg-[#171717] text-[#F8F6F2] border border-[#292929] rounded-xl p-8 space-y-3">
          <p className="text-xs font-mono text-[#D9A0A0]">03. Quality Commitment</p>
          <h2 className="font-display text-2xl font-bold">Halal-Conscious & Specification-Driven</h2>
          <p className="text-sm text-[#D6CEC2] leading-relaxed">
            {settings.qualityStatement}
          </p>
        </div>

        <div className="bg-[#EFECE6] border border-[#D6CEC2] rounded-xl p-8 space-y-3">
          <p className="text-xs font-mono text-[#292929]/70">04. Sourcing & Export Capabilities</p>
          <h2 className="font-display text-2xl font-bold text-[#171717]">Container-Scale Coordination</h2>
          <p className="text-sm text-[#292929] leading-relaxed">
            From Khewra/Salt Range raw crystal selection to Karachi / Port Qasim container loading, we coordinate 20FT and 40FT FCL shipments with transparent specifications and international buyer support.
          </p>
        </div>
      </section>

      {/* Operational Timeline */}
      <section className="space-y-8">
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-mono text-[#292929]/70">Operational Framework</p>
          <h2 className="font-display text-3xl font-bold text-[#171717]">
            From Pakistan's Salt Range to International Ports
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {OPERATIONAL_TIMELINE.map((item) => (
            <div key={item.phase} className="bg-white border border-[#D6CEC2] rounded-xl p-6 space-y-3">
              <p className="font-mono text-xs font-semibold text-[#D9A0A0]">{item.phase}</p>
              <h3 className="font-display text-lg font-bold text-[#171717]">{item.title}</h3>
              <p className="text-sm text-[#292929]/85 leading-relaxed">{item.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Authentic Operations Gallery */}
      <section className="space-y-8">
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-mono text-[#292929]/70">Operations Gallery</p>
          <h2 className="font-display text-3xl font-bold text-[#171717]">
            Mines, Grading, Packaging & Container Logistics
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {GALLERY_ITEMS.map((item) => (
            <figure key={item.title} className="bg-white border border-[#D6CEC2] rounded-xl overflow-hidden">
              <div className="aspect-[4/3] bg-[#EFECE6]">
                <ResilientImage src={item.image} alt={item.title} className="w-full h-full object-cover" />
              </div>
              <figcaption className="p-5 space-y-1">
                <h3 className="font-display text-base font-bold text-[#171717]">{item.title}</h3>
                <p className="text-xs text-[#292929]/85 leading-relaxed">{item.caption}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* Partnership CTA */}
      <section className="bg-[#171717] text-[#F8F6F2] rounded-xl p-8 sm:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <h2 className="font-display text-2xl sm:text-3xl font-bold">
            Explore an International Supply Partnership
          </h2>
          <p className="text-sm text-[#D6CEC2]">
            Connect with our export desk to discuss container quantities, private-label packaging, or sample specifications.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 shrink-0">
          <button
            type="button"
            onClick={() => navigate('/request-quotation')}
            className="px-5 py-3 bg-[#D9A0A0] text-[#171717] text-sm font-semibold rounded-md inline-flex items-center gap-2 cursor-pointer"
          >
            <span>Request Quotation</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => navigate('/book-appointment')}
            className="px-5 py-3 border border-[#D6CEC2]/30 text-[#F8F6F2] text-sm font-semibold rounded-md cursor-pointer"
          >
            Book Appointment
          </button>
        </div>
      </section>
    </div>
  );
};
