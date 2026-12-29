import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  Check,
  Droplet,
  Flower2,
  MapPin,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Upload,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { CartCustomFieldValue, Product } from '../../types';
import { formatMoney } from '../../utils/currency';

interface ProductDetailContentProps {
  product: Product;
  pairings?: Product[];
  onAdded?: () => void;
}

export const ProductDetailContent: React.FC<ProductDetailContentProps> = ({
  product,
  pairings = [],
  onAdded,
}) => {
  const { lang, currency, t, user, addToCart, setIsCartOpen, setIsAuthModalOpen, notify } =
    useApp();

  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [customValues, setCustomValues] = useState<Record<string, { value: string; fileUrl?: string }>>({});
  const [uploadingField, setUploadingField] = useState<string | null>(null);

  const activeVariant = product.variants[selectedVariantIdx] || product.variants[0];
  const isOut = !activeVariant || activeVariant.stock <= 0;
  const price = currency === 'USD' ? activeVariant.priceUsd : activeVariant.priceEgp;

  const name = lang === 'ar' ? product.nameAr : product.nameEn;
  const fullDesc = lang === 'ar' ? product.fullDescAr : product.fullDescEn;

  const handleFileUpload = async (fieldId: string, file: File) => {
    if (!user) {
      setIsAuthModalOpen(true);
      return;
    }
    setUploadingField(fieldId);
    try {
      const uploaded = await api.uploadFile(file, 'custom_field');
      setCustomValues((prev) => ({
        ...prev,
        [fieldId]: { value: uploaded.filename, fileUrl: uploaded.url },
      }));
      notify(lang === 'ar' ? 'تم رفع الملف' : 'File uploaded', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Upload failed', 'error');
    } finally {
      setUploadingField(null);
    }
  };

  const handleAdd = () => {
    if (isOut) return;

    // Validate required custom fields
    const compiledFields: CartCustomFieldValue[] = [];
    for (const cf of product.customFields || []) {
      const entry = customValues[cf.id];
      const val = entry?.value?.trim() || '';
      if (cf.required && !val) {
        notify(
          lang === 'ar'
            ? `يرجى إكمال الحقل المطلوب: ${cf.labelAr}`
            : `Please complete required field: ${cf.labelEn}`,
          'error'
        );
        return;
      }
      if (val) {
        compiledFields.push({
          fieldId: cf.id,
          labelAr: cf.labelAr,
          labelEn: cf.labelEn,
          value: val,
          fileUrl: entry?.fileUrl,
        });
      }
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
      quantity,
      customFieldValues: compiledFields,
    });

    notify(`${name} — ${t.product.added}`, 'success');
    onAdded?.();
    setIsCartOpen(true);
  };

  return (
    <div className="space-y-12">
      <div className="grid gap-8 lg:grid-cols-12 items-start">
        {/* Multi-Image Gallery */}
        <div className="lg:col-span-6 space-y-3">
          <div className="aspect-square overflow-hidden rounded-3xl border border-[#241A12]/10 bg-white p-3">
            {product.images[selectedImageIdx] ? (
              <img
                src={product.images[selectedImageIdx]}
                alt={name}
                className="h-full w-full object-contain"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-[#9E650D]">
                <Sparkles className="h-12 w-12" />
              </div>
            )}
          </div>

          {product.images.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {product.images.map((imgUrl, idx) => (
                <button
                  key={`${imgUrl}-${idx}`}
                  type="button"
                  onClick={() => setSelectedImageIdx(idx)}
                  className={`aspect-square overflow-hidden rounded-2xl border-2 transition-opacity cursor-pointer ${
                    idx === selectedImageIdx
                      ? 'border-[#C98A1A] shadow-sm'
                      : 'border-transparent opacity-75 hover:opacity-100'
                  }`}
                >
                  <img src={imgUrl} alt="" className="h-full w-full object-contain bg-white p-1" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info & Configuration */}
        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#4F6346]/12 px-3 py-1 text-xs font-semibold text-[#4F6346]">
                <ShieldCheck className="h-3.5 w-3.5" />
                {lang === 'ar' ? product.purityBadgeAr : product.purityBadgeEn}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#F4ECDD] px-3 py-1 text-xs font-medium text-[#6B5848]">
                <MapPin className="h-3.5 w-3.5 text-[#C98A1A]" />
                {lang === 'ar' ? product.originAr : product.originEn}
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#241A12]">
              {name}
            </h1>

            <p className="text-sm sm:text-base leading-relaxed text-[#6B5848]">{fullDesc}</p>

            {product.perGramNoteAr && (
              <div className="inline-flex items-center gap-2 rounded-xl border border-[#C98A1A]/30 bg-[#C98A1A]/10 px-3.5 py-2 text-xs font-semibold text-[#9E650D]">
                <Award className="h-4 w-4" />
                <span>{lang === 'ar' ? product.perGramNoteAr : product.perGramNoteEn}</span>
              </div>
            )}
          </div>

          {/* Price + Live Stock */}
          <div className="flex items-baseline justify-between rounded-2xl border border-[#241A12]/10 bg-[#F4ECDD]/50 px-5 py-4">
            <span className="text-3xl font-bold text-[#241A12]">
              {formatMoney(price, currency, lang)}
            </span>
            <span
              className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                isOut
                  ? 'text-red-700'
                  : activeVariant.stock <= 5
                  ? 'text-[#9E650D]'
                  : 'text-[#4F6346]'
              }`}
            >
              <Check className="h-3.5 w-3.5" />
              {isOut
                ? t.product.outOfStock
                : activeVariant.stock <= 5
                ? `${t.product.lowStock} (${activeVariant.stock})`
                : `${t.product.inStock} (${activeVariant.stock})`}
            </span>
          </div>

          {/* Variant Selector */}
          <div className="space-y-2.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#6B5848]">
              {t.product.selectSize}
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {product.variants.map((variant, idx) => {
                const selected = idx === selectedVariantIdx;
                const vPrice = currency === 'USD' ? variant.priceUsd : variant.priceEgp;
                return (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => {
                      setSelectedVariantIdx(idx);
                      setQuantity(1);
                    }}
                    className={`rounded-xl border p-3 text-start transition-colors cursor-pointer ${
                      selected
                        ? 'border-[#C98A1A] bg-[#C98A1A]/12 ring-1 ring-[#C98A1A]'
                        : 'border-[#241A12]/12 bg-white hover:border-[#C98A1A]/50'
                    }`}
                  >
                    <div className="text-xs font-bold text-[#241A12]">
                      {lang === 'ar' ? variant.labelAr : variant.labelEn}
                    </div>
                    <div className="mt-1 text-xs font-semibold text-[#9E650D]">
                      {formatMoney(vPrice, currency, lang)}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Dynamic Admin-Configured Custom Fields */}
          {product.customFields && product.customFields.length > 0 && (
            <div className="space-y-4 rounded-2xl border border-[#C98A1A]/25 bg-[#F4ECDD]/40 p-4 sm:p-5">
              <h3 className="font-display text-base font-bold text-[#241A12]">
                {t.product.customFieldsTitle}
              </h3>
              {product.customFields.map((cf) => {
                const fieldLabel = lang === 'ar' ? cf.labelAr : cf.labelEn;
                const val = customValues[cf.id]?.value || '';

                return (
                  <div key={cf.id} className="space-y-1.5">
                    <label className="block text-xs font-semibold text-[#241A12]">
                      {fieldLabel}{' '}
                      {cf.required && (
                        <span className="text-[#9E650D]">({t.product.requiredField})</span>
                      )}
                    </label>

                    {cf.type === 'text' && (
                      <input
                        type="text"
                        value={val}
                        onChange={(e) =>
                          setCustomValues((prev) => ({
                            ...prev,
                            [cf.id]: { value: e.target.value },
                          }))
                        }
                        className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3.5 py-2 text-sm focus:border-[#C98A1A] focus-visible:ring-2 focus-visible:ring-[#C98A1A]/40 focus:outline-none"
                      />
                    )}

                    {cf.type === 'textarea' && (
                      <textarea
                        rows={3}
                        value={val}
                        onChange={(e) =>
                          setCustomValues((prev) => ({
                            ...prev,
                            [cf.id]: { value: e.target.value },
                          }))
                        }
                        className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3.5 py-2 text-sm focus:border-[#C98A1A] focus-visible:ring-2 focus-visible:ring-[#C98A1A]/40 focus:outline-none"
                      />
                    )}

                    {cf.type === 'select' && (
                      <select
                        value={val}
                        onChange={(e) =>
                          setCustomValues((prev) => ({
                            ...prev,
                            [cf.id]: { value: e.target.value },
                          }))
                        }
                        className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3.5 py-2 text-sm focus:border-[#C98A1A] focus-visible:ring-2 focus-visible:ring-[#C98A1A]/40 focus:outline-none"
                      >
                        <option value="">--</option>
                        {cf.options?.map((opt) => {
                          const optLabel = lang === 'ar' ? opt.valueAr : opt.valueEn;
                          return (
                            <option key={optLabel} value={optLabel}>
                              {optLabel}
                            </option>
                          );
                        })}
                      </select>
                    )}

                    {cf.type === 'checkbox' && (
                      <label className="inline-flex items-center gap-2 text-xs text-[#241A12] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={val === 'Yes'}
                          onChange={(e) =>
                            setCustomValues((prev) => ({
                              ...prev,
                              [cf.id]: { value: e.target.checked ? 'Yes' : '' },
                            }))
                          }
                          className="h-4 w-4 accent-[#C98A1A]"
                        />
                        <span>{fieldLabel}</span>
                      </label>
                    )}

                    {cf.type === 'file' && (
                      <label className="flex items-center gap-2 rounded-xl border border-dashed border-[#C98A1A]/50 bg-white px-3.5 py-2.5 text-xs font-medium text-[#9E650D] cursor-pointer hover:bg-[#FCF9F2]">
                        <Upload className="h-4 w-4" />
                        <span>
                          {uploadingField === cf.id
                            ? '...'
                            : val || (lang === 'ar' ? 'اختر ملفًا' : 'Choose file')}
                        </span>
                        <input
                          type="file"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) handleFileUpload(cf.id, f);
                          }}
                        />
                      </label>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Quantity + Add to Bag */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <div className="inline-flex items-center rounded-xl border border-[#241A12]/15 bg-white">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="p-3 text-[#241A12] hover:bg-[#F4ECDD] cursor-pointer"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="px-4 text-sm font-bold">{quantity}</span>
              <button
                type="button"
                onClick={() =>
                  setQuantity((q) => Math.min(activeVariant?.stock || 99, q + 1))
                }
                className="p-3 text-[#241A12] hover:bg-[#F4ECDD] cursor-pointer"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              disabled={isOut}
              onClick={handleAdd}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#B87308] via-[#C98A1A] to-[#DF961C] px-6 py-3.5 text-sm font-semibold text-[#FCF9F2] shadow-md shadow-[#C98A1A]/25 hover:from-[#9E650D] hover:to-[#B87308] transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              <ShoppingBag className="h-4 w-4 text-[#FFF4D2]" />
              <span>{isOut ? t.product.outOfStock : t.product.addToCart}</span>
            </button>
          </div>

          {/* Tasting & Purity Breakdown Grid */}
          <div className="grid gap-3 sm:grid-cols-2 pt-2">
            <div className="rounded-2xl border border-[#241A12]/10 bg-[#FCF9F2] p-4 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#9E650D]">
                <Flower2 className="h-3.5 w-3.5" />
                <span>{t.product.floralSource}</span>
              </div>
              <p className="text-xs leading-relaxed text-[#241A12]">
                {lang === 'ar' ? product.floralSourceAr : product.floralSourceEn}
              </p>
            </div>

            <div className="rounded-2xl border border-[#241A12]/10 bg-[#FCF9F2] p-4 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#9E650D]">
                <Sparkles className="h-3.5 w-3.5" />
                <span>{t.product.tastingNotes}</span>
              </div>
              <p className="text-xs leading-relaxed text-[#241A12]">
                {lang === 'ar' ? product.tastingNotesAr : product.tastingNotesEn}
              </p>
            </div>

            <div className="rounded-2xl border border-[#241A12]/10 bg-[#FCF9F2] p-4 space-y-1">
              <div className="text-xs font-semibold text-[#9E650D]">
                {t.product.ingredients}
              </div>
              <p className="text-xs leading-relaxed text-[#241A12]">
                {lang === 'ar' ? product.ingredientsAr : product.ingredientsEn}
              </p>
            </div>

            <div className="rounded-2xl border border-[#241A12]/10 bg-[#FCF9F2] p-4 space-y-1">
              <div className="text-xs font-semibold text-[#9E650D]">
                {t.product.usageTips}
              </div>
              <p className="text-xs leading-relaxed text-[#241A12]">
                {lang === 'ar' ? product.usageTipsAr : product.usageTipsEn}
              </p>
            </div>
          </div>

          {/* Viscosity + Batch Certificate */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#F4ECDD]/60 px-4 py-3 text-xs text-[#6B5848]">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-[#241A12]">{t.product.viscosity}:</span>
              <span className="inline-flex items-center gap-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Droplet
                    key={i}
                    className={`h-3.5 w-3.5 ${
                      i < product.viscosityLevel
                        ? 'fill-[#C98A1A] text-[#C98A1A]'
                        : 'text-[#241A12]/20'
                    }`}
                  />
                ))}
              </span>
            </div>
            {product.batchCertificate && (
              <div>
                <span className="font-semibold text-[#241A12]">{t.product.batchCode}: </span>
                <span dir="ltr" className="font-mono text-[#9E650D]">
                  {product.batchCertificate}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Pairings Section */}
      {pairings.length > 0 && (
        <div className="border-t border-[#241A12]/10 pt-8">
          <h2 className="font-display text-2xl font-bold text-[#241A12] mb-5">
            {t.product.pairings}
          </h2>
          <div className="grid gap-4 sm:grid-cols-3">
            {pairings.map((pair) => {
              const v = pair.variants[0];
              const vPrice = currency === 'USD' ? v.priceUsd : v.priceEgp;
              return (
                <Link
                  key={pair._id}
                  to={`/product/${pair.slug}`}
                  className="flex items-center gap-3.5 rounded-2xl border border-[#241A12]/10 bg-[#FCF9F2] p-3 hover:border-[#C98A1A] transition-colors"
                >
                  <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-[#F4ECDD]">
                    {pair.images[0] && (
                      <img
                        src={pair.images[0]}
                        alt={lang === 'ar' ? pair.nameAr : pair.nameEn}
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-display text-sm font-bold text-[#241A12] truncate">
                      {lang === 'ar' ? pair.nameAr : pair.nameEn}
                    </h3>
                    <p className="text-xs font-semibold text-[#9E650D] mt-0.5">
                      {formatMoney(vPrice, currency, lang)}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
