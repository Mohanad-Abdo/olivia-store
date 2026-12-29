import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ShoppingBag } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatMoney } from '../../utils/currency';

export const BestSellersStrip: React.FC = () => {
  const { lang, currency, t, products, addToCart, notify } = useApp();

  const bestSellers = useMemo(() => {
    const tagged = products.filter(
      (p) => p.badges.includes('best_seller') || p.isFeatured
    );
    return tagged.length > 0 ? tagged : products.slice(0, 8);
  }, [products]);

  if (bestSellers.length === 0) return null;

  const ArrowIcon = lang === 'ar' ? ArrowLeft : ArrowRight;
  const loopItems = [...bestSellers, ...bestSellers];

  return (
    <section
      aria-label={lang === 'ar' ? 'الأكثر مبيعًا' : 'Best Sellers'}
      className="relative z-10 w-full border-y border-[#241A12]/10 bg-[#F4ECDD]/70 py-7 overflow-hidden"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mb-4 flex items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-[#241A12]">
            {lang === 'ar' ? 'الأكثر مبيعًا' : 'Best Sellers'}
          </h2>
          <p className="mt-0.5 text-xs text-[#6B5848]">
            {lang === 'ar'
              ? 'المنتجات الأكثر طلبًا في متجر أوليفيا'
              : 'Most requested honey, mixes, and nuts at Olivia Store'}
          </p>
        </div>

        <Link
          to="/shop"
          className="inline-flex items-center gap-1.5 rounded-full border border-[#C98A1A]/40 bg-[#FCF9F2] px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-[#B87308] hover:bg-[#C98A1A] hover:text-[#FCF9F2] transition-colors"
        >
          <span>{lang === 'ar' ? 'عرض الكل' : 'View All'}</span>
          <ArrowIcon className="h-4 w-4" />
        </Link>
      </div>

      {/* 100% Full-Width Seamless Auto-Scrolling Best Sellers Strip (pauses on hover/focus) */}
      <div className="olivia-marquee-paused w-full overflow-hidden">
        <div
          className={`flex w-max gap-6 pe-6 ${
            lang === 'ar'
              ? 'animate-olivia-bestsellers-rtl'
              : 'animate-olivia-bestsellers-ltr'
          }`}
        >
          {loopItems.map((prod, idx) => {
            const firstVariant = prod.variants[0];
            const isOut = prod.variants.every((v) => v.stock <= 0);
            const price =
              currency === 'USD' ? firstVariant.priceUsd : firstVariant.priceEgp;
            const name = lang === 'ar' ? prod.nameAr : prod.nameEn;

            return (
              <div
                key={`${prod._id}-${idx}`}
                className="olivia-card-sheen group flex w-[165px] sm:w-[180px] shrink-0 flex-col justify-between overflow-hidden rounded-xl border border-[#241A12]/10 bg-[#FCF9F2] shadow-xs transition-[transform,border-color] duration-300 hover:-translate-y-1 hover:border-[#C98A1A]"
              >
                <Link to={`/product/${prod.slug}`} className="block">
                  <div className="relative h-28 sm:h-32 w-full overflow-hidden bg-white p-1.5">
                    {prod.images[0] && (
                      <img
                        src={prod.images[0]}
                        alt={name}
                        loading="lazy"
                        className="h-full w-full object-contain"
                      />
                    )}
                    <span className="absolute top-1.5 start-1.5 rounded-full bg-gradient-to-r from-[#B87308] to-[#DF961C] px-2 py-0.5 text-[9px] font-semibold text-[#FCF9F2] shadow-xs">
                      {lang === 'ar' ? 'الأكثر مبيعًا' : 'Best Seller'}
                    </span>
                  </div>
                  <div className="p-2.5 space-y-0.5">
                    <h3 className="font-display text-xs font-bold text-[#241A12] line-clamp-1 group-hover:text-[#9E650D]">
                      {name}
                    </h3>
                    <p className="text-[10px] text-[#6B5848] line-clamp-1">
                      {lang === 'ar' ? firstVariant.labelAr : firstVariant.labelEn}
                    </p>
                  </div>
                </Link>

                <div className="flex items-center justify-between gap-1.5 border-t border-[#241A12]/8 px-2.5 py-2">
                  <span className="text-xs font-bold text-[#241A12]">
                    {formatMoney(price, currency, lang)}
                  </span>
                  <button
                    type="button"
                    disabled={isOut}
                    onClick={() => {
                      if (isOut) return;
                      addToCart({
                        productId: prod._id,
                        slug: prod.slug,
                        nameAr: prod.nameAr,
                        nameEn: prod.nameEn,
                        image: prod.images[0] || '',
                        variantId: firstVariant.id,
                        variantLabelAr: firstVariant.labelAr,
                        variantLabelEn: firstVariant.labelEn,
                        priceEgp: firstVariant.priceEgp,
                        priceUsd: firstVariant.priceUsd,
                        stock: firstVariant.stock,
                        quantity: 1,
                        customFieldValues: [],
                      });
                      notify(`${name} — ${t.product.added}`, 'success');
                    }}
                    aria-label={t.product.addToCart}
                    className="inline-flex items-center gap-1 rounded-lg bg-gradient-to-r from-[#B87308] to-[#DF961C] px-2 py-1 text-[10px] font-semibold text-[#FCF9F2] shadow-xs hover:from-[#9E650D] hover:to-[#C98A1A] transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    <ShoppingBag className="h-3 w-3 text-[#FFF4D2]" />
                    <span>{isOut ? t.product.outOfStock : lang === 'ar' ? 'أضف' : 'Add'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
