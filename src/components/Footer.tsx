import React from 'react';
import { Globe, Mail, MessageCircle, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { safeExternalUrl } from '../lib/validation';

export const Footer: React.FC = () => {
  const { navigate, categories, settings, socialLinks } = useApp();

  const handleLink = (e: React.MouseEvent, path: string) => {
    e.preventDefault();
    navigate(path);
  };

  const activeSocials = socialLinks.filter((s) => s.active && s.url.trim().length > 0);

  return (
    <footer className="bg-[#171717] text-[#F8F6F2] border-t border-[#292929]">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 pb-12 border-b border-[#292929]">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-4">
            <div>
              <p className="font-display text-xl font-bold tracking-tight text-[#F8F6F2]">
                NATION GROUP
              </p>
              <p className="font-display text-base font-semibold text-[#D9A0A0]">
                FAST TARGET CO.
              </p>
            </div>
            <p className="text-sm text-[#D6CEC2] leading-relaxed max-w-sm">
              {settings.footerTagline ||
                "Connecting Pakistan's Himalayan Salt Resources with Global Markets."}
            </p>
            <div className="pt-2 space-y-2 text-xs text-[#D6CEC2]/85">
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-[#D9A0A0] shrink-0" />
                <span>{settings.contactEmail}</span>
              </div>
              <div className="flex items-center gap-2">
                <MessageCircle className="w-3.5 h-3.5 text-[#D9A0A0] shrink-0" />
                <span>{settings.whatsappNumber}</span>
              </div>
              <div className="flex items-center gap-2">
                <Globe className="w-3.5 h-3.5 text-[#D9A0A0] shrink-0" />
                <span>Pakistan Origin · Container-Based Export</span>
              </div>
            </div>
          </div>

          {/* Product Categories */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="font-display text-sm font-semibold text-[#F8F6F2]">
              Product Categories
            </h3>
            <ul className="space-y-2 text-sm text-[#D6CEC2]">
              {categories.map((cat) => (
                <li key={cat.slug}>
                  <a
                    href={`/products/${cat.slug}`}
                    onClick={(e) => handleLink(e, `/products/${cat.slug}`)}
                    className="hover:text-[#D9A0A0] transition-colors"
                  >
                    {cat.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Export & Company */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="font-display text-sm font-semibold text-[#F8F6F2]">
              Export & Operations
            </h3>
            <ul className="space-y-2 text-sm text-[#D6CEC2]">
              <li>
                <a
                  href="/export-solutions"
                  onClick={(e) => handleLink(e, '/export-solutions')}
                  className="hover:text-[#D9A0A0] transition-colors"
                >
                  Global Salt Export Solutions
                </a>
              </li>
              <li>
                <a
                  href="/quality-assurance"
                  onClick={(e) => handleLink(e, '/quality-assurance')}
                  className="hover:text-[#D9A0A0] transition-colors"
                >
                  Quality Assurance & Documents
                </a>
              </li>
              <li>
                <a
                  href="/global-markets"
                  onClick={(e) => handleLink(e, '/global-markets')}
                  className="hover:text-[#D9A0A0] transition-colors"
                >
                  Global Target Markets
                </a>
              </li>
              <li>
                <a
                  href="/about"
                  onClick={(e) => handleLink(e, '/about')}
                  className="hover:text-[#D9A0A0] transition-colors"
                >
                  About Our Company
                </a>
              </li>
              <li>
                <a
                  href="/contact"
                  onClick={(e) => handleLink(e, '/contact')}
                  className="hover:text-[#D9A0A0] transition-colors"
                >
                  Contact Export Desk
                </a>
              </li>
            </ul>
          </div>

          {/* Trade Actions & Social */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="font-display text-sm font-semibold text-[#F8F6F2]">
              Trade Desk
            </h3>
            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => navigate('/request-quotation')}
                className="w-full py-2.5 px-4 bg-[#D9A0A0] text-[#171717] text-xs font-semibold rounded-md hover:bg-[#E4B5B5] transition-colors cursor-pointer whitespace-nowrap"
              >
                Request a Quotation
              </button>
              <button
                type="button"
                onClick={() => navigate('/book-appointment')}
                className="w-full py-2.5 px-4 border border-[#292929] bg-[#292929]/60 text-[#F8F6F2] text-xs font-semibold rounded-md hover:bg-[#292929] transition-colors cursor-pointer whitespace-nowrap"
              >
                Book an Appointment
              </button>
            </div>

            {activeSocials.length > 0 && (
              <div className="pt-2">
                <p className="text-xs text-[#D6CEC2]/75 mb-2">Channels</p>
                <div className="flex flex-wrap gap-x-3 gap-y-1.5 text-xs text-[#D6CEC2]">
                  {activeSocials.map((s) => (
                    <a
                      key={s.id}
                      href={safeExternalUrl(s.url)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-[#D9A0A0] transition-colors"
                    >
                      {s.label}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Legal & Admin Row */}
        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#D6CEC2]/75">
          <p>
            © {new Date().getFullYear()} Nation Group – Fast Target Co. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <a
              href="/privacy-policy"
              onClick={(e) => handleLink(e, '/privacy-policy')}
              className="hover:text-[#F8F6F2] transition-colors"
            >
              Privacy Policy
            </a>
            <a
              href="/terms-and-conditions"
              onClick={(e) => handleLink(e, '/terms-and-conditions')}
              className="hover:text-[#F8F6F2] transition-colors"
            >
              Terms & Conditions
            </a>
            <a
              href="/admin"
              onClick={(e) => handleLink(e, '/admin')}
              className="inline-flex items-center gap-1.5 hover:text-[#D9A0A0] transition-colors"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Admin Portal</span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
