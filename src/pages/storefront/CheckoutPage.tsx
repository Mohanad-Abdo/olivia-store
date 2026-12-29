import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  CheckCircle2,
  Gift,
  Lock,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Tag,
  Truck,
  Upload,
  Wallet,
  Zap,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { AddonsSelection, Order, PaymentMethod } from '../../types';
import { formatMoney } from '../../utils/currency';
import { EGYPT_GOVERNORATES } from '../../utils/governorates';

export const CheckoutPage: React.FC = () => {
  const {
    lang,
    currency,
    t,
    user,
    cart,
    cartSubtotal,
    clearCart,
    settings,
    setIsAuthModalOpen,
    notify,
  } = useApp();

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [governorate, setGovernorate] = useState('القاهرة');
  const [city, setCity] = useState('');
  const [street, setStreet] = useState('');
  const [apartment, setApartment] = useState('');
  const [country, setCountry] = useState('Egypt');
  const [notes, setNotes] = useState('');

  const [addons, setAddons] = useState<AddonsSelection>({
    expressDelivery: false,
    luxuryGiftBox: false,
    oliveWoodDipper: false,
  });

  const [uploadingReceipt, setUploadingReceipt] = useState(false);

  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState('');
  const [discountTotal, setDiscountTotal] = useState(0);
  const [discountLabel, setDiscountLabel] = useState('');

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('vodafone_cash');
  const [paymentProofUrl, setPaymentProofUrl] = useState('');
  const [paymentReference, setPaymentReference] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);

  // Pre-fill customer profile defaults
  useEffect(() => {
    if (!user) return;
    setCustomerName((prev) => prev || user.name);
    setCustomerPhone((prev) => prev || user.phone || '');
    setGovernorate((prev) => user.defaultGovernorate || prev);
    setCity((prev) => prev || user.defaultCity || '');
    setStreet((prev) => prev || user.defaultStreet || '');
  }, [user]);

  // Enforce currency-aware payment method automatically
  useEffect(() => {
    if (currency === 'USD') {
      setPaymentMethod('intl_bank_transfer');
    } else if (paymentMethod === 'intl_bank_transfer') {
      setPaymentMethod('vodafone_cash');
    }
  }, [currency, paymentMethod]);

  // Evaluate automatic or applied discount live
  useEffect(() => {
    if (cart.length === 0) {
      setDiscountTotal(0);
      setDiscountLabel('');
      return;
    }

    api
      .post<{
        discountTotal: number;
        appliedDiscount: { nameAr: string; nameEn: string; code: string | null } | null;
      }>('/discounts/validate', {
        currency,
        couponCode: appliedCoupon || undefined,
        items: cart.map((item) => ({
          productId: item.productId,
          variantId: item.variantId,
          quantity: item.quantity,
        })),
      })
      .then((res) => {
        setDiscountTotal(res.discountTotal);
        if (res.appliedDiscount) {
          setDiscountLabel(
            lang === 'ar' ? res.appliedDiscount.nameAr : res.appliedDiscount.nameEn
          );
        } else {
          setDiscountLabel('');
        }
      })
      .catch(() => {
        setDiscountTotal(0);
      });
  }, [cart, currency, appliedCoupon, lang]);

  const addonsFees = useMemo(() => {
    const p = settings?.addonsPricing || {
      expressEgp: 95,
      expressUsd: 5,
      giftBoxEgp: 120,
      giftBoxUsd: 4,
      dipperEgp: 75,
      dipperUsd: 3,
    };

    return {
      express: currency === 'USD' ? p.expressUsd : p.expressEgp,
      giftBox: currency === 'USD' ? p.giftBoxUsd : p.giftBoxEgp,
      dipper: currency === 'USD' ? p.dipperUsd : p.dipperEgp,
    };
  }, [settings, currency]);

  const addonsTotal =
    (addons.expressDelivery ? addonsFees.express : 0) +
    (addons.luxuryGiftBox ? addonsFees.giftBox : 0) +
    (addons.oliveWoodDipper ? addonsFees.dipper : 0);

  const shippingFee = useMemo(() => {
    if (currency === 'USD') return settings?.intlShippingUsd ?? 28;
    const zones = settings?.shippingZones || [];
    const matched = zones.find((z) =>
      z.governorates.some((g) => g.toLowerCase() === governorate.trim().toLowerCase())
    );
    if (matched) return matched.feeEgp;
    const fallbackGov = EGYPT_GOVERNORATES.find((g) => g.value === governorate);
    if (fallbackGov?.zoneId === 'upper-egypt') return 85;
    if (fallbackGov?.zoneId === 'sinai-border') return 105;
    return 75;
  }, [currency, governorate, settings]);

  const grandTotal = Math.max(
    0,
    Math.round((cartSubtotal - discountTotal + addonsTotal + shippingFee) * 100) / 100
  );

  const handleApplyCoupon = async () => {
    const code = couponCode.trim().toUpperCase();
    if (!code) {
      setAppliedCoupon('');
      return;
    }

    try {
      const res = await api.post<{
        discountTotal: number;
        appliedDiscount: { nameAr: string; nameEn: string; code: string | null } | null;
      }>('/discounts/validate', {
        currency,
        couponCode: code,
        items: cart.map((item) => ({
          productId: item.productId,
          variantId: item.variantId,
          quantity: item.quantity,
        })),
      });
      setAppliedCoupon(code);
      setDiscountTotal(res.discountTotal);
      setDiscountLabel(
        res.appliedDiscount
          ? lang === 'ar'
            ? res.appliedDiscount.nameAr
            : res.appliedDiscount.nameEn
          : code
      );
      notify(`${t.checkout.couponApplied}: ${code}`, 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Invalid coupon', 'error');
    }
  };

  const handleReceiptUpload = async (file: File) => {
    if (!user) {
      setIsAuthModalOpen(true);
      return;
    }
    setUploadingReceipt(true);
    try {
      const uploaded = await api.uploadFile(file, 'payment_proof');
      setPaymentProofUrl(uploaded.url);
      notify(lang === 'ar' ? 'تم رفع إيصال التحويل بنجاح' : 'Receipt uploaded', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Upload failed', 'error');
    } finally {
      setUploadingReceipt(false);
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setIsAuthModalOpen(true);
      return;
    }
    if (customerName.trim().length < 2) {
      notify(lang === 'ar' ? 'يرجى كتابة الاسم بالكامل (حرفان على الأقل)' : 'Please enter your full name', 'error');
      return;
    }
    if (customerPhone.trim().length < 6) {
      notify(lang === 'ar' ? 'يرجى إدخال رقم هاتف صحيح (6 أرقام على الأقل)' : 'Please enter a valid phone number', 'error');
      return;
    }
    if (street.trim().length < 2) {
      notify(lang === 'ar' ? 'يرجى كتابة العنوان التفصيلي' : 'Please enter your street address', 'error');
      return;
    }
    if (paymentMethod !== 'cod' && !paymentProofUrl) {
      notify(t.checkout.uploadReceipt, 'error');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post<{ order: Order }>('/orders', {
        currency,
        customerName,
        customerPhone,
        shippingAddress: {
          governorate,
          city,
          street,
          apartment,
          country: currency === 'USD' ? country : 'Egypt',
          notes,
        },
        items: cart.map((item) => ({
          productId: item.productId,
          variantId: item.variantId,
          quantity: item.quantity,
          customFieldValues: item.customFieldValues,
        })),
        addons,
        couponCode: appliedCoupon || undefined,
        paymentMethod,
        paymentProofUrl,
        paymentReference,
      });

      setPlacedOrder(res.order);
      clearCart();
      notify(
        lang === 'ar'
          ? `تم تسجيل طلبك رقم ${res.order.orderNumber} بنجاح`
          : `Order ${res.order.orderNumber} confirmed`,
        'success'
      );
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not place order', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (placedOrder) {
    return (
      <div className="relative z-10 mx-auto max-w-3xl px-4 py-14 sm:px-6">
        <div className="rounded-3xl border border-[#C98A1A]/35 bg-[#FCF9F2] p-8 sm:p-10 text-center shadow-xl space-y-6">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#4F6346]/15 text-[#4F6346]">
            <CheckCircle2 className="h-9 w-9" />
          </div>

          <div className="space-y-2">
            <h1 className="font-display text-3xl font-bold text-[#241A12]">
              {lang === 'ar' ? 'شكرًا لك — تم استلام طلبك بنجاح!' : 'Thank You — Your Order Is Confirmed'}
            </h1>
            <p className="text-sm text-[#6B5848]">
              {lang === 'ar'
                ? 'تم إرسال إشعار فوري لفريق أوليفيا وسيبدأ التجهيز فور مراجعة تفاصيل الدفع.'
                : 'Our atelier team has received your order and will confirm preparation shortly.'}
            </p>
          </div>

          <div className="rounded-2xl border border-[#241A12]/10 bg-[#F4ECDD]/70 p-5 text-sm space-y-2">
            <div className="flex justify-between">
              <span className="text-[#6B5848]">{t.track.orderNumber}</span>
              <span className="font-mono font-bold text-[#241A12]" dir="ltr">
                {placedOrder.orderNumber}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6B5848]">{t.checkout.total}</span>
              <span className="font-bold text-[#9E650D]">
                {formatMoney(placedOrder.total, placedOrder.currency, lang)}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/track-order"
              className="rounded-xl bg-gradient-to-r from-[#B87308] to-[#DF961C] px-6 py-3 text-xs font-semibold text-[#FCF9F2] shadow-xs hover:from-[#9E650D] hover:to-[#C98A1A]"
            >
              {t.nav.track}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="relative z-10 mx-auto max-w-3xl px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-3xl font-bold text-[#241A12]">{t.cart.emptyTitle}</h1>
        <Link
          to="/shop"
          className="inline-block rounded-xl bg-gradient-to-r from-[#B87308] to-[#DF961C] px-6 py-3 text-xs font-semibold text-[#FCF9F2] shadow-xs"
        >
          {t.cart.browseShop}
        </Link>
      </div>
    );
  }

  const p = settings?.payments;

  return (
    <div className="relative z-10 mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 space-y-1">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#241A12]">
          {t.checkout.title}
        </h1>
        <p className="text-sm text-[#6B5848]">{t.checkout.subtitle}</p>
      </div>

      {!user && (
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-[#C98A1A]/40 bg-[#F4ECDD] p-5">
          <div className="flex items-start gap-3">
            <Lock className="h-5 w-5 shrink-0 text-[#9E650D] mt-0.5" />
            <div>
              <h2 className="font-display text-base font-bold text-[#241A12]">
                {t.checkout.loginPromptTitle}
              </h2>
              <p className="text-xs text-[#6B5848] mt-0.5">{t.checkout.loginPromptBody}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsAuthModalOpen(true)}
            className="shrink-0 rounded-xl bg-gradient-to-r from-[#B87308] to-[#DF961C] px-5 py-2.5 text-xs font-semibold text-[#FCF9F2] shadow-xs hover:from-[#9E650D] hover:to-[#C98A1A] cursor-pointer"
          >
            {t.nav.signIn}
          </button>
        </div>
      )}

      <form onSubmit={handlePlaceOrder} className="grid gap-8 lg:grid-cols-12 items-start">
        {/* Left Main Form */}
        <div className="lg:col-span-8 space-y-8">
          {/* 1. Shipping Address */}
          <section className="rounded-3xl border border-[#241A12]/10 bg-[#FCF9F2] p-6 sm:p-8 shadow-xs space-y-5">
            <div className="flex items-center gap-2.5">
              <Truck className="h-5 w-5 text-[#C98A1A]" />
              <h2 className="font-display text-xl font-bold text-[#241A12]">
                {t.checkout.shippingSection}
              </h2>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-[#241A12] mb-1.5">
                  {t.checkout.fullName} *
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3.5 py-2.5 text-sm focus:border-[#C98A1A] focus-visible:ring-2 focus-visible:ring-[#C98A1A]/40 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#241A12] mb-1.5">
                  {t.checkout.phone} *
                </label>
                <input
                  type="tel"
                  required
                  minLength={6}
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3.5 py-2.5 text-sm focus:border-[#C98A1A] focus-visible:ring-2 focus-visible:ring-[#C98A1A]/40 focus:outline-none"
                />
              </div>

              {currency === 'EGP' ? (
                <div>
                  <label className="block text-xs font-semibold text-[#241A12] mb-1.5">
                    {t.checkout.governorate} *
                  </label>
                  <select
                    value={governorate}
                    onChange={(e) => setGovernorate(e.target.value)}
                    className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3.5 py-2.5 text-sm focus:border-[#C98A1A] focus-visible:ring-2 focus-visible:ring-[#C98A1A]/40 focus:outline-none"
                  >
                    {EGYPT_GOVERNORATES.map((gov) => (
                      <option key={gov.value} value={gov.value}>
                        {lang === 'ar' ? gov.labelAr : gov.labelEn}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-semibold text-[#241A12] mb-1.5">
                    {t.checkout.country} *
                  </label>
                  <input
                    type="text"
                    required
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3.5 py-2.5 text-sm focus:border-[#C98A1A] focus-visible:ring-2 focus-visible:ring-[#C98A1A]/40 focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-[#241A12] mb-1.5">
                  {t.checkout.city}
                </label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3.5 py-2.5 text-sm focus:border-[#C98A1A] focus-visible:ring-2 focus-visible:ring-[#C98A1A]/40 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#241A12] mb-1.5">
                  {t.checkout.street} *
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3.5 py-2.5 text-sm focus:border-[#C98A1A] focus-visible:ring-2 focus-visible:ring-[#C98A1A]/40 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#241A12] mb-1.5">
                  {t.checkout.apartment}
                </label>
                <input
                  type="text"
                  value={apartment}
                  onChange={(e) => setApartment(e.target.value)}
                  className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3.5 py-2.5 text-sm focus:border-[#C98A1A] focus-visible:ring-2 focus-visible:ring-[#C98A1A]/40 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#241A12] mb-1.5">
                  {t.checkout.notes}
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3.5 py-2.5 text-sm focus:border-[#C98A1A] focus-visible:ring-2 focus-visible:ring-[#C98A1A]/40 focus:outline-none"
                />
              </div>
            </div>
          </section>

          {/* 2. Optional Order Add-ons */}
          <section className="rounded-3xl border border-[#241A12]/10 bg-[#FCF9F2] p-6 sm:p-8 shadow-xs space-y-5">
            <div className="flex items-center gap-2.5">
              <Sparkles className="h-5 w-5 text-[#C98A1A]" />
              <h2 className="font-display text-xl font-bold text-[#241A12]">
                {t.checkout.addonsSection}
              </h2>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {[
                {
                  key: 'expressDelivery' as const,
                  title: t.checkout.expressTitle,
                  desc: t.checkout.expressDesc,
                  fee: addonsFees.express,
                  icon: Zap,
                  accent: 'text-[#9E650D]',
                },
                {
                  key: 'luxuryGiftBox' as const,
                  title: t.checkout.giftBoxTitle,
                  desc: t.checkout.giftBoxDesc,
                  fee: addonsFees.giftBox,
                  icon: Gift,
                  accent: 'text-[#241A12]',
                },
                {
                  key: 'oliveWoodDipper' as const,
                  title: t.checkout.dipperTitle,
                  desc: t.checkout.dipperDesc,
                  fee: addonsFees.dipper,
                  icon: Sparkles,
                  accent: 'text-[#4F6346]',
                },
              ].map((addon) => {
                const Icon = addon.icon;
                const checked = addons[addon.key];
                return (
                  <label
                    key={addon.key}
                    className={`flex items-start gap-3 rounded-2xl border p-4 transition-colors cursor-pointer ${
                      checked
                        ? 'border-[#C98A1A] bg-[#F4ECDD]/80 shadow-xs'
                        : 'border-[#241A12]/12 bg-white hover:border-[#C98A1A]/50'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) =>
                        setAddons((prev) => ({ ...prev, [addon.key]: e.target.checked }))
                      }
                      className="mt-1 h-4 w-4 accent-[#C98A1A]"
                    />
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#241A12]">
                          <Icon className={`h-3.5 w-3.5 ${addon.accent}`} />
                          {addon.title}
                        </span>
                        <span className="text-xs font-bold text-[#9E650D]">
                          +{formatMoney(addon.fee, currency, lang)}
                        </span>
                      </div>
                      <p className="text-[11px] leading-relaxed text-[#6B5848]">{addon.desc}</p>
                    </div>
                  </label>
                );
              })}
            </div>
          </section>

          {/* 3. Currency-Aware Payment Methods */}
          <section className="rounded-3xl border border-[#241A12]/10 bg-[#FCF9F2] p-6 sm:p-8 shadow-xs space-y-5">
            <div className="space-y-1">
              <div className="flex items-center gap-2.5">
                <Wallet className="h-5 w-5 text-[#C98A1A]" />
                <h2 className="font-display text-xl font-bold text-[#241A12]">
                  {t.checkout.paymentSection}
                </h2>
              </div>
              <p className="text-xs text-[#6B5848]">
                {currency === 'USD' ? t.checkout.usdOnlyNote : t.checkout.egpOnlyNote}
              </p>
            </div>

            {currency === 'EGP' ? (
              <div className="grid gap-3 sm:grid-cols-2">
                {p?.vodafoneCash.enabled !== false && (
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('vodafone_cash')}
                    className={`flex items-center justify-between rounded-2xl border p-4 text-start transition-colors cursor-pointer ${
                      paymentMethod === 'vodafone_cash'
                        ? 'border-[#E60000] bg-[#E60000]/5 ring-1 ring-[#E60000]'
                        : 'border-[#241A12]/12 bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#E60000] text-white">
                        <Smartphone className="h-4 w-4" />
                      </span>
                      <span className="text-xs font-bold text-[#241A12]">
                        {t.checkout.methods.vodafone_cash}
                      </span>
                    </div>
                  </button>
                )}

                {p?.ewallets.enabled !== false && (
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('ewallet')}
                    className={`flex items-center justify-between rounded-2xl border p-4 text-start transition-colors cursor-pointer ${
                      paymentMethod === 'ewallet'
                        ? 'border-[#D97706] bg-[#D97706]/8 ring-1 ring-[#D97706]'
                        : 'border-[#241A12]/12 bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#D97706] text-white">
                        <Wallet className="h-4 w-4" />
                      </span>
                      <span className="text-xs font-bold text-[#241A12]">
                        {t.checkout.methods.ewallet}
                      </span>
                    </div>
                  </button>
                )}

                {p?.instapay.enabled !== false && (
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('instapay')}
                    className={`flex items-center justify-between rounded-2xl border p-4 text-start transition-colors cursor-pointer ${
                      paymentMethod === 'instapay'
                        ? 'border-[#5F259F] bg-[#5F259F]/6 ring-1 ring-[#5F259F]'
                        : 'border-[#241A12]/12 bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#5F259F] text-white font-bold text-xs">
                        IP
                      </span>
                      <span className="text-xs font-bold text-[#241A12]">
                        {t.checkout.methods.instapay}
                      </span>
                    </div>
                  </button>
                )}

                {p?.localBank.enabled !== false && (
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('bank_transfer')}
                    className={`flex items-center justify-between rounded-2xl border p-4 text-start transition-colors cursor-pointer ${
                      paymentMethod === 'bank_transfer'
                        ? 'border-[#1D4ED8] bg-[#1D4ED8]/6 ring-1 ring-[#1D4ED8]'
                        : 'border-[#241A12]/12 bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#1D4ED8] text-white">
                        <Building2 className="h-4 w-4" />
                      </span>
                      <span className="text-xs font-bold text-[#241A12]">
                        {t.checkout.methods.bank_transfer}
                      </span>
                    </div>
                  </button>
                )}

                {p?.cod.enabled !== false && (
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('cod')}
                    className={`sm:col-span-2 flex items-center justify-between rounded-2xl border p-4 text-start transition-colors cursor-pointer ${
                      paymentMethod === 'cod'
                        ? 'border-[#4F6346] bg-[#4F6346]/8 ring-1 ring-[#4F6346]'
                        : 'border-[#241A12]/12 bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#4F6346] text-white">
                        <ShieldCheck className="h-4 w-4" />
                      </span>
                      <span className="text-xs font-bold text-[#241A12]">
                        {t.checkout.methods.cod}
                      </span>
                    </div>
                  </button>
                )}
              </div>
            ) : (
              <div className="rounded-2xl border border-[#1D4ED8] bg-[#1D4ED8]/5 p-4">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#1D4ED8] text-white">
                    <Building2 className="h-4 w-4" />
                  </span>
                  <span className="text-sm font-bold text-[#241A12]">
                    {t.checkout.methods.intl_bank_transfer}
                  </span>
                </div>
              </div>
            )}

            {/* Dynamic Payment Instructions & GridFS Receipt Upload */}
            <div className="rounded-2xl border border-[#241A12]/12 bg-[#F4ECDD]/60 p-5 space-y-4">
              {paymentMethod === 'vodafone_cash' && p?.vodafoneCash && (
                <div className="space-y-1.5 text-xs text-[#241A12]">
                  <p className="font-bold">
                    {lang === 'ar' ? 'رقم فودافون كاش:' : 'Vodafone Cash Number:'}{' '}
                    <span dir="ltr" className="font-mono text-sm text-[#E60000]">
                      {p.vodafoneCash.number}
                    </span>
                  </p>
                  <p className="text-[#6B5848]">
                    {lang === 'ar' ? p.vodafoneCash.instructionsAr : p.vodafoneCash.instructionsEn}
                  </p>
                </div>
              )}

              {paymentMethod === 'ewallet' && p?.ewallets && (
                <div className="space-y-1.5 text-xs text-[#241A12]">
                  <p className="font-bold">
                    {lang === 'ar' ? p.ewallets.providerNoteAr : p.ewallets.providerNoteEn} —{' '}
                    <span dir="ltr" className="font-mono text-sm text-[#9E650D]">
                      {p.ewallets.number}
                    </span>
                  </p>
                  <p className="text-[#6B5848]">
                    {lang === 'ar' ? p.ewallets.instructionsAr : p.ewallets.instructionsEn}
                  </p>
                </div>
              )}

              {paymentMethod === 'instapay' && p?.instapay && (
                <div className="space-y-1.5 text-xs text-[#241A12]">
                  <p className="font-bold">
                    {lang === 'ar' ? 'عنوان InstaPay:' : 'InstaPay Handle:'}{' '}
                    <span dir="ltr" className="font-mono text-sm text-[#5F259F]">
                      {p.instapay.handle}
                    </span>
                  </p>
                  <p className="text-[#6B5848]">
                    {lang === 'ar' ? p.instapay.instructionsAr : p.instapay.instructionsEn}
                  </p>
                </div>
              )}

              {paymentMethod === 'bank_transfer' && p?.localBank && (
                <div className="space-y-1 text-xs text-[#241A12]">
                  <p className="font-bold">
                    {lang === 'ar' ? p.localBank.bankNameAr : p.localBank.bankNameEn}
                  </p>
                  <p>
                    {lang === 'ar' ? 'اسم الحساب:' : 'Account Name:'} {p.localBank.accountName}
                  </p>
                  <p>
                    {lang === 'ar' ? 'رقم الحساب:' : 'Account #:'}{' '}
                    <span dir="ltr" className="font-mono font-bold text-[#1D4ED8]">
                      {p.localBank.accountNumber}
                    </span>
                  </p>
                  {p.localBank.iban && (
                    <p>
                      IBAN:{' '}
                      <span dir="ltr" className="font-mono font-semibold">
                        {p.localBank.iban}
                      </span>
                    </p>
                  )}
                </div>
              )}

              {paymentMethod === 'intl_bank_transfer' && p?.intlBank && (
                <div className="space-y-1 text-xs text-[#241A12]">
                  <p className="font-bold">{p.intlBank.bankName}</p>
                  <p>Beneficiary: {p.intlBank.accountName}</p>
                  <p>
                    IBAN:{' '}
                    <span dir="ltr" className="font-mono font-bold text-[#1D4ED8]">
                      {p.intlBank.iban}
                    </span>
                  </p>
                  <p>
                    SWIFT / BIC:{' '}
                    <span dir="ltr" className="font-mono font-bold text-[#1D4ED8]">
                      {p.intlBank.swift}
                    </span>
                  </p>
                </div>
              )}

              {paymentMethod === 'cod' && p?.cod && (
                <p className="text-xs text-[#241A12]">
                  {lang === 'ar' ? p.cod.instructionsAr : p.cod.instructionsEn}
                </p>
              )}

              {paymentMethod !== 'cod' && (
                <div className="space-y-3 border-t border-[#241A12]/10 pt-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#241A12] mb-1.5">
                      {t.checkout.uploadReceipt}
                    </label>
                    <label className="flex items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[#C98A1A]/50 bg-white px-4 py-3 text-xs font-semibold text-[#9E650D] cursor-pointer hover:bg-[#FCF9F2]">
                      <Upload className="h-4 w-4" />
                      <span>
                        {uploadingReceipt
                          ? '...'
                          : paymentProofUrl
                          ? `${t.checkout.receiptUploaded} ✓`
                          : t.checkout.uploadReceipt}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) handleReceiptUpload(f);
                        }}
                      />
                    </label>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#241A12] mb-1.5">
                      {t.checkout.paymentReference}
                    </label>
                    <input
                      type="text"
                      value={paymentReference}
                      onChange={(e) => setPaymentReference(e.target.value)}
                      className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3.5 py-2 text-sm focus:border-[#C98A1A] focus-visible:ring-2 focus-visible:ring-[#C98A1A]/40 focus:outline-none"
                    />
                  </div>
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Right Summary Panel */}
        <aside className="lg:col-span-4 sticky top-24 rounded-3xl border border-[#C98A1A]/35 bg-[#F4ECDD]/80 p-6 space-y-5 shadow-sm">
          <h2 className="font-display text-xl font-bold text-[#241A12]">
            {t.checkout.summaryTitle}
          </h2>

          <div className="max-h-64 overflow-y-auto space-y-3 border-b border-[#241A12]/10 pb-4">
            {cart.map((item) => {
              const unit = currency === 'USD' ? item.priceUsd : item.priceEgp;
              return (
                <div key={item.key} className="flex items-center justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <div className="font-semibold text-[#241A12] truncate">
                      {lang === 'ar' ? item.nameAr : item.nameEn}
                    </div>
                    <div className="text-[#6B5848]">
                      {lang === 'ar' ? item.variantLabelAr : item.variantLabelEn} × {item.quantity}
                    </div>
                  </div>
                  <span className="shrink-0 font-bold text-[#241A12]">
                    {formatMoney(unit * item.quantity, currency, lang)}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Coupon Box */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-[#241A12]">
              {t.checkout.couponLabel}
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Tag className="pointer-events-none absolute top-1/2 start-3 -translate-y-1/2 h-3.5 w-3.5 text-[#9E650D]" />
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  className="w-full rounded-xl border border-[#241A12]/15 bg-white py-2 ps-8 pe-3 text-xs uppercase focus:border-[#C98A1A] focus-visible:ring-2 focus-visible:ring-[#C98A1A]/40 focus:outline-none"
                />
              </div>
              <button
                type="button"
                onClick={handleApplyCoupon}
                className="rounded-xl bg-gradient-to-r from-[#B87308] to-[#DF961C] px-4 py-2 text-xs font-semibold text-[#FCF9F2] shadow-xs hover:from-[#9E650D] hover:to-[#C98A1A] cursor-pointer"
              >
                {t.checkout.applyCoupon}
              </button>
            </div>
          </div>

          <div className="space-y-2 border-t border-[#241A12]/10 pt-4 text-sm">
            <div className="flex justify-between">
              <span className="text-[#6B5848]">{t.cart.subtotal}</span>
              <span className="font-semibold">{formatMoney(cartSubtotal, currency, lang)}</span>
            </div>

            {discountTotal > 0 && (
              <div className="flex justify-between text-[#4F6346] font-semibold">
                <span>
                  {t.checkout.discount} {discountLabel ? `(${discountLabel})` : ''}
                </span>
                <span>-{formatMoney(discountTotal, currency, lang)}</span>
              </div>
            )}

            {addonsTotal > 0 && (
              <div className="flex justify-between">
                <span className="text-[#6B5848]">{t.checkout.addons}</span>
                <span className="font-semibold">{formatMoney(addonsTotal, currency, lang)}</span>
              </div>
            )}

            <div className="flex justify-between">
              <span className="text-[#6B5848]">{t.checkout.shipping}</span>
              <span className="font-semibold">{formatMoney(shippingFee, currency, lang)}</span>
            </div>

            <div className="flex justify-between border-t border-[#241A12]/15 pt-3 text-base font-bold text-[#241A12]">
              <span>{t.checkout.total}</span>
              <span className="text-lg text-[#9E650D]">{formatMoney(grandTotal, currency, lang)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-gradient-to-r from-[#B87308] via-[#C98A1A] to-[#DF961C] py-3.5 text-sm font-semibold text-[#FCF9F2] shadow-md shadow-[#C98A1A]/25 hover:from-[#9E650D] hover:to-[#B87308] transition-colors disabled:opacity-60 cursor-pointer"
          >
            {submitting ? t.checkout.placingOrder : t.checkout.placeOrder}
          </button>
        </aside>
      </form>
    </div>
  );
};
