import React, { useEffect } from 'react';
import { Calendar, FileText, Mail, MapPin, MessageCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { safeExternalUrl } from '../lib/validation';

export const ContactPage: React.FC = () => {
  const { settings, socialLinks, navigate, logAnalyticsEvent } = useApp();

  useEffect(() => {
    logAnalyticsEvent('page_view', '/contact');
  }, [logAnalyticsEvent]);

  const activeSocials = socialLinks.filter((s) => s.active && s.url.trim().length > 0);

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-8 py-12 sm:py-16 space-y-14">
      <div>
        <Breadcrumbs items={[{ label: 'Contact Us' }]} />
        <div className="max-w-3xl space-y-4">
          <p className="text-xs font-mono text-[#292929]/70">Export Trade Desk</p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#171717]">
            Contact Nation Group – Fast Target Co.
          </h1>
          <p className="text-base text-[#292929]/85 leading-relaxed">
            Reach our international export desk for container quotations, sample inquiries, or scheduled business consultations.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-6 bg-white border border-[#D6CEC2] rounded-xl p-8 space-y-6">
          <h2 className="font-display text-2xl font-bold text-[#171717]">Direct Contact Channels</h2>

          <div className="space-y-5 text-sm">
            <div className="flex items-start gap-3.5">
              <Mail className="w-5 h-5 text-[#D9A0A0] mt-0.5 shrink-0" />
              <div>
                <p className="text-xs font-semibold text-[#292929]/70">Business Email</p>
                <a href={`mailto:${settings.contactEmail}`} className="text-[#171717] font-semibold hover:underline">
                  {settings.contactEmail}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <MessageCircle className="w-5 h-5 text-[#D9A0A0] mt-0.5 shrink-0" />
              <div>
                <p className="text-xs font-semibold text-[#292929]/70">WhatsApp Export Desk</p>
                <p className="text-[#171717] font-semibold">{settings.whatsappNumber}</p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <MapPin className="w-5 h-5 text-[#D9A0A0] mt-0.5 shrink-0" />
              <div>
                <p className="text-xs font-semibold text-[#292929]/70">Operations Location</p>
                <p className="text-[#171717]">{settings.officeAddress || 'Pakistan Export Office'}</p>
              </div>
            </div>
          </div>

          {activeSocials.length > 0 && (
            <div className="pt-6 border-t border-[#D6CEC2]">
              <p className="text-xs font-semibold text-[#292929]/70 mb-3">Social & Trade Channels</p>
              <div className="flex flex-wrap gap-2.5">
                {activeSocials.map((s) => (
                  <a
                    key={s.id}
                    href={safeExternalUrl(s.url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-2 bg-[#F8F6F2] border border-[#D6CEC2] rounded-md text-xs font-semibold text-[#171717] hover:bg-[#EFECE6] transition-colors"
                  >
                    {s.label}
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-6 grid grid-cols-1 gap-6">
          <div className="bg-[#171717] text-[#F8F6F2] border border-[#292929] rounded-xl p-8 flex flex-col justify-between space-y-5">
            <div className="space-y-2">
              <FileText className="w-5 h-5 text-[#D9A0A0]" />
              <h2 className="font-display text-2xl font-bold">Submit an Export RFQ</h2>
              <p className="text-sm text-[#D6CEC2] leading-relaxed">
                Select multiple salt products, packaging specs, and your destination port to receive a formal quotation reference.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/request-quotation')}
              className="px-5 py-3 bg-[#D9A0A0] text-[#171717] text-sm font-semibold rounded-md self-start cursor-pointer"
            >
              Open RFQ Form
            </button>
          </div>

          <div className="bg-[#EFECE6] border border-[#D6CEC2] rounded-xl p-8 flex flex-col justify-between space-y-5">
            <div className="space-y-2">
              <Calendar className="w-5 h-5 text-[#171717]" />
              <h2 className="font-display text-2xl font-bold text-[#171717]">Book a Trade Consultation</h2>
              <p className="text-sm text-[#292929] leading-relaxed">
                Reserve an online, WhatsApp, phone, or in-person meeting slot with our export coordination desk.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/book-appointment')}
              className="px-5 py-3 bg-[#171717] text-[#F8F6F2] text-sm font-semibold rounded-md self-start cursor-pointer"
            >
              Schedule Appointment
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const PrivacyPolicyPage: React.FC = () => {
  const { settings } = useApp();
  return (
    <div className="max-w-[920px] mx-auto px-4 sm:px-8 py-12 sm:py-16 space-y-8">
      <Breadcrumbs items={[{ label: 'Privacy Policy' }]} />
      <h1 className="font-display text-4xl font-bold text-[#171717]">Privacy Policy</h1>
      <div className="bg-white border border-[#D6CEC2] rounded-xl p-8 space-y-5 text-sm text-[#292929] leading-relaxed">
        <p>
          Nation Group – Fast Target Co. collects business contact details, shipping destination information, and order specifications strictly to process international export quotation requests (RFQs) and consultation appointments.
        </p>
        <p>
          Submitted inquiry and appointment records are stored securely with restricted administrative access and are never sold or shared with unrelated third-party brokers.
        </p>
        <p>
          To request updates or deletion of your business inquiry records, contact our export desk at{' '}
          <strong className="text-[#171717]">{settings.contactEmail}</strong>.
        </p>
      </div>
    </div>
  );
};

export const TermsPage: React.FC = () => {
  return (
    <div className="max-w-[920px] mx-auto px-4 sm:px-8 py-12 sm:py-16 space-y-8">
      <Breadcrumbs items={[{ label: 'Terms & Conditions' }]} />
      <h1 className="font-display text-4xl font-bold text-[#171717]">Terms & Conditions</h1>
      <div className="bg-white border border-[#D6CEC2] rounded-xl p-8 space-y-5 text-sm text-[#292929] leading-relaxed">
        <p>
          All wholesale salt export transactions coordinated by Nation Group – Fast Target Co. are subject to formal proforma invoice confirmation, agreed Incoterms (FOB, CIF, or CFR), and minimum container order quantities (1 Full Shipping Container).
        </p>
        <p>
          Product descriptions, particle ranges, and packaging configurations presented on this website serve as baseline export specifications; final commercial specifications, pricing, and dispatch schedules are governed by written order confirmation.
        </p>
      </div>
    </div>
  );
};

export const NotFoundPage: React.FC = () => {
  const { navigate } = useApp();
  return (
    <div className="max-w-[920px] mx-auto px-4 sm:px-8 py-24 text-center space-y-5">
      <p className="font-mono text-xs text-[#D9A0A0] bg-[#171717] inline-block px-3 py-1 rounded">404</p>
      <h1 className="font-display text-4xl font-bold text-[#171717]">Page Not Found</h1>
      <p className="text-sm text-[#292929] max-w-md mx-auto">
        The requested export page or product route does not exist. Return to the homepage or browse our Himalayan salt catalogue.
      </p>
      <div className="flex justify-center gap-3 pt-2">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="px-5 py-2.5 bg-[#171717] text-[#F8F6F2] text-sm font-semibold rounded-md cursor-pointer"
        >
          Return Home
        </button>
        <button
          type="button"
          onClick={() => navigate('/products')}
          className="px-5 py-2.5 border border-[#D6CEC2] bg-white text-[#171717] text-sm font-semibold rounded-md cursor-pointer"
        >
          View Products
        </button>
      </div>
    </div>
  );
};
