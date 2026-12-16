import React, { useEffect } from 'react';
import { Download, FileCheck2, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { safeExternalUrl } from '../lib/validation';

const QUALITY_PILLARS = [
  {
    num: '01',
    title: 'Raw Material Sourcing',
    detail:
      'Mineral rock salt is selected from deep Salt Range seams in Pakistan, separating translucent pink, white, and dark mineral grades at the source.',
  },
  {
    num: '02',
    title: 'Processing Standards',
    detail:
      'Edible and cosmetic grades undergo controlled washing, drying, and metallic/foreign-particle screening prior to final granulation.',
  },
  {
    num: '03',
    title: 'Sorting & Grading',
    detail:
      'Multi-stage vibrating sieves calibrate particle sizing (powder, fine, medium, coarse, chunks) while color sorters maintain uniform rose tones.',
  },
  {
    num: '04',
    title: 'Packaging Inspection',
    detail:
      'Every bag, pouch, jar, and palletized crate is checked for moisture-barrier liner sealing, accurate net weight, and clean export labeling.',
  },
  {
    num: '05',
    title: 'Product Traceability',
    detail:
      'Export consignments carry lot and batch identifiers linking packaged containers back to their processing and inspection records.',
  },
  {
    num: '06',
    title: 'Laboratory Testing Documentation',
    detail:
      'Batch-specific Certificates of Analysis (COA), Certificate of Origin, and destination-required inspections are coordinated prior to shipment.',
  },
];

export const QualityAssurancePage: React.FC = () => {
  const { certificates, settings, navigate, logAnalyticsEvent } = useApp();

  useEffect(() => {
    logAnalyticsEvent('page_view', '/quality-assurance');
  }, [logAnalyticsEvent]);

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-8 py-12 sm:py-16 space-y-20">
      <div>
        <Breadcrumbs items={[{ label: 'Quality Assurance' }]} />

        <div className="max-w-4xl space-y-4">
          <p className="text-xs font-mono text-[#292929]/70">Quality & Compliance Desk</p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#171717]">
            Quality Assurance, Inspection & Verified Documentation
          </h1>
          <p className="text-base sm:text-lg text-[#292929] leading-relaxed max-w-3xl">
            {settings.qualityStatement}
          </p>
        </div>
      </div>

      {/* Six-Stage Quality Protocol */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {QUALITY_PILLARS.map((item) => (
          <div key={item.num} className="bg-white border border-[#D6CEC2] rounded-xl p-6 space-y-3">
            <p className="font-mono text-xs font-semibold text-[#D9A0A0]">{item.num}.</p>
            <h2 className="font-display text-lg font-bold text-[#171717]">{item.title}</h2>
            <p className="text-sm text-[#292929]/85 leading-relaxed">{item.detail}</p>
          </div>
        ))}
      </section>

      {/* Authentic Certificates & Documents Repository */}
      <section className="bg-white border border-[#D6CEC2] rounded-xl p-8 sm:p-10 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#D6CEC2]">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-mono text-[#292929]/75">
              <ShieldCheck className="w-4 h-4 text-[#D9A0A0]" />
              <span>Verified Document Repository</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#171717]">
              Certificates & Laboratory Reports
            </h2>
            <p className="text-sm text-[#292929]/85 max-w-2xl">
              Only authentic, company-uploaded certificates and verified inspection documents are displayed in this repository.
            </p>
          </div>
        </div>

        {certificates.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {certificates.map((cert) => (
              <div
                key={cert.id}
                className="border border-[#D6CEC2] bg-[#F8F6F2] rounded-lg p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-mono text-[#292929]/75">
                    <span>{cert.documentType}</span>
                    {cert.certificateNumber && <span>Ref: {cert.certificateNumber}</span>}
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#171717]">{cert.title}</h3>
                  <p className="text-xs text-[#292929]">Issued by: {cert.issuer}</p>
                  {(cert.issuedDate || cert.expiryDate) && (
                    <p className="text-xs font-mono text-[#292929]/75">
                      {cert.issuedDate ? `Issued: ${cert.issuedDate}` : ''}
                      {cert.issuedDate && cert.expiryDate ? ' · ' : ''}
                      {cert.expiryDate ? `Valid until: ${cert.expiryDate}` : ''}
                    </p>
                  )}
                  {cert.notes && <p className="text-xs text-[#292929]/85 pt-1">{cert.notes}</p>}
                </div>

                {cert.pdfUrl && (
                  <a
                    href={safeExternalUrl(cert.pdfUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#171717] text-[#F8F6F2] text-xs font-semibold rounded-md hover:bg-[#292929] transition-colors self-start"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download Verified PDF</span>
                  </a>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-[#F8F6F2] border border-[#D6CEC2] rounded-lg p-8 space-y-4">
            <div className="flex items-start gap-3">
              <FileCheck2 className="w-5 h-5 text-[#171717] mt-0.5 shrink-0" />
              <div className="space-y-2">
                <h3 className="font-display text-base font-bold text-[#171717]">
                  Verified Certificates Published Upon Upload
                </h3>
                <p className="text-sm text-[#292929] leading-relaxed max-w-2xl">
                  Nation Group – Fast Target Co. publishes only authentic, verified certificates and laboratory test PDFs uploaded directly through our authorized quality desk. Batch Certificates of Analysis (COA), Certificates of Origin, and export compliance documents are also supplied directly with formal quotation requests.
                </p>
              </div>
            </div>
            <div className="pt-2 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigate('/request-quotation')}
                className="px-5 py-2.5 bg-[#171717] text-[#F8F6F2] text-xs font-semibold rounded-md cursor-pointer"
              >
                Request Batch COA with Quote
              </button>
              <button
                type="button"
                onClick={() => navigate('/book-appointment')}
                className="px-5 py-2.5 border border-[#D6CEC2] bg-white text-[#171717] text-xs font-semibold rounded-md cursor-pointer"
              >
                Schedule Quality Review Call
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
