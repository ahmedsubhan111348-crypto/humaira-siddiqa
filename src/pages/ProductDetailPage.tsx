import React, { useEffect, useState } from 'react';
import { ArrowRight, Box, Check, Layers, Package, ShieldCheck, Truck, ZoomIn, ZoomOut } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { ResilientImage } from '../components/ResilientImage';
import { SaltThreeViewer } from '../components/SaltThreeViewer';
import { ProductCard } from '../components/ProductCard';

interface ProductDetailPageProps {
  slug: string;
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({ slug }) => {
  const { products, categories, navigate, addRfqItem, logAnalyticsEvent } = useApp();
  const product = products.find((p) => p.slug === slug);

  const [viewMode, setViewMode] = useState<'photo' | '3d'>('photo');
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [panPos, setPanPos] = useState({ x: 50, y: 50 });

  const [selectedGrade, setSelectedGrade] = useState('');
  const [selectedPackaging, setSelectedPackaging] = useState('');
  const [selectedWeight, setSelectedWeight] = useState('');
  const [containerType, setContainerType] = useState<'20FT Container' | '40FT Container'>('20FT Container');
  const [addedToRfq, setAddedToRfq] = useState(false);

  useEffect(() => {
    if (!product) return;
    setSelectedImageIdx(0);
    setZoomed(false);
    setSelectedGrade(product.grades[0] || 'Standard Export Grade');
    setSelectedPackaging(product.packagingOptions[0] || '25kg PP Bag');
    setSelectedWeight(product.availableWeights[0] || '25kg');
    logAnalyticsEvent('product_view', `/product/${product.slug}`, product.slug, product.name);
    document.title = `${product.name} | Nation Group – Fast Target Co.`;

    const catName = categories.find((c) => c.slug === product.categorySlug)?.name || 'Himalayan Salt';
    const scriptId = 'ng-product-jsonld';
    let scriptEl = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (!scriptEl) {
      scriptEl = document.createElement('script');
      scriptEl.id = scriptId;
      scriptEl.type = 'application/ld+json';
      document.head.appendChild(scriptEl);
    }
    scriptEl.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: product.name,
      description: product.description,
      category: catName,
      countryOfOrigin: 'Pakistan',
      manufacturer: {
        '@type': 'Organization',
        name: 'Nation Group – Fast Target Co.',
      },
    });
    return () => {
      const existing = document.getElementById(scriptId);
      if (existing) existing.remove();
    };
  }, [product, categories, logAnalyticsEvent]);

  if (!product) {
    return (
      <div className="max-w-[1360px] mx-auto px-4 sm:px-8 py-24 text-center space-y-4">
        <h1 className="font-display text-3xl font-bold text-[#171717]">Product Specification Not Found</h1>
        <p className="text-sm text-[#292929]">
          The requested salt specification could not be found in our active export catalogue.
        </p>
        <button
          type="button"
          onClick={() => navigate('/products')}
          className="px-5 py-2.5 bg-[#171717] text-[#F8F6F2] text-sm font-semibold rounded-md cursor-pointer"
        >
          Return to Salt Catalogue
        </button>
      </div>
    );
  }

  const category = categories.find((c) => c.slug === product.categorySlug);
  const relatedProducts = products
    .filter((p) => p.categorySlug === product.categorySlug && p.slug !== product.slug)
    .slice(0, 3);

  const activePhoto = product.galleryImages[selectedImageIdx] || product.galleryImages[0] || '';

  const handleMouseMoveZoom = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!zoomed) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    setPanPos({ x, y });
  };

  const handleAddRfq = (redirectImmediately: boolean) => {
    addRfqItem({
      productSlug: product.slug,
      productName: product.name,
      grade: `${selectedGrade} · ${selectedWeight} · ${selectedPackaging}`.slice(0, 140),
      quantity: '1 Full Container',
      unit: containerType,
    });
    setAddedToRfq(true);
    if (redirectImmediately) {
      navigate('/request-quotation');
    } else {
      setTimeout(() => setAddedToRfq(false), 2000);
    }
  };

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-8 py-10 sm:py-14">
      <Breadcrumbs
        items={[
          { label: 'Our Products', path: '/products' },
          ...(category ? [{ label: category.name, path: `/products/${category.slug}` }] : []),
          { label: product.name },
        ]}
      />

      {/* Top Split: Interactive Media Stage (Photo Zoom + 3D Viewer) & Contiguous Export Spec Module */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* LEFT: Interactive Visual & 3D Stage */}
        <div className="lg:col-span-7 space-y-4">
          {/* Switcher Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex p-1 bg-[#EFECE6] border border-[#D6CEC2] rounded-lg">
              <button
                type="button"
                onClick={() => setViewMode('photo')}
                className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  viewMode === 'photo'
                    ? 'bg-[#171717] text-[#F8F6F2]'
                    : 'text-[#292929] hover:text-[#171717]'
                }`}
              >
                High-Res Photography
              </button>
              <button
                type="button"
                onClick={() => setViewMode('3d')}
                className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors inline-flex items-center gap-1.5 cursor-pointer ${
                  viewMode === '3d'
                    ? 'bg-[#171717] text-[#F8F6F2]'
                    : 'text-[#292929] hover:text-[#171717]'
                }`}
              >
                <Layers className="w-3.5 h-3.5 text-[#D9A0A0]" />
                <span>Interactive 3D Container View</span>
              </button>
            </div>

            {viewMode === 'photo' && (
              <button
                type="button"
                onClick={() => setZoomed((z) => !z)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-white border border-[#D6CEC2] rounded-md text-[#171717] hover:bg-[#EFECE6] cursor-pointer"
              >
                {zoomed ? <ZoomOut className="w-3.5 h-3.5" /> : <ZoomIn className="w-3.5 h-3.5" />}
                <span>{zoomed ? 'Reset Zoom' : 'Inspect Texture (2x Zoom)'}</span>
              </button>
            )}
          </div>

          {viewMode === '3d' ? (
            <SaltThreeViewer
              productName={product.name}
              modelType={product.modelType}
              categoryLabel={category?.name || 'Himalayan Salt'}
              particleSize={product.particleSize}
              fallbackImage={activePhoto}
            />
          ) : (
            <div className="space-y-3">
              <div
                onClick={() => setZoomed((z) => !z)}
                onMouseMove={handleMouseMoveZoom}
                onMouseLeave={() => setZoomed(false)}
                className={`relative aspect-[4/3] w-full rounded-xl overflow-hidden border border-[#D6CEC2] bg-[#EFECE6] ${
                  zoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'
                }`}
              >
                <img
                  src={activePhoto}
                  alt={product.name}
                  referrerPolicy="no-referrer"
                  style={
                    zoomed
                      ? {
                          transform: 'scale(2.1)',
                          transformOrigin: `${panPos.x}% ${panPos.y}%`,
                        }
                      : undefined
                  }
                  className="w-full h-full object-cover transition-transform duration-150"
                />
              </div>

              {/* Thumbnail Switcher */}
              {product.galleryImages.length > 1 && (
                <div className="flex flex-wrap gap-3">
                  {product.galleryImages.map((img, idx) => (
                    <button
                      key={`${img}-${idx}`}
                      type="button"
                      onClick={() => {
                        setSelectedImageIdx(idx);
                        setZoomed(false);
                      }}
                      className={`w-24 aspect-[4/3] rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${
                        selectedImageIdx === idx
                          ? 'border-[#171717]'
                          : 'border-[#D6CEC2] opacity-75 hover:opacity-100'
                      }`}
                    >
                      <ResilientImage
                        src={img}
                        alt={`${product.name} gallery view ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* RIGHT: Contiguous Export Configuration & Quotation Module */}
        <div className="lg:col-span-5 bg-white border border-[#D6CEC2] rounded-xl p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#292929]/75">
              <span>{category?.name || 'Himalayan Salt'}</span>
              <span aria-hidden="true">·</span>
              <span>{product.origin}</span>
            </div>
            <h1 className="font-display text-3xl font-bold text-[#171717] leading-tight">
              {product.name}
            </h1>
            <p className="text-sm text-[#292929] leading-relaxed">{product.description}</p>
          </div>

          <div className="h-px bg-[#D6CEC2]" />

          {/* Interactive Configuration Selectors */}
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#171717] mb-2">
                Select Available Grade
              </label>
              <div className="flex flex-wrap gap-2">
                {product.grades.map((grade) => (
                  <button
                    key={grade}
                    type="button"
                    onClick={() => setSelectedGrade(grade)}
                    className={`px-3 py-1.5 text-xs rounded-md border transition-colors cursor-pointer ${
                      selectedGrade === grade
                        ? 'bg-[#171717] text-[#F8F6F2] border-[#171717]'
                        : 'bg-[#F8F6F2] text-[#292929] border-[#D6CEC2] hover:border-[#171717]'
                    }`}
                  >
                    {grade}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#171717] mb-2">
                Packaging Configuration
              </label>
              <select
                value={selectedPackaging}
                onChange={(e) => setSelectedPackaging(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#F8F6F2] border border-[#D6CEC2] rounded-md text-sm text-[#171717] focus:outline-none focus:border-[#171717]"
              >
                {product.packagingOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#171717] mb-1.5">
                  Unit Weight
                </label>
                <select
                  value={selectedWeight}
                  onChange={(e) => setSelectedWeight(e.target.value)}
                  className="w-full px-3 py-2.5 bg-[#F8F6F2] border border-[#D6CEC2] rounded-md text-sm text-[#171717] focus:outline-none focus:border-[#171717]"
                >
                  {product.availableWeights.map((w) => (
                    <option key={w} value={w}>
                      {w}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#171717] mb-1.5">
                  Container Load
                </label>
                <select
                  value={containerType}
                  onChange={(e) => setContainerType(e.target.value as '20FT Container' | '40FT Container')}
                  className="w-full px-3 py-2.5 bg-[#F8F6F2] border border-[#D6CEC2] rounded-md text-sm text-[#171717] focus:outline-none focus:border-[#171717]"
                >
                  <option value="20FT Container">20FT Container</option>
                  <option value="40FT Container">40FT Container</option>
                </select>
              </div>
            </div>
          </div>

          <div className="bg-[#EFECE6] border border-[#D6CEC2] rounded-lg p-4 text-xs text-[#171717] space-y-1">
            <p className="font-semibold">Minimum Order Quantity: {product.moq}</p>
            <p className="text-[#292929]">
              Shipping Incoterms: {product.shippingOptions.join(' · ')}
            </p>
          </div>

          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => handleAddRfq(true)}
              className="w-full py-3.5 px-5 bg-[#171717] text-[#F8F6F2] text-sm font-semibold rounded-md hover:bg-[#292929] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Request Export Quotation</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => handleAddRfq(false)}
              className="w-full py-3 px-5 bg-[#F8F6F2] border border-[#D6CEC2] text-[#171717] text-sm font-medium rounded-md hover:bg-[#EFECE6] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              {addedToRfq ? <Check className="w-4 h-4 text-[#171717]" /> : null}
              <span>{addedToRfq ? 'Added to Multi-Product RFQ List' : 'Add to Multi-Product RFQ Basket'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Complete 19-Point Technical & Export Specification Matrix */}
      <section className="mt-16 pt-12 border-t border-[#D6CEC2]">
        <div className="mb-8">
          <p className="text-xs font-mono text-[#292929]/70">Technical & Trade Dossier</p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#171717]">
            Complete Export Specifications
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white border border-[#D6CEC2] rounded-xl p-6 space-y-4">
            <h3 className="font-display text-lg font-bold text-[#171717] flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#D9A0A0]" />
              <span>Mineral & Physical Specifications</span>
            </h3>
            <dl className="divide-y divide-[#D6CEC2]/60 text-sm">
              <div className="py-3 grid grid-cols-3 gap-3">
                <dt className="text-[#292929]/75 font-medium">Product Origin</dt>
                <dd className="col-span-2 text-[#171717] font-medium">{product.origin}</dd>
              </div>
              <div className="py-3 grid grid-cols-3 gap-3">
                <dt className="text-[#292929]/75 font-medium">Available Grades</dt>
                <dd className="col-span-2 text-[#171717]">{product.grades.join(', ')}</dd>
              </div>
              <div className="py-3 grid grid-cols-3 gap-3">
                <dt className="text-[#292929]/75 font-medium">Particle Size</dt>
                <dd className="col-span-2 text-[#171717] font-mono text-xs">{product.particleSize}</dd>
              </div>
              <div className="py-3 grid grid-cols-3 gap-3">
                <dt className="text-[#292929]/75 font-medium">Color Variations</dt>
                <dd className="col-span-2 text-[#171717]">{product.colorVariations}</dd>
              </div>
              <div className="py-3 grid grid-cols-3 gap-3">
                <dt className="text-[#292929]/75 font-medium">Purity & Composition</dt>
                <dd className="col-span-2 text-[#171717]">{product.puritySpec}</dd>
              </div>
              <div className="py-3 grid grid-cols-3 gap-3">
                <dt className="text-[#292929]/75 font-medium">Moisture Spec</dt>
                <dd className="col-span-2 text-[#171717]">{product.moistureSpec}</dd>
              </div>
            </dl>
          </div>

          <div className="bg-white border border-[#D6CEC2] rounded-xl p-6 space-y-4">
            <h3 className="font-display text-lg font-bold text-[#171717] flex items-center gap-2">
              <Package className="w-4 h-4 text-[#D9A0A0]" />
              <span>Packaging, Storage & Shipping</span>
            </h3>
            <dl className="divide-y divide-[#D6CEC2]/60 text-sm">
              <div className="py-3 grid grid-cols-3 gap-3">
                <dt className="text-[#292929]/75 font-medium">Packaging Options</dt>
                <dd className="col-span-2 text-[#171717]">{product.packagingOptions.join(', ')}</dd>
              </div>
              <div className="py-3 grid grid-cols-3 gap-3">
                <dt className="text-[#292929]/75 font-medium">Available Weights</dt>
                <dd className="col-span-2 text-[#171717] font-mono text-xs">
                  {product.availableWeights.join(' · ')}
                </dd>
              </div>
              <div className="py-3 grid grid-cols-3 gap-3">
                <dt className="text-[#292929]/75 font-medium">Private Labeling</dt>
                <dd className="col-span-2 text-[#171717]">{product.privateLabeling}</dd>
              </div>
              <div className="py-3 grid grid-cols-3 gap-3">
                <dt className="text-[#292929]/75 font-medium">Export Packaging</dt>
                <dd className="col-span-2 text-[#171717]">{product.exportPackaging}</dd>
              </div>
              <div className="py-3 grid grid-cols-3 gap-3">
                <dt className="text-[#292929]/75 font-medium">Storage Instructions</dt>
                <dd className="col-span-2 text-[#171717]">{product.storageInstructions}</dd>
              </div>
              <div className="py-3 grid grid-cols-3 gap-3">
                <dt className="text-[#292929]/75 font-medium">Intended Applications</dt>
                <dd className="col-span-2 text-[#171717]">{product.applications.join(', ')}</dd>
              </div>
              <div className="py-3 grid grid-cols-3 gap-3">
                <dt className="text-[#292929]/75 font-medium">MOQ & Shipping</dt>
                <dd className="col-span-2 text-[#171717] flex flex-col gap-1">
                  <span className="inline-flex items-center gap-1.5 font-semibold">
                    <Box className="w-3.5 h-3.5" /> {product.moq}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-xs text-[#292929]">
                    <Truck className="w-3.5 h-3.5" /> {product.shippingOptions.join(' · ')}
                  </span>
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* Related Products in Same Category */}
      {relatedProducts.length > 0 && (
        <section className="mt-16 pt-12 border-t border-[#D6CEC2]">
          <div className="flex items-center justify-between mb-8">
            <h2 className="font-display text-2xl font-bold text-[#171717]">
              More in {category?.name || 'This Category'}
            </h2>
            {category && (
              <button
                type="button"
                onClick={() => navigate(`/products/${category.slug}`)}
                className="text-xs font-semibold text-[#171717] underline underline-offset-4 decoration-[#D9A0A0] cursor-pointer"
              >
                View Category
              </button>
            )}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel.slug} product={rel} categoryName={category?.name} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
