import React, { useState } from 'react';
import { ArrowRight, Check, Plus } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { ProductRecord } from '../types/domain';
import { ResilientImage } from './ResilientImage';

export const ProductCard: React.FC<{ product: ProductRecord; categoryName?: string }> = ({
  product,
  categoryName,
}) => {
  const { navigate, addRfqItem } = useApp();
  const [added, setAdded] = useState(false);

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    addRfqItem({
      productSlug: product.slug,
      productName: product.name,
      grade: product.grades[0] || 'Standard Export Grade',
      quantity: '1 Container',
      unit: '20FT FCL',
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  return (
    <article className="group bg-white border border-[#D6CEC2] rounded-xl overflow-hidden flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5">
      <div>
        <a
          href={`/product/${product.slug}`}
          onClick={(e) => {
            e.preventDefault();
            navigate(`/product/${product.slug}`);
          }}
          className="block aspect-[4/3] bg-[#EFECE6] overflow-hidden"
        >
          <ResilientImage
            src={product.galleryImages[0] || ''}
            alt={`${product.name} — Himalayan Salt Export Product`}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        </a>

        <div className="p-6 space-y-2.5">
          <div className="flex items-center gap-2 text-xs text-[#292929]/70">
            <span>{categoryName || 'Himalayan Salt'}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{product.particleSize}</span>
          </div>

          <h3 className="font-display text-lg font-bold text-[#171717] leading-snug">
            <a
              href={`/product/${product.slug}`}
              onClick={(e) => {
                e.preventDefault();
                navigate(`/product/${product.slug}`);
              }}
              className="hover:underline underline-offset-4 decoration-[#D9A0A0]"
            >
              {product.name}
            </a>
          </h3>

          <p className="text-sm text-[#292929]/85 leading-relaxed line-clamp-2">
            {product.shortDescription}
          </p>
        </div>
      </div>

      <div className="px-6 pb-6 pt-3 border-t border-[#D6CEC2]/60 flex items-center justify-between gap-3">
        <a
          href={`/product/${product.slug}`}
          onClick={(e) => {
            e.preventDefault();
            navigate(`/product/${product.slug}`);
          }}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#171717] hover:text-[#292929] whitespace-nowrap"
        >
          <span>View Specifications</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </a>

        <button
          type="button"
          onClick={handleQuickAdd}
          className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
            added
              ? 'bg-[#171717] text-[#D9A0A0]'
              : 'bg-[#F8F6F2] text-[#171717] border border-[#D6CEC2] hover:bg-[#EFECE6]'
          }`}
        >
          {added ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
          <span>{added ? 'Added to RFQ' : 'Add to RFQ'}</span>
        </button>
      </div>
    </article>
  );
};
