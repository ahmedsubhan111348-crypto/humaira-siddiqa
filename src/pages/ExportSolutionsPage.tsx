import React, { useEffect, useState } from 'react';
import { ArrowRight, Box, CheckCircle2, FileText, Globe2, PackageCheck, Ship } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { ResilientImage } from '../components/ResilientImage';
import { IMAGES } from '../data/catalog';

const EXPORT_STEPS = [
  {
    num: '01',
    title: 'Product Selection',
    detail: 'Choose Himalayan salt categories, grain mesh sizes, color grades, and block or lamp formats.',
  },
  {
    num: '02',
    title: 'Inquiry Submission',
    detail: 'Submit your destination port, packaging preference, and container volume via our RFQ desk.',
  },
  {
    num: '03',
    title: 'Specification Confirmation',
    detail: 'Align on granulation tolerances, moisture-liner packaging, and private-label artwork if required.',
  },
  {
    num: '04',
    title: 'Quotation & Negotiation',
    detail: 'Receive formal FOB, CIF, or CFR pricing tailored to container configuration and port routing.',
  },
  {
    num: '05',
    title: 'Order Confirmation',
    detail: 'Finalize proforma invoice, commercial terms, and production allocation schedule.',
  },
  {
    num: '06',
    title: 'Packaging & Quality Inspection',
    detail: 'Visual sorting, sieve checking, bagging, palletization, and pre-stuffing lot inspection.',
  },
  {
    num: '07',
    title: 'Export Documentation',
    detail: 'Prepare Commercial Invoice, Packing List, Certificate of Origin, and applicable lab reports.',
  },
  {
    num: '08',
    title: 'Shipment Coordination',
    detail: 'Container stuffing, port customs clearance in Pakistan, and Bill of Lading issuance.',
  },
];

export const ExportSolutionsPage: React.FC = () => {
  const { navigate, logAnalyticsEvent } = useApp();
  const [selectedContainer, setSelectedContainer] = useState<'20FT Container' | '40FT Container' | 'Custom Container Inquiry'>('20FT Container');
  const [customVolumeNote, setCustomVolumeNote] = useState('');

  useEffect(() => {
    logAnalyticsEvent('page_view', '/export-solutions');
  }, [logAnalyticsEvent]);

  const containerSpecs = {
    '20FT Container': {
      title: '20FT Full Container Load (FCL)',
      summary: 'Standard entry container for bulk sacks, jumbo bags, or palletized cartons.',
      details: [
        'Typical Payload Range: 20 – 26 Metric Tons (depending on packaging & port weight limits)',
        'Supports 25kg / 50kg PP woven bags, 1,000kg–1,250kg FIBC jumbo bags, or retail cartons',
        'Ideal for single-grade or multi-SKU consolidated initial import orders',
      ],
    },
    '40FT Container': {
      title: '40FT Full Container Load (FCL)',
      summary: 'High-volume international container option for distributors and industrial importers.',
      details: [
        'Typical Payload Range: 26 – 28 Metric Tons (subject to maritime road weight limits)',
        'Optimized for high-volume boxed retail items, salt lamps, tiles, and lightweight pallets',
        'Supports multi-category container consolidation across edible, decorative, and spa lines',
      ],
    },
    'Custom Container Inquiry': {
      title: 'Custom Multi-Container / Mixed Specification',
      summary: 'Tailored loading plans for ongoing supply contracts or specialized project volumes.',
      details: [
        'Multi-container monthly or quarterly supply coordination',
        'Custom pallet dimensions (Euro / GMA), slip-sheets, or bulk loose loading',
        'Dedicated OEM private-label carton printing and barcode integration',
      ],
    },
  };

  const activeSpec = containerSpecs[selectedContainer];

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-8 py-12 sm:py-16 space-y-20">
      <div>
        <Breadcrumbs items={[{ label: 'Export Solutions' }]} />

        {/* Hero Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch bg-[#171717] text-[#F8F6F2] rounded-xl overflow-hidden border border-[#292929]">
          <div className="lg:col-span-7 p-8 sm:p-12 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <p className="text-xs font-mono text-[#D9A0A0]">International B2B Logistics</p>
              <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight leading-tight">
                GLOBAL SALT EXPORT SOLUTIONS
              </h1>
              <p className="text-base text-[#D6CEC2] leading-relaxed max-w-2xl">
                Nation Group – Fast Target Co. supplies bulk and packaged Pakistani Himalayan salt on a container-based export model, managing grading, packaging, documentation, and seaport dispatch coordination.
              </p>
            </div>

            <div className="bg-[#292929] border border-[#3B3B3B] rounded-lg p-5 space-y-1">
              <p className="font-mono text-xs text-[#D9A0A0] font-semibold">
                MINIMUM ORDER QUANTITY: 1 FULL SHIPPING CONTAINER
              </p>
              <p className="text-xs text-[#D6CEC2]">
                Quotations, shipping routes, and transit schedules are confirmed per order based on destination port and product specification.
              </p>
            </div>
          </div>

          <div className="lg:col-span-5 min-h-[260px] lg:h-full">
            <ResilientImage
              src={IMAGES.exportPort}
              alt="Container shipping port terminal for international salt exports"
              className="w-full h-full object-cover"
              priority
            />
          </div>
        </div>
      </div>

      {/* Capabilities Grid */}
      <section className="space-y-8">
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-mono text-[#292929]/70">Core Capabilities</p>
          <h2 className="font-display text-3xl font-bold text-[#171717]">
            Structured Wholesale Export Operations
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            {
              icon: Box,
              title: 'Bulk Salt Supply',
              desc: '25kg, 50kg PP woven sacks with moisture-barrier PE liners, and 1,000kg–1,250kg FIBC jumbo bags.',
            },
            {
              icon: Ship,
              title: 'Container-Based Exports',
              desc: 'Full Container Load (FCL) 20FT and 40FT coordination from Karachi Port and Port Qasim.',
            },
            {
              icon: PackageCheck,
              title: 'Custom Packaging & Private Label',
              desc: 'Retail stand-up pouches, glass/PET grinders, printed cartons, and OEM buyer branding.',
            },
            {
              icon: FileText,
              title: 'Export Documentation Support',
              desc: 'Commercial Invoice, Packing List, Bill of Lading, Certificate of Origin, and batch COA.',
            },
            {
              icon: Globe2,
              title: 'International Shipping Coordination',
              desc: 'FOB, CIF, and CFR trade terms quoted transparently to your designated destination port.',
            },
            {
              icon: CheckCircle2,
              title: 'Wholesale Supply Continuity',
              desc: 'Dedicated grading consistency across repeat container orders for importers and food manufacturers.',
            },
          ].map((item) => (
            <div key={item.title} className="bg-white border border-[#D6CEC2] rounded-xl p-6 space-y-3">
              <item.icon className="w-5 h-5 text-[#171717]" />
              <h3 className="font-display text-lg font-bold text-[#171717]">{item.title}</h3>
              <p className="text-sm text-[#292929]/85 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Interactive Container Configurator */}
      <section className="bg-white border border-[#D6CEC2] rounded-xl p-6 sm:p-10 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2">
            <p className="text-xs font-mono text-[#292929]/70">Container Selection</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#171717]">
              Select Your Export Container Configuration
            </h2>
          </div>

          <div className="flex flex-wrap gap-1.5 bg-[#EFECE6] p-1 rounded-lg border border-[#D6CEC2]">
            {(['20FT Container', '40FT Container', 'Custom Container Inquiry'] as const).map((ct) => (
              <button
                key={ct}
                type="button"
                onClick={() => setSelectedContainer(ct)}
                className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  selectedContainer === ct
                    ? 'bg-[#171717] text-[#F8F6F2]'
                    : 'text-[#292929] hover:text-[#171717]'
                }`}
              >
                {ct}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start pt-4 border-t border-[#D6CEC2]">
          <div className="lg:col-span-7 space-y-4">
            <h3 className="font-display text-xl font-bold text-[#171717]">{activeSpec.title}</h3>
            <p className="text-sm text-[#292929] leading-relaxed">{activeSpec.summary}</p>
            <ul className="space-y-2.5 pt-2">
              {activeSpec.details.map((line) => (
                <li key={line} className="flex items-start gap-2.5 text-sm text-[#171717]">
                  <CheckCircle2 className="w-4 h-4 text-[#D9A0A0] mt-0.5 shrink-0" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-5 bg-[#F8F6F2] border border-[#D6CEC2] rounded-lg p-6 space-y-4">
            <p className="text-xs font-semibold text-[#171717]">
              Optional Custom Quantity / Mixed Load Notes
            </p>
            <textarea
              rows={3}
              maxLength={400}
              value={customVolumeNote}
              onChange={(e) => setCustomVolumeNote(e.target.value)}
              placeholder="e.g., 15 MT Fine Edible Pink Salt + 10 MT Coarse Grinder Grade in 25kg bags..."
              className="w-full p-3 bg-white border border-[#D6CEC2] rounded-md text-sm text-[#171717] focus:outline-none focus:border-[#171717]"
            />
            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => {
                  try {
                    sessionStorage.setItem(
                      'ng_prefill_container',
                      JSON.stringify({ containerType: selectedContainer, note: customVolumeNote })
                    );
                  } catch {
                    // ignore
                  }
                  navigate('/request-quotation');
                }}
                className="w-full py-3 px-4 bg-[#171717] text-[#F8F6F2] text-sm font-semibold rounded-md hover:bg-[#292929] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Request {selectedContainer} Quote</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate('/book-appointment')}
                className="w-full py-2.5 px-4 border border-[#D6CEC2] bg-white text-[#171717] text-sm font-medium rounded-md hover:bg-[#EFECE6] transition-colors cursor-pointer"
              >
                Book Logistics Consultation
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 8-Step Shipping Process */}
      <section className="space-y-8">
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-mono text-[#292929]/70">Workflow</p>
          <h2 className="font-display text-3xl font-bold text-[#171717]">
            Eight-Stage International Shipping Process
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {EXPORT_STEPS.map((step) => (
            <div key={step.num} className="bg-white border border-[#D6CEC2] rounded-xl p-6 space-y-2.5">
              <p className="font-mono text-xs font-semibold text-[#D9A0A0]">{step.num}.</p>
              <h3 className="font-display text-base font-bold text-[#171717]">{step.title}</h3>
              <p className="text-xs text-[#292929]/85 leading-relaxed">{step.detail}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
