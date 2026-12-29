import React from 'react';
import { useApp } from '../../context/AppContext';
import { formatMoney } from '../../utils/currency';

export const PoliciesPage: React.FC = () => {
  const { lang, settings } = useApp();
  const zones = settings?.shippingZones || [];

  return (
    <div className="relative z-10 mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8 space-y-10">
      <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#241A12]">
        {lang === 'ar' ? 'سياسات الشحن والاستبدال والخصوصية' : 'Shipping, Returns & Privacy Policy'}
      </h1>

      <section className="rounded-3xl border border-[#241A12]/10 bg-[#FCF9F2] p-6 sm:p-8 space-y-4">
        <h2 className="font-display text-xl font-bold text-[#241A12]">
          {lang === 'ar' ? 'مناطق وأسعار الشحن داخل مصر' : 'Egypt Shipping Zones & Rates'}
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {zones.map((zone) => (
            <div
              key={zone.id}
              className="flex items-center justify-between rounded-2xl border border-[#241A12]/10 bg-[#F4ECDD]/60 px-4 py-3 text-sm"
            >
              <span className="font-semibold text-[#241A12]">
                {lang === 'ar' ? zone.nameAr : zone.nameEn}
              </span>
              <span className="font-bold text-[#9E650D]">
                {formatMoney(zone.feeEgp, 'EGP', lang)}
              </span>
            </div>
          ))}
        </div>
        <p className="text-xs text-[#6B5848]">
          {lang === 'ar'
            ? 'متاح خدمة التوصيل الإكسبريس خلال 6–12 ساعة عند اختيارها من صفحة الدفع، كما يتوفر الشحن الدولي للطلبات بعملة الدولار الأمريكي.'
            : '6–12h Express Priority courier is available at checkout, plus international dispatch for USD orders.'}
        </p>
      </section>

      <section className="rounded-3xl border border-[#241A12]/10 bg-[#FCF9F2] p-6 sm:p-8 space-y-3">
        <h2 className="font-display text-xl font-bold text-[#241A12]">
          {lang === 'ar' ? 'ضمان الجودة والاستبدال' : 'Quality Guarantee & Returns'}
        </h2>
        <p className="text-sm leading-relaxed text-[#6B5848]">
          {lang === 'ar'
            ? 'في حال وصول أي عبوة تالفة أثناء الشحن أو وجود أي ملاحظة على جودة المنتج، يحق للعميل الاستبدال أو الاسترداد الفوري خلال 7 أيام من الاستلام بشرط بقاء الختم الأصلي سليمًا، والتواصل معنا مباشرة عبر واتساب.'
            : 'If any jar arrives damaged or does not meet our purity promise, we offer immediate replacement or refund within 7 days of delivery for unopened sealed items via WhatsApp support.'}
        </p>
      </section>

      <section className="rounded-3xl border border-[#241A12]/10 bg-[#FCF9F2] p-6 sm:p-8 space-y-3">
        <h2 className="font-display text-xl font-bold text-[#241A12]">
          {lang === 'ar' ? 'حماية الخصوصية وبيانات الطلب' : 'Privacy & Order Isolation'}
        </h2>
        <p className="text-sm leading-relaxed text-[#6B5848]">
          {lang === 'ar'
            ? 'تُحفظ جميع بياناتك وإيصالات الدفع ورسائل الإهداء بشكل مشفر وآمن، ولا تظهر طلباتك في صفحة التتبع إلا لحسابك الشخصي المسجل فقط.'
            : 'Your personal details, payment proofs, and gift dedications are strictly isolated to your authenticated customer account and never exposed publicly.'}
        </p>
      </section>
    </div>
  );
};
