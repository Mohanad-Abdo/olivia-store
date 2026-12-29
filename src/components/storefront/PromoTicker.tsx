import React from 'react';
import { Sparkles } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const PromoTicker: React.FC = () => {
  const { promos, lang, notify } = useApp();

  // Automatically hides & stops when no active discounts are enabled in Admin
  if (!promos || promos.length === 0) {
    return null;
  }

  const copyCode = (code: string | null) => {
    if (!code) return;
    navigator.clipboard?.writeText(code).catch(() => {});
    notify(
      lang === 'ar' ? `تم نسخ كود الخصم: ${code}` : `Promo code copied: ${code}`,
      'success'
    );
  };

  const trackItems = [...promos, ...promos, ...promos];

  return (
    <div className="olivia-marquee-paused relative z-30 overflow-hidden bg-[#241A12] text-[#FCF9F2] border-b border-[#C98A1A]/30">
      <div
        className={`flex w-max items-center gap-8 py-2 text-xs sm:text-sm ${
          lang === 'ar' ? 'animate-olivia-marquee-rtl' : 'animate-olivia-marquee-ltr'
        }`}
      >
        {trackItems.map((promo, index) => {
          const label =
            lang === 'ar'
              ? promo.bannerTextAr || promo.nameAr
              : promo.bannerTextEn || promo.nameEn;

          return (
            <button
              key={`${promo.id}-${index}`}
              type="button"
              onClick={() => copyCode(promo.code)}
              className="inline-flex shrink-0 items-center gap-2 px-2 hover:text-[#E5B85C] transition-colors cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#C98A1A]" />
              <span>{label}</span>
              {promo.code && (
                <span className="rounded-full bg-[#C98A1A]/20 border border-[#C98A1A]/50 px-2 py-0.5 text-[11px] font-semibold tracking-wider text-[#F4D189]">
                  {promo.code}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
