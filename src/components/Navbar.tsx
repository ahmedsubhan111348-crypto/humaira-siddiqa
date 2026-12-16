import React, { useState } from 'react';
import { ChevronDown, Menu, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const Navbar: React.FC = () => {
  const { currentPath, navigate, categories, rfqItems } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [productsMenuOpen, setProductsMenuOpen] = useState(false);

  const handleNav = (path: string) => {
    setMobileOpen(false);
    setProductsMenuOpen(false);
    navigate(path);
  };

  const isActive = (prefix: string) =>
    prefix === '/' ? currentPath === '/' : currentPath.startsWith(prefix);

  return (
    <header className="sticky top-0 z-40 bg-[#F8F6F2]/95 border-b border-[#D6CEC2]">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            handleNav('/');
          }}
          className="font-display text-lg font-bold tracking-tight text-[#171717] whitespace-nowrap shrink-0"
        >
          Nation Group – Fast Target Co.
        </a>

        {/* Zone 2: 5 concise single-line navigation links */}
        <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#292929]" aria-label="Primary Navigation">
          <div
            className="relative"
            onMouseEnter={() => setProductsMenuOpen(true)}
            onMouseLeave={() => setProductsMenuOpen(false)}
          >
            <button
              type="button"
              onClick={() => handleNav('/products')}
              className={`flex items-center gap-1 py-2 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                isActive('/products') || isActive('/product/')
                  ? 'text-[#171717] underline underline-offset-8 decoration-[#D9A0A0] decoration-2'
                  : 'hover:text-[#171717]'
              }`}
            >
              <span>Products</span>
              <ChevronDown className="w-3.5 h-3.5 text-[#292929]/70" />
            </button>

            {productsMenuOpen && (
              <div className="absolute left-0 top-full pt-1 w-[340px] z-50">
                <div className="bg-[#F8F6F2] border border-[#D6CEC2] rounded-lg shadow-lg p-3 space-y-1">
                  <button
                    type="button"
                    onClick={() => handleNav('/products')}
                    className="w-full text-left px-3 py-2 rounded-md text-xs font-semibold text-[#171717] hover:bg-[#EFECE6] transition-colors cursor-pointer"
                  >
                    All Salt Categories & Search
                  </button>
                  <div className="h-px bg-[#D6CEC2]/70 my-1" />
                  {categories.map((cat) => (
                    <button
                      key={cat.slug}
                      type="button"
                      onClick={() => handleNav(`/products/${cat.slug}`)}
                      className="w-full text-left px-3 py-2 rounded-md text-sm text-[#292929] hover:bg-[#EFECE6] hover:text-[#171717] transition-colors cursor-pointer flex items-center justify-between"
                    >
                      <span className="truncate">{cat.name}</span>
                      <span className="text-[11px] text-[#292929]/60 ml-2 shrink-0">View</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <a
            href="/export-solutions"
            onClick={(e) => {
              e.preventDefault();
              handleNav('/export-solutions');
            }}
            className={`py-2 whitespace-nowrap shrink-0 transition-colors ${
              isActive('/export-solutions') || isActive('/global-markets')
                ? 'text-[#171717] underline underline-offset-8 decoration-[#D9A0A0] decoration-2'
                : 'hover:text-[#171717]'
            }`}
          >
            Export
          </a>

          <a
            href="/quality-assurance"
            onClick={(e) => {
              e.preventDefault();
              handleNav('/quality-assurance');
            }}
            className={`py-2 whitespace-nowrap shrink-0 transition-colors ${
              isActive('/quality-assurance')
                ? 'text-[#171717] underline underline-offset-8 decoration-[#D9A0A0] decoration-2'
                : 'hover:text-[#171717]'
            }`}
          >
            Quality
          </a>

          <a
            href="/about"
            onClick={(e) => {
              e.preventDefault();
              handleNav('/about');
            }}
            className={`py-2 whitespace-nowrap shrink-0 transition-colors ${
              isActive('/about')
                ? 'text-[#171717] underline underline-offset-8 decoration-[#D9A0A0] decoration-2'
                : 'hover:text-[#171717]'
            }`}
          >
            About
          </a>

          <a
            href="/book-appointment"
            onClick={(e) => {
              e.preventDefault();
              handleNav('/book-appointment');
            }}
            className={`py-2 whitespace-nowrap shrink-0 transition-colors ${
              isActive('/book-appointment')
                ? 'text-[#171717] underline underline-offset-8 decoration-[#D9A0A0] decoration-2'
                : 'hover:text-[#171717]'
            }`}
          >
            Appointments
          </a>
        </nav>

        {/* Zone 3: 1 Primary CTA Action + Mobile Menu Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleNav('/request-quotation')}
            className="hidden sm:inline-flex items-center gap-2 px-5 py-2.5 bg-[#171717] text-[#F8F6F2] text-xs font-semibold tracking-wide rounded-md hover:bg-[#292929] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Request Quote</span>
            {rfqItems.length > 0 && (
              <span className="font-mono tabular-nums text-[#D9A0A0]">({rfqItems.length})</span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden p-2.5 rounded-md border border-[#D6CEC2] text-[#171717] hover:bg-[#EFECE6] transition-colors cursor-pointer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#D6CEC2] bg-[#F8F6F2] px-4 py-5 space-y-4 max-h-[82vh] overflow-y-auto">
          <div className="space-y-1">
            {[
              { label: 'Home', path: '/' },
              { label: 'All Products', path: '/products' },
              { label: 'Export Solutions', path: '/export-solutions' },
              { label: 'Quality Assurance', path: '/quality-assurance' },
              { label: 'Global Markets', path: '/global-markets' },
              { label: 'About Us', path: '/about' },
              { label: 'Book Appointment', path: '/book-appointment' },
              { label: 'Contact Us', path: '/contact' },
            ].map((item) => (
              <button
                key={item.path}
                type="button"
                onClick={() => handleNav(item.path)}
                className={`w-full text-left px-3 py-2.5 rounded-md text-sm font-medium cursor-pointer transition-colors ${
                  currentPath === item.path
                    ? 'bg-[#171717] text-[#F8F6F2]'
                    : 'text-[#171717] hover:bg-[#EFECE6]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="pt-3 border-t border-[#D6CEC2]">
            <p className="px-3 text-xs font-medium text-[#292929]/70 mb-2">Salt Categories</p>
            <div className="grid grid-cols-1 gap-1">
              {categories.map((cat) => (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => handleNav(`/products/${cat.slug}`)}
                  className="text-left px-3 py-2 rounded-md text-sm text-[#292929] hover:bg-[#EFECE6] cursor-pointer"
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-[#D6CEC2] flex flex-col gap-2">
            <button
              type="button"
              onClick={() => handleNav('/request-quotation')}
              className="w-full py-3 bg-[#171717] text-[#F8F6F2] text-sm font-semibold rounded-md cursor-pointer"
            >
              Request Export Quotation {rfqItems.length > 0 ? `(${rfqItems.length})` : ''}
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
