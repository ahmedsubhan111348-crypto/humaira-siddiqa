import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, ArrowRight, Box, Calendar, FileCheck2, Globe2, Layers, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { IMAGES } from '../data/catalog';
import { ResilientImage } from '../components/ResilientImage';
import { ProductCard } from '../components/ProductCard';
import { SaltThreeViewer } from '../components/SaltThreeViewer';
import { CrystalParallaxBackdrop } from '../components/CrystalParallaxBackdrop';
import { WorldMarketMap } from '../components/WorldMarketMap';

gsap.registerPlugin(ScrollTrigger);

export const HomePage: React.FC = () => {
  const { navigate, categories, products, settings } = useApp();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const heroBgRef = useRef<HTMLDivElement | null>(null);
  const experienceRef = useRef<HTMLElement | null>(null);
  const [scrollProgress, setScrollProgress] = useState(0);

  const featuredProducts = products.filter((p) => p.featured).slice(0, 6);
  const hero3dProduct = products.find((p) => p.slug === 'himalayan-pink-salt-coarse') || products[0];

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || !rootRef.current) return;

    const ctx = gsap.context(() => {
      if (heroBgRef.current) {
        gsap.to(heroBgRef.current, {
          yPercent: 14,
          ease: 'none',
          scrollTrigger: {
            trigger: heroBgRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });
      }

      gsap.utils.toArray<HTMLElement>('.reveal-section').forEach((el) => {
        gsap.fromTo(
          el,
          { y: 24, opacity: 0.92 },
          {
            y: 0,
            opacity: 1,
            duration: 0.65,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 88%',
              once: true,
            },
          }
        );
      });

      if (experienceRef.current) {
        ScrollTrigger.create({
          trigger: experienceRef.current,
          start: 'top bottom',
          end: 'bottom top',
          onUpdate: (self) => {
            setScrollProgress(self.progress);
          },
        });
      }
    }, rootRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={rootRef} className="overflow-x-hidden">
      {/* 1. CINEMATIC HERO SECTION */}
      <section className="relative min-h-[88vh] flex items-end bg-[#171717] text-[#F8F6F2] overflow-hidden">
        <div ref={heroBgRef} className="absolute inset-0 -top-10 -bottom-10">
          <ResilientImage
            src={IMAGES.heroMine}
            alt="Khewra Himalayan rock salt mine cavern in Pakistan showing natural pink mineral strata"
            className="w-full h-full object-cover"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#171717] via-[#171717]/65 to-[#171717]/30" />
        </div>

        <div className="relative z-10 max-w-[1360px] w-full mx-auto px-4 sm:px-8 pt-28 pb-16 sm:pb-20">
          <div className="max-w-4xl space-y-6">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium tracking-wide text-[#D9A0A0]">
              <span>Pakistan Origin</span>
              <span aria-hidden="true">·</span>
              <span>International Salt Exporters</span>
              <span aria-hidden="true">·</span>
              <span>Bulk & Container Supply</span>
              <span aria-hidden="true">·</span>
              <span>Quality-Focused Operations</span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[62px] font-bold tracking-tight leading-[1.06] text-[#F8F6F2] [text-wrap:balance]">
              {settings.heroHeadline}
            </h1>

            <p className="text-base sm:text-xl text-[#D6CEC2] max-w-2xl leading-relaxed">
              {settings.heroSubheadline}
            </p>

            {/* Primary CTA Buttons */}
            <div className="pt-2 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => navigate('/products')}
                className="px-6 py-3.5 bg-[#D9A0A0] text-[#171717] text-sm font-bold rounded-md hover:bg-[#E5B4B4] transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <span>Explore Our Products</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => navigate('/request-quotation')}
                className="px-6 py-3.5 bg-[#F8F6F2] text-[#171717] text-sm font-semibold rounded-md hover:bg-[#EFECE6] transition-colors cursor-pointer whitespace-nowrap"
              >
                Request Export Quotation
              </button>

              <button
                type="button"
                onClick={() => navigate('/book-appointment')}
                className="px-6 py-3.5 border border-[#F8F6F2]/35 bg-[#171717]/60 text-[#F8F6F2] text-sm font-semibold rounded-md hover:bg-[#292929] transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <Calendar className="w-4 h-4 text-[#D9A0A0]" />
                <span>Book an Appointment</span>
              </button>
            </div>
          </div>

          {/* Animated Scroll Indicator */}
          <div className="mt-12 pt-6 border-t border-[#F8F6F2]/15 flex items-center justify-between text-xs text-[#D6CEC2]/80">
            <span>Nation Group – Fast Target Co. · Halal-Conscious B2B Export Desk</span>
            <a
              href="#categories-section"
              className="inline-flex items-center gap-2 text-[#F8F6F2] hover:text-[#D9A0A0] transition-colors"
            >
              <span>Scroll to explore</span>
              <ArrowDown className="w-3.5 h-3.5 animate-bounce" />
            </a>
          </div>
        </div>
      </section>

      {/* 2. DEDICATED PRODUCT CATEGORIES */}
      <section id="categories-section" className="reveal-section max-w-[1360px] mx-auto px-4 sm:px-8 py-20 sm:py-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-mono text-[#292929]/70">Product Portfolio</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#171717]">
              Seven Specialized Himalayan Salt Divisions
            </h2>
            <p className="text-base text-[#292929]/85 leading-relaxed">
              Every salt category operates with dedicated grading standards, export-ready packaging formats, and full-container logistics coordination.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/products')}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#171717] hover:text-[#292929] underline underline-offset-4 decoration-[#D9A0A0] cursor-pointer whitespace-nowrap self-start md:self-auto"
          >
            <span>Browse Full Catalogue</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((cat, idx) => (
            <a
              key={cat.slug}
              href={`/products/${cat.slug}`}
              onClick={(e) => {
                e.preventDefault();
                navigate(`/products/${cat.slug}`);
              }}
              className={`group border border-[#D6CEC2] bg-white rounded-xl overflow-hidden flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5 ${
                idx === 0 ? 'md:col-span-2 lg:col-span-2' : ''
              }`}
            >
              <div className={`${idx === 0 ? 'aspect-[16/9] lg:aspect-[21/9]' : 'aspect-[4/3]'} bg-[#EFECE6] overflow-hidden`}>
                <ResilientImage
                  src={cat.heroImage || IMAGES.pinkCrystals}
                  alt={cat.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </div>
              <div className="p-6 flex items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <p className="text-xs font-mono text-[#292929]/70">
                    0{idx + 1}. {cat.subtitle || 'Export Division'}
                  </p>
                  <h3 className="font-display text-xl font-bold text-[#171717]">{cat.name}</h3>
                  <p className="text-sm text-[#292929]/85 leading-relaxed line-clamp-2">
                    {cat.description}
                  </p>
                </div>
                <ArrowRight className="w-5 h-5 text-[#171717] shrink-0 mt-1 transition-transform group-hover:translate-x-1" />
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* 3. INTERACTIVE 3D SALT EXPERIENCE */}
      <section
        ref={experienceRef}
        className="reveal-section relative bg-[#171717] text-[#F8F6F2] border-y border-[#292929] overflow-hidden"
      >
        <div className="absolute inset-0 opacity-35">
          <CrystalParallaxBackdrop scrollProgress={scrollProgress} />
        </div>

        <div className="relative z-10 max-w-[1360px] mx-auto px-4 sm:px-8 py-20 sm:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5 space-y-5">
              <p className="text-xs font-mono text-[#D9A0A0]">Interactive 3D Product Inspection</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight leading-tight [text-wrap:balance]">
                Examine Mineral Grain & Packaging Before Ordering
              </h2>
              <p className="text-sm sm:text-base text-[#D6CEC2] leading-relaxed">
                Inspect our coarse crystals, milled culinary grades, sawn mineral blocks, and carved salt lamps in real-time 3D. Rotate containers, test cutaway grain views, and switch lighting conditions.
              </p>

              <div className="pt-2 space-y-3 border-t border-[#292929]">
                <div className="flex items-start gap-3">
                  <Layers className="w-4 h-4 text-[#D9A0A0] mt-1 shrink-0" />
                  <p className="text-sm text-[#D6CEC2]">
                    Realistic translucent borosilicate export containers filled with faceted Himalayan salt crystals.
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <Box className="w-4 h-4 text-[#D9A0A0] mt-1 shrink-0" />
                  <p className="text-sm text-[#D6CEC2]">
                    Minimum Order Quantity: 1 Full Shipping Container (20FT or 40FT FCL).
                  </p>
                </div>
              </div>

              <div className="pt-3 flex flex-wrap gap-3">
                {hero3dProduct && (
                  <button
                    type="button"
                    onClick={() => navigate(`/product/${hero3dProduct.slug}`)}
                    className="px-5 py-3 bg-[#D9A0A0] text-[#171717] text-sm font-semibold rounded-md hover:bg-[#E5B4B4] transition-colors cursor-pointer"
                  >
                    Open Full Product Specification
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => navigate('/export-solutions')}
                  className="px-5 py-3 border border-[#D6CEC2]/30 text-[#F8F6F2] text-sm font-medium rounded-md hover:bg-[#292929] transition-colors cursor-pointer"
                >
                  Container Export Process
                </button>
              </div>
            </div>

            <div className="lg:col-span-7">
              {hero3dProduct && (
                <SaltThreeViewer
                  productName={hero3dProduct.name}
                  modelType={hero3dProduct.modelType}
                  categoryLabel="Himalayan Pink Salt"
                  particleSize={hero3dProduct.particleSize}
                  fallbackImage={hero3dProduct.galleryImages[0] || IMAGES.pinkCrystals}
                />
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 4. FEATURED EXPORT PRODUCTS */}
      <section className="reveal-section max-w-[1360px] mx-auto px-4 sm:px-8 py-20 sm:py-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="space-y-2">
            <p className="text-xs font-mono text-[#292929]/70">Featured Grades</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#171717]">
              Core Wholesale Export Specifications
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('/products')}
            className="text-sm font-semibold text-[#171717] underline underline-offset-4 decoration-[#D9A0A0] cursor-pointer self-start md:self-auto"
          >
            View All {products.length} Products
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredProducts.map((product) => {
            const cat = categories.find((c) => c.slug === product.categorySlug);
            return <ProductCard key={product.slug} product={product} categoryName={cat?.name} />;
          })}
        </div>
      </section>

      {/* 5. EXPORT SOLUTIONS & QUALITY COMMITMENT STRIP */}
      <section className="reveal-section bg-[#EFECE6] border-y border-[#D6CEC2]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-8 py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-6 rounded-xl overflow-hidden border border-[#D6CEC2]">
              <ResilientImage
                src={IMAGES.exportPort}
                alt="20ft and 40ft intermodal export containers and palletized cargo at maritime terminal"
                className="w-full h-full object-cover min-h-[320px]"
              />
            </div>

            <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <p className="text-xs font-mono text-[#292929]/70">Export Logistics & Standards</p>
                <h2 className="font-display text-3xl font-bold text-[#171717]">
                  Container-Based Global Salt Export Solutions
                </h2>
                <p className="text-base text-[#292929] leading-relaxed">
                  Nation Group – Fast Target Co. coordinates full-container shipments (20FT & 40FT FCL) from Pakistan with custom private labeling, moisture-protected bulk packaging, and complete export documentation.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="bg-[#F8F6F2] border border-[#D6CEC2] rounded-lg p-4 space-y-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#171717]" />
                  <h3 className="font-display text-sm font-bold text-[#171717]">Halal-Conscious Operations</h3>
                  <p className="text-xs text-[#292929]/80 leading-relaxed">
                    Clean-handled mineral sourcing and verifiable batch compliance documentation.
                  </p>
                </div>
                <div className="bg-[#F8F6F2] border border-[#D6CEC2] rounded-lg p-4 space-y-1.5">
                  <FileCheck2 className="w-4 h-4 text-[#171717]" />
                  <h3 className="font-display text-sm font-bold text-[#171717]">Export Documentation</h3>
                  <p className="text-xs text-[#292929]/80 leading-relaxed">
                    Certificate of Origin, Packing List, Commercial Invoice, and batch COA support.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => navigate('/export-solutions')}
                  className="px-5 py-3 bg-[#171717] text-[#F8F6F2] text-sm font-semibold rounded-md hover:bg-[#292929] transition-colors cursor-pointer"
                >
                  Explore Export Process
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/quality-assurance')}
                  className="px-5 py-3 bg-white border border-[#D6CEC2] text-[#171717] text-sm font-semibold rounded-md hover:bg-[#F8F6F2] transition-colors cursor-pointer"
                >
                  Quality Assurance
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. GLOBAL TARGET MARKETS */}
      <section className="reveal-section max-w-[1360px] mx-auto px-4 sm:px-8 py-20 sm:py-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-mono text-[#292929]/70">
              <Globe2 className="w-3.5 h-3.5" />
              <span>International Markets</span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#171717]">
              Global Export Reach from Pakistan
            </h2>
            <p className="text-base text-[#292929]/85 leading-relaxed">
              Select a target destination below to inspect supported port gateways and primary salt product grades.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/global-markets')}
            className="text-sm font-semibold text-[#171717] underline underline-offset-4 decoration-[#D9A0A0] cursor-pointer self-start md:self-auto"
          >
            Full Global Markets Overview
          </button>
        </div>

        <WorldMarketMap />
      </section>
    </div>
  );
};
