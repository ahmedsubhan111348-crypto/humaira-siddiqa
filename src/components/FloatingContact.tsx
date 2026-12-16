import React, { useEffect, useState } from 'react';
import { ArrowUp, MessageCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { safeExternalUrl } from '../lib/validation';

export const FloatingContact: React.FC = () => {
  const { socialLinks, settings } = useApp();
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setShowTop(window.scrollY > 460);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const whatsappEntry = socialLinks.find((s) => s.platform === 'whatsapp' && s.active);
  const rawNum = settings.whatsappNumber.replace(/[^0-9]/g, '');
  const whatsappUrl =
    whatsappEntry && whatsappEntry.url && whatsappEntry.url !== 'https://wa.me/'
      ? safeExternalUrl(whatsappEntry.url)
      : rawNum.length >= 7
      ? `https://wa.me/${rawNum}`
      : 'https://wa.me/';

  return (
    <div className="fixed bottom-5 right-5 z-30 flex items-center gap-2.5">
      {showTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="w-10 h-10 rounded-md bg-[#F8F6F2] border border-[#D6CEC2] text-[#171717] shadow-sm flex items-center justify-center hover:bg-[#EFECE6] transition-colors cursor-pointer"
          aria-label="Back to top"
          title="Back to top"
        >
          <ArrowUp className="w-4 h-4" />
        </button>
      )}

      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-md bg-[#171717] text-[#F8F6F2] border border-[#292929] shadow-md hover:bg-[#292929] transition-colors text-xs font-semibold whitespace-nowrap"
        aria-label="Contact Export Desk on WhatsApp"
      >
        <MessageCircle className="w-4 h-4 text-[#D9A0A0]" />
        <span className="hidden sm:inline">WhatsApp Export Desk</span>
      </a>
    </div>
  );
};
