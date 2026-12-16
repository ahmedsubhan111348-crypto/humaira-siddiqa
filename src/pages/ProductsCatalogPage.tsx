import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Check, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { ProductCard } from '../components/ProductCard';
import { ResilientImage } from '../components/ResilientImage';
import { IMAGES } from '../data/catalog';

interface ProductsCatalogPageProps {
  categorySlug?: string;
}

export const ProductsCatalogPage: React.FC<ProductsCatalogPageProps> = ({ categorySlug }) => {
  const { categories, products, navigate, addRfqItem, logAnalyticsEvent } = useApp();
  const [searchQuery, setSearchQuery] = useState('');

  // Custom Salt Product Builder state (for custom-salt-products page)
  const [customSpecName, setCustomSpecName] = useState('Custom Mesh / Private Label Himalayan Salt');
  const [customMesh, setCustomMesh] = useState('20–50 Mesh / Custom Granulation');
  const [customPack, setCustomPack] = useState('Private Label Pouches / 25kg Export Bags');
  const [customQty, setCustomQty] = useState('1 x 20FT Container');
  const [customAdded, setCustomAdded] = useState(false);

  const activeCategory = categorySlug
    ? categories.find((c) => c.slug === categorySlug)
    : undefined;

  useEffect(() => {
    if (categorySlug) {
      logAnalyticsEvent('category_view', `/products/${categorySlug}`, categorySlug, activeCategory?.name);
    } else {
      logAnalyticsEvent('page_view', '/products');
    }
  }, [categorySlug, activeCategory?.name, logAnalyticsEvent]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (categorySlug && p.categorySlug !== categorySlug) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.shortDescription.toLowerCase().includes(q) ||
        p.particleSize.toLowerCase().includes(q) ||
        p.applications.some((a) => a.toLowerCase().includes(q))
      );
    });
  }, [products, categorySlug, searchQuery]);

  const handleCustomSubmitToRfq = (e: React.FormEvent) => {
    e.preventDefault();
    addRfqItem({
      productSlug: 'custom-salt-specification',
      productName: customSpecName.trim() || 'Custom Himalayan Salt Specification',
      grade: `${customMesh.trim()} | ${customPack.trim()}`.slice(0, 140),
      quantity: customQty.trim() || '1 Container',
      unit: 'Custom FCL',
    });
    setCustomAdded(true);
    setTimeout(() => {
      navigate('/request-quotation');
    }, 650);
  };

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-8 py-12 sm:py-16">
      <Breadcrumbs
        items={
          activeCategory
            ? [
                { label: 'Our Products', path: '/products' },
                { label: activeCategory.name },
              ]
            : [{ label: 'Our Products' }]
        }
      />

      {/* Header Banner */}
      {activeCategory ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch mb-12 bg-[#171717] text-[#F8F6F2] rounded-xl overflow-hidden border border-[#292929]">
          <div className="lg:col-span-7 p-8 sm:p-12 flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <p className="text-xs font-mono text-[#D9A0A0]">
                {activeCategory.subtitle || 'Export Product Category'} · Pakistan Origin
              </p>
              <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight">
                {activeCategory.name}
              </h1>
              <p className="text-base text-[#D6CEC2] leading-relaxed max-w-2xl">
                {activeCategory.description}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-[#D6CEC2]/85">
              <span>MOQ: 1 Full Shipping Container</span>
              <span aria-hidden="true">·</span>
              <span>20FT & 40FT FCL</span>
              <span aria-hidden="true">·</span>
              <span>Private Labeling Available</span>
            </div>
          </div>
          <div className="lg:col-span-5 min-h-[240px] lg:h-full">
            <ResilientImage
              src={activeCategory.heroImage || IMAGES.pinkCrystals}
              alt={activeCategory.name}
              className="w-full h-full object-cover"
              priority
            />
          </div>
        </div>
      ) : (
        <div className="mb-12 space-y-4">
          <p className="text-xs font-mono text-[#292929]/70">Complete Export Catalogue</p>
          <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#171717]">
            Himalayan Salt Products & Specifications
          </h1>
          <p className="text-base text-[#292929]/85 max-w-3xl leading-relaxed">
            Browse our seven dedicated Himalayan salt divisions or search by grain size, grade, or commercial application. Select any product for full technical specifications and interactive 3D inspection.
          </p>
        </div>
      )}

      {/* Category Navigation Tabs + Search Filter */}
      <div className="mb-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-[#D6CEC2]">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => navigate('/products')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              !categorySlug
                ? 'bg-[#171717] text-[#F8F6F2]'
                : 'bg-[#EFECE6] text-[#292929] hover:bg-[#E5E0D6]'
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              onClick={() => navigate(`/products/${cat.slug}`)}
              className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                categorySlug === cat.slug
                  ? 'bg-[#171717] text-[#F8F6F2]'
                  : 'bg-[#EFECE6] text-[#292929] hover:bg-[#E5E0D6]'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-80 shrink-0">
          <Search className="w-4 h-4 text-[#292929]/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search grades, mesh size, applications..."
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-[#D6CEC2] rounded-md text-sm text-[#171717] placeholder:text-[#292929]/50 focus:outline-none focus:border-[#171717]"
          />
        </div>
      </div>

      {/* Special Dedicated Layout for Custom Salt Products */}
      {categorySlug === 'custom-salt-products' && (
        <div className="mb-14 grid grid-cols-1 lg:grid-cols-12 gap-8 bg-white border border-[#D6CEC2] rounded-xl p-6 sm:p-10">
          <div className="lg:col-span-5 space-y-4">
            <p className="text-xs font-mono text-[#292929]/70">OEM & Private Label Program</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#171717]">
              Custom Salt Product Specification Inquiry
            </h2>
            <p className="text-sm text-[#292929]/85 leading-relaxed">
              International importers requiring custom mesh granulation, color-sorted fractions, custom-sawn architectural slabs, or branded retail packaging can configure their baseline requirement below and attach it directly to an RFQ.
            </p>
            <ul className="space-y-2 text-sm text-[#171717] pt-2">
              <li>01. Custom sieve mesh sizing (10 to 100+ mesh)</li>
              <li>02. Branded 25kg / 50kg PP bags or retail pouches</li>
              <li>03. Custom-cut dimensions for saunas & dry-aging rooms</li>
              <li>04. Container mixed-SKU consolidation (20FT / 40FT FCL)</li>
            </ul>
          </div>

          <form onSubmit={handleCustomSubmitToRfq} className="lg:col-span-7 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#171717] mb-1.5">
                  Product / Formulation Name
                </label>
                <input
                  type="text"
                  required
                  maxLength={140}
                  value={customSpecName}
                  onChange={(e) => setCustomSpecName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#F8F6F2] border border-[#D6CEC2] rounded-md text-sm focus:outline-none focus:border-[#171717]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#171717] mb-1.5">
                  Target Particle / Cut Specification
                </label>
                <input
                  type="text"
                  required
                  maxLength={80}
                  value={customMesh}
                  onChange={(e) => setCustomMesh(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#F8F6F2] border border-[#D6CEC2] rounded-md text-sm focus:outline-none focus:border-[#171717]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#171717] mb-1.5">
                  Packaging / Private Label Format
                </label>
                <input
                  type="text"
                  required
                  maxLength={80}
                  value={customPack}
                  onChange={(e) => setCustomPack(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#F8F6F2] border border-[#D6CEC2] rounded-md text-sm focus:outline-none focus:border-[#171717]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#171717] mb-1.5">
                  Estimated Order Volume
                </label>
                <input
                  type="text"
                  required
                  maxLength={80}
                  value={customQty}
                  onChange={(e) => setCustomQty(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#F8F6F2] border border-[#D6CEC2] rounded-md text-sm focus:outline-none focus:border-[#171717]"
                />
              </div>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="submit"
                className="px-6 py-3 bg-[#171717] text-[#F8F6F2] text-sm font-semibold rounded-md hover:bg-[#292929] transition-colors inline-flex items-center gap-2 cursor-pointer"
              >
                {customAdded ? <Check className="w-4 h-4 text-[#D9A0A0]" /> : <ArrowRight className="w-4 h-4" />}
                <span>{customAdded ? 'Added — Opening RFQ Form...' : 'Continue to Export Quotation'}</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('/book-appointment')}
                className="px-5 py-3 border border-[#D6CEC2] text-[#171717] text-sm font-medium rounded-md hover:bg-[#EFECE6] transition-colors cursor-pointer"
              >
                Discuss Custom Specs on Call
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Product Grid */}
      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((product) => {
            const cat = categories.find((c) => c.slug === product.categorySlug);
            return <ProductCard key={product.slug} product={product} categoryName={cat?.name} />;
          })}
        </div>
      ) : categorySlug !== 'custom-salt-products' ? (
        <div className="bg-white border border-[#D6CEC2] rounded-xl p-12 text-center space-y-3">
          <p className="font-display text-xl font-bold text-[#171717]">No matching salt specifications found</p>
          <p className="text-sm text-[#292929]/80">
            Try clearing your search filter or submit a custom product inquiry for specialized mesh sizing.
          </p>
          <div className="pt-2 flex justify-center gap-3">
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="px-4 py-2 bg-[#171717] text-[#F8F6F2] text-xs font-semibold rounded-md cursor-pointer"
            >
              Reset Search
            </button>
            <button
              type="button"
              onClick={() => navigate('/products/custom-salt-products')}
              className="px-4 py-2 border border-[#D6CEC2] text-[#171717] text-xs font-semibold rounded-md cursor-pointer"
            >
              Custom Product Inquiry
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
};
