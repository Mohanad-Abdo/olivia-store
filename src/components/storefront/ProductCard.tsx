import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Droplet, Eye, MapPin, ShoppingBag, Sparkles } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Product } from '../../types';
import { formatMoney } from '../../utils/currency';

interface ProductCardProps {
  product: Product;
  onQuickView?: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onQuickView }) => {
  const { lang, currency, t, addToCart, notify } = useApp();
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [justAdded, setJustAdded] = useState(false);
  const [imgError, setImgError] = useState(false);

  const activeVariant = product.variants[selectedVariantIdx] || product.variants[0];
  const allOutOfStock = product.variants.every((v) => v.stock <= 0);
  const isVariantOut = !activeVariant || activeVariant.stock <= 0;

  const price = currency === 'USD' ? activeVariant.priceUsd : activeVariant.priceEgp;
  const compareAt =
    currency === 'USD' ? activeVariant.compareAtUsd : activeVariant.compareAtEgp;

  const name = lang === 'ar' ? product.nameAr : product.nameEn;
  const shortDesc = lang === 'ar' ? product.shortDescAr : product.shortDescEn;
  const origin = lang === 'ar' ? product.originAr : product.originEn;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isVariantOut) return;

    // If product has required custom fields, route to product details page/modal
    const hasRequiredCustom = product.customFields?.some((cf) => cf.required);
    if (hasRequiredCustom && onQuickView) {
      onQuickView(product);
      return;
    }

    addToCart({
      productId: product._id,
      slug: product.slug,
      nameAr: product.nameAr,
      nameEn: product.nameEn,
      image: product.images[0] || '',
      variantId: activeVariant.id,
      variantLabelAr: activeVariant.labelAr,
      variantLabelEn: activeVariant.labelEn,
      priceEgp: activeVariant.priceEgp,
      priceUsd: activeVariant.priceUsd,
      stock: activeVariant.stock,
      quantity: 1,
      customFieldValues: [],
    });

    setJustAdded(true);
    notify(`${name} — ${t.product.added}`, 'success');
    setTimeout(() => setJustAdded(false), 1400);
  };

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-[#241A12]/10 bg-[#FCF9F2] shadow-xs transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-1 hover:border-[#C98A1A]/60 hover:shadow-[0_14px_30px_-12px_rgba(158,101,13,0.2)]">
      {/* Image Stage with Honey Sheen */}
      <Link
        to={`/product/${product.slug}`}
        className="olivia-card-sheen relative aspect-[4/3] w-full bg-white overflow-hidden block p-1.5"
      >
        {product.images[0] && !imgError ? (
          <img
            src={product.images[0]}
            alt={name}
            loading="lazy"
            onError={() => setImgError(true)}
            className="h-full w-full object-contain transition-transform duration-300"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#F4ECDD] to-[#EBD9BA] text-[#9E650D]">
            <Sparkles className="h-6 w-6" />
            <span className="text-[11px] font-medium">{name}</span>
          </div>
        )}

        {/* Top Badges */}
        <div className="absolute top-2 start-2 flex flex-wrap gap-1">
          {allOutOfStock ? (
            <span className="rounded-full bg-[#241A12]/85 px-2 py-0.5 text-[10px] font-semibold text-[#FCF9F2] backdrop-blur-sm">
              {t.product.outOfStock}
            </span>
          ) : (
            product.badges.slice(0, 2).map((badge) => {
              const badgeText =
                t.badges[badge as keyof typeof t.badges] || badge;
              const isRare = badge === 'rare_reserve' || badge === 'best_seller';
              return (
                <span
                  key={badge}
                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold backdrop-blur-sm ${
                    isRare
                      ? 'bg-gradient-to-r from-[#B87308] to-[#DF961C] text-[#FCF9F2] shadow-xs'
                      : 'bg-[#FCF9F2]/90 text-[#4F6346] border border-[#4F6346]/25'
                  }`}
                >
                  {badgeText}
                </span>
              );
            })
          )}
        </div>

        {/* Quick View Button */}
        {onQuickView && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onQuickView(product);
            }}
            aria-label={t.product.viewDetails}
            className="absolute bottom-2 end-2 inline-flex items-center gap-1 rounded-full border border-[#C98A1A]/35 bg-[#FCF9F2]/95 px-2.5 py-1 text-[10px] font-semibold text-[#9E650D] shadow-sm opacity-95 md:opacity-0 transition-opacity duration-200 group-hover:opacity-100 hover:bg-[#C98A1A] hover:text-[#FCF9F2] cursor-pointer"
          >
            <Eye className="h-3 w-3" />
            <span>{t.product.viewDetails}</span>
          </button>
        )}
      </Link>

      {/* Body */}
      <div className="flex flex-1 flex-col justify-between p-3 space-y-2">
        <div className="space-y-1.5">
          {/* Origin & Viscosity */}
          <div className="flex items-center justify-between gap-1.5 text-[10px] text-[#6B5848]">
            <span className="inline-flex items-center gap-1 truncate">
              <MapPin className="h-2.5 w-2.5 shrink-0 text-[#4F6346]" />
              <span className="truncate">{origin}</span>
            </span>
            <span
              className="hidden sm:inline-flex items-center gap-0.5 shrink-0"
              title={t.product.viscosity}
            >
              {Array.from({ length: 5 }).map((_, i) => (
                <Droplet
                  key={i}
                  className={`h-2 w-2 ${
                    i < product.viscosityLevel
                      ? 'fill-[#C98A1A] text-[#C98A1A]'
                      : 'text-[#241A12]/15'
                  }`}
                />
              ))}
            </span>
          </div>

          <Link to={`/product/${product.slug}`} className="block">
            <h3 className="font-display text-sm sm:text-[15px] font-semibold leading-snug text-[#241A12] group-hover:text-[#9E650D] transition-colors line-clamp-1">
              {name}
            </h3>
          </Link>

          <p className="text-[11px] leading-snug text-[#6B5848] line-clamp-1">
            {shortDesc}
          </p>

          {product.perGramNoteAr && (
            <p className="inline-block rounded-md bg-[#F4ECDD] px-1.5 py-0.5 text-[10px] font-medium text-[#9E650D]">
              {lang === 'ar' ? product.perGramNoteAr : product.perGramNoteEn}
            </p>
          )}
        </div>

        {/* Variant Pills + Price & CTA */}
        <div className="space-y-2 pt-0.5">
          {product.variants.length > 1 && (
            <div className="flex flex-wrap gap-1">
              {product.variants.slice(0, 3).map((variant, idx) => {
                const selected = idx === selectedVariantIdx;
                const label = lang === 'ar' ? variant.labelAr : variant.labelEn;
                return (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => setSelectedVariantIdx(idx)}
                    className={`rounded-md border px-1.5 py-0.5 text-[10px] font-medium transition-colors cursor-pointer ${
                      selected
                        ? 'border-[#C98A1A] bg-[#C98A1A]/15 text-[#241A12] font-semibold'
                        : 'border-[#241A12]/12 bg-transparent text-[#6B5848] hover:border-[#C98A1A]/50'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          )}

          <div className="flex items-center justify-between gap-2 border-t border-[#241A12]/8 pt-2">
            <div>
              <div className="text-sm sm:text-base font-bold text-[#241A12]">
                {formatMoney(price, currency, lang)}
              </div>
              {compareAt && compareAt > price && (
                <div className="text-[10px] text-[#6B5848] line-through">
                  {formatMoney(compareAt, currency, lang)}
                </div>
              )}
            </div>

            <button
              type="button"
              disabled={isVariantOut}
              onClick={handleQuickAdd}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                isVariantOut
                  ? 'bg-[#241A12]/10 text-[#6B5848] cursor-not-allowed'
                  : justAdded
                  ? 'bg-[#4F6346] text-[#FCF9F2]'
                  : 'bg-gradient-to-r from-[#B87308] to-[#DF961C] text-[#FCF9F2] shadow-xs hover:from-[#9E650D] hover:to-[#C98A1A]'
              }`}
            >
              {justAdded ? (
                <>
                  <Check className="h-3 w-3" />
                  <span>{lang === 'ar' ? 'تم' : 'Added'}</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="h-3 w-3 text-[#FFF4D2]" />
                  <span>
                    {isVariantOut
                      ? t.product.outOfStock
                      : lang === 'ar'
                      ? 'أضف للسلة'
                      : 'Add'}
                  </span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};
