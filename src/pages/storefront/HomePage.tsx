import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  CreditCard,
  Hexagon,
  Search,
  ShieldCheck,
  Sparkles,
  Truck,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Product } from '../../types';
import { formatMoney } from '../../utils/currency';
import { CursorAmbientGlow } from '../../components/animations/CursorAmbientGlow';
import { HoneyDripReveal } from '../../components/animations/HoneyDripReveal';
import { ScrollReveal, StaggerItem } from '../../components/animations/ScrollReveal';
import { BestSellersStrip } from '../../components/storefront/BestSellersStrip';
import { ProductCard } from '../../components/storefront/ProductCard';
import { ProductQuickModal } from '../../components/storefront/ProductQuickModal';

export const HomePage: React.FC = () => {
  const { lang, currency, t, categories, products, catalogLoading, catalogError } = useApp();
  const prefersReduced = useReducedMotion();

  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'featured' | 'price_asc' | 'price_desc'>('featured');
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  const ArrowIcon = lang === 'ar' ? ArrowLeft : ArrowRight;

  // Pick 3 showcase hero jars from real catalog
  const heroJars = useMemo(() => {
    const preferredSlugs = [
      'egyptian-royal-sidr',
      'royal-hadrami-sidr-yemeni',
      'honey-with-nuts-jar',
    ];
    const picked = preferredSlugs
      .map((s) => products.find((p) => p.slug === s))
      .filter((p): p is Product => Boolean(p));
    return picked.length > 0 ? picked : products.slice(0, 3);
  }, [products]);

  const filteredProducts = useMemo(() => {
    let list = [...products];

    if (selectedCategory !== 'all') {
      list = list.filter(
        (p) =>
          p.categorySlug === selectedCategory ||
          p.extraCategorySlugs?.includes(selectedCategory)
      );
    }

    if (inStockOnly) {
      list = list.filter((p) => p.variants.some((v) => v.stock > 0));
    }

    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.nameAr.toLowerCase().includes(q) ||
          p.nameEn.toLowerCase().includes(q) ||
          p.shortDescAr.toLowerCase().includes(q) ||
          p.shortDescEn.toLowerCase().includes(q) ||
          p.originAr.toLowerCase().includes(q) ||
          p.originEn.toLowerCase().includes(q)
      );
    }

    if (sortBy === 'price_asc') {
      list.sort((a, b) => {
        const minA = Math.min(...a.variants.map((v) => (currency === 'USD' ? v.priceUsd : v.priceEgp)));
        const minB = Math.min(...b.variants.map((v) => (currency === 'USD' ? v.priceUsd : v.priceEgp)));
        return minA - minB;
      });
    } else if (sortBy === 'price_desc') {
      list.sort((a, b) => {
        const minA = Math.min(...a.variants.map((v) => (currency === 'USD' ? v.priceUsd : v.priceEgp)));
        const minB = Math.min(...b.variants.map((v) => (currency === 'USD' ? v.priceUsd : v.priceEgp)));
        return minB - minA;
      });
    }

    return list;
  }, [products, selectedCategory, inStockOnly, searchQuery, sortBy, currency]);

  const displayedProducts =
    selectedCategory === 'all' && !searchQuery.trim()
      ? filteredProducts.slice(0, 15)
      : filteredProducts;

  return (
    <div className="relative z-10">
      {/* === HERO SECTION WITH BEIGE LINEN GRADIENT, HONEY DRIP & CURSOR GLOW === */}
      <CursorAmbientGlow className="relative overflow-hidden bg-gradient-to-b from-[#FCF9F2] via-[#FCF9F2] to-[#F4ECDD]/65">
        <HoneyDripReveal />

        <div className="mx-auto max-w-7xl px-4 pt-10 pb-12 sm:px-6 sm:pt-18 sm:pb-20 lg:px-8">
          <div className="grid gap-8 sm:gap-10 lg:grid-cols-12 items-center">
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6 min-w-0 space-y-5 sm:space-y-6"
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-[#C98A1A]/35 bg-[#F4ECDD]/90 px-3.5 py-1.5 text-xs font-semibold text-[#9E650D]">
                <Hexagon className="h-3.5 w-3.5 fill-[#C98A1A]/25 text-[#C98A1A]" />
                <span>{t.hero.eyebrow}</span>
              </div>

              <h1 className="font-display text-3xl sm:text-5xl lg:text-[52px] font-bold leading-[1.18] text-[#241A12]">
                {t.hero.headline}
              </h1>

              <p className="text-base sm:text-lg leading-relaxed text-[#6B5848] max-w-xl">
                {t.hero.subheadline}
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <a
                  href="#collection"
                  className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#B87308] via-[#C98A1A] to-[#DF961C] px-7 py-3.5 text-sm font-semibold text-[#FCF9F2] shadow-lg shadow-[#C98A1A]/30 hover:from-[#9E650D] hover:to-[#B87308] transition-colors"
                >
                  <span>{t.hero.ctaPrimary}</span>
                  <ArrowIcon className="h-4 w-4 text-[#FFF4D2]" />
                </a>
                <Link
                  to="/shop"
                  className="inline-flex items-center gap-2 rounded-2xl border border-[#C98A1A]/55 bg-[#FCF9F2] px-6 py-3.5 text-sm font-semibold text-[#9E650D] hover:bg-[#C98A1A]/10 transition-colors"
                >
                  <span>{t.nav.shop}</span>
                  <ArrowIcon className="h-4 w-4 text-[#C98A1A]" />
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-[#241A12]/10">
                <div className="flex items-center gap-2 text-xs font-medium text-[#241A12]">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-[#4F6346]" />
                  <span>{t.hero.purityGuarantee}</span>
                </div>
                <div className="flex items-center gap-2 text-xs font-medium text-[#241A12]">
                  <Truck className="h-4 w-4 shrink-0 text-[#9E650D]" />
                  <span>{t.hero.egyptDelivery}</span>
                </div>
                <div className="flex items-center gap-2 text-xs font-medium text-[#241A12]">
                  <Clock className="h-4 w-4 shrink-0 text-[#C98A1A]" />
                  <span>{t.hero.support247}</span>
                </div>
              </div>
            </motion.div>

            {/* Hero Showcase Jars */}
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.72, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6 min-w-0"
            >
              <div className="relative grid grid-cols-12 gap-2.5 sm:gap-4 items-center">
                {heroJars[0] && (
                  <Link
                    to={`/product/${heroJars[0].slug}`}
                    className="olivia-card-sheen col-span-7 min-w-0 group relative overflow-hidden rounded-2xl sm:rounded-3xl border border-[#C98A1A]/30 bg-white p-2 pb-16 sm:p-3 sm:pb-24 shadow-xl aspect-square"
                  >
                    <img
                      src={heroJars[0].images[0]}
                      alt={lang === 'ar' ? heroJars[0].nameAr : heroJars[0].nameEn}
                      className="h-full w-full object-contain"
                    />
                    <div className="absolute inset-x-2 bottom-2 sm:inset-x-3 sm:bottom-3 rounded-xl sm:rounded-2xl border border-[#241A12]/10 bg-[#FCF9F2]/95 p-2 sm:p-3 backdrop-blur-md shadow-sm">
                      <div className="text-[10px] sm:text-[11px] font-semibold text-[#4F6346] truncate">
                        {lang === 'ar' ? heroJars[0].originAr : heroJars[0].originEn}
                      </div>
                      <div className="font-display text-xs sm:text-base font-bold text-[#241A12] truncate">
                        {lang === 'ar' ? heroJars[0].nameAr : heroJars[0].nameEn}
                      </div>
                      <div className="text-[11px] sm:text-xs font-bold text-[#9E650D] mt-0.5">
                        {formatMoney(
                          currency === 'USD'
                            ? heroJars[0].variants[0].priceUsd
                            : heroJars[0].variants[0].priceEgp,
                          currency,
                          lang
                        )}
                      </div>
                    </div>
                  </Link>
                )}

                <div className="col-span-5 min-w-0 flex flex-col gap-2.5 sm:gap-4">
                  {heroJars.slice(1, 3).map((jar) => (
                    <Link
                      key={jar._id}
                      to={`/product/${jar.slug}`}
                      className="olivia-card-sheen min-w-0 group relative overflow-hidden rounded-2xl sm:rounded-3xl border border-[#241A12]/12 bg-white p-1.5 pb-12 sm:p-2 sm:pb-16 shadow-md aspect-square"
                    >
                      <img
                        src={jar.images[0]}
                        alt={lang === 'ar' ? jar.nameAr : jar.nameEn}
                        className="h-full w-full object-contain"
                      />
                      <div className="absolute inset-x-1.5 bottom-1.5 sm:inset-x-2.5 sm:bottom-2.5 rounded-lg sm:rounded-xl bg-[#241A12]/82 px-2 py-1.5 sm:px-3 sm:py-2 text-[#FCF9F2] backdrop-blur-sm">
                        <div className="text-[10px] sm:text-xs font-semibold truncate">
                          {lang === 'ar' ? jar.nameAr : jar.nameEn}
                        </div>
                        <div className="text-[10px] sm:text-[11px] text-[#E5B85C] font-bold">
                          {formatMoney(
                            currency === 'USD'
                              ? jar.variants[0].priceUsd
                              : jar.variants[0].priceEgp,
                            currency,
                            lang
                          )}
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </CursorAmbientGlow>

      {/* === 100% FULL-WIDTH AUTO-ROTATING BEST SELLERS STRIP === */}
      <BestSellersStrip />

      {/* === CATEGORIES STRIP (Staggered Reveal One by One) === */}
      <section className="relative z-10 py-10 bg-[#FCF9F2]/85">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
            {categories.map((cat, idx) => {
              const active = selectedCategory === cat.slug;
              return (
                <StaggerItem key={cat._id} index={idx} columns={8}>
                  <a
                    href="#collection"
                    onClick={() => setSelectedCategory(cat.slug)}
                    className={`group flex h-full flex-col items-center text-center rounded-2xl border p-3 transition-colors ${
                      active
                        ? 'border-[#C98A1A] bg-[#F4ECDD] shadow-sm'
                        : 'border-[#241A12]/10 bg-[#FCF9F2] hover:border-[#C98A1A]/50 hover:bg-[#F4ECDD]/50'
                    }`}
                  >
                    <div className="mb-2 h-14 w-14 overflow-hidden rounded-full border border-[#C98A1A]/30 bg-white p-0.5">
                      {cat.image ? (
                        <img
                          src={cat.image}
                          alt={lang === 'ar' ? cat.nameAr : cat.nameEn}
                          loading="lazy"
                          className="h-full w-full rounded-full object-contain"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-[#9E650D]">
                          <Sparkles className="h-5 w-5" />
                        </div>
                      )}
                    </div>
                    <span className="text-xs font-bold text-[#241A12] leading-tight">
                      {lang === 'ar' ? cat.nameAr : cat.nameEn}
                    </span>
                  </a>
                </StaggerItem>
              );
            })}
          </div>
        </div>
      </section>

      {/* === PRODUCTS DISCOVERY SECTION (Staggered One-by-One Scroll Reveal) === */}
      <CursorAmbientGlow className="py-12 sm:py-16 bg-[#FCF9F2]/80">
        <section id="collection" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ScrollReveal>
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
              <div className="space-y-2">
                <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#241A12]">
                  {t.discovery.title}
                </h2>
                <p className="text-sm text-[#6B5848]">{t.discovery.subtitle}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                <div className="relative w-full sm:w-64 min-w-0">
                  <Search className="pointer-events-none absolute top-1/2 start-3 -translate-y-1/2 h-4 w-4 text-[#6B5848]" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t.discovery.searchPlaceholder}
                    className="w-full rounded-xl border border-[#241A12]/15 bg-white py-2.5 ps-9 pe-3 text-xs text-[#241A12] focus:border-[#C98A1A] focus-visible:ring-2 focus-visible:ring-[#C98A1A]/40 focus:outline-none"
                  />
                </div>

                <select
                  value={sortBy}
                  onChange={(e) =>
                    setSortBy(e.target.value as 'featured' | 'price_asc' | 'price_desc')
                  }
                  aria-label="Sort products"
                  className="flex-1 sm:flex-initial min-w-0 rounded-xl border border-[#241A12]/15 bg-white px-3 py-2.5 text-xs font-medium text-[#241A12] focus:border-[#C98A1A] focus-visible:ring-2 focus-visible:ring-[#C98A1A]/40 focus:outline-none"
                >
                  <option value="featured">{t.discovery.sortFeatured}</option>
                  <option value="price_asc">{t.discovery.sortPriceAsc}</option>
                  <option value="price_desc">{t.discovery.sortPriceDesc}</option>
                </select>

                <label className="inline-flex items-center gap-2 rounded-xl border border-[#241A12]/12 bg-[#F4ECDD]/60 px-3 py-2.5 text-xs font-medium text-[#241A12] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={inStockOnly}
                    onChange={(e) => setInStockOnly(e.target.checked)}
                    className="h-3.5 w-3.5 accent-[#C98A1A]"
                  />
                  <span>{t.discovery.inStockOnly}</span>
                </label>
              </div>
            </div>

            {/* Category Tabs */}
            <div className="flex flex-wrap gap-2 mb-8 pb-3 border-b border-[#241A12]/8">
              <button
                type="button"
                onClick={() => setSelectedCategory('all')}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  selectedCategory === 'all'
                    ? 'bg-gradient-to-r from-[#B87308] to-[#DF961C] text-[#FCF9F2] shadow-sm shadow-[#C98A1A]/25'
                    : 'border border-[#C98A1A]/25 bg-[#F4ECDD]/65 text-[#6B5848] hover:border-[#C98A1A] hover:text-[#9E650D]'
                }`}
              >
                {t.discovery.all} ({products.length})
              </button>
              {categories.map((cat) => (
                <button
                  key={cat._id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.slug)}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    selectedCategory === cat.slug
                      ? 'bg-gradient-to-r from-[#B87308] to-[#DF961C] text-[#FCF9F2] shadow-sm shadow-[#C98A1A]/25'
                      : 'border border-[#C98A1A]/25 bg-[#F4ECDD]/65 text-[#6B5848] hover:border-[#C98A1A] hover:text-[#9E650D]'
                  }`}
                >
                  {lang === 'ar' ? cat.nameAr : cat.nameEn}
                </button>
              ))}
            </div>
          </ScrollReveal>

          {catalogLoading ? (
            <div className="grid gap-4 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {Array.from({ length: 10 }).map((_, i) => (
                <div
                  key={i}
                  className="h-72 animate-pulse rounded-2xl border border-[#241A12]/10 bg-[#F4ECDD]/60"
                />
              ))}
            </div>
          ) : catalogError ? (
            <div className="rounded-3xl border border-[#C98A1A]/35 bg-[#F4ECDD]/70 p-10 text-center space-y-2">
              <p className="font-display text-xl font-bold text-[#241A12]">
                {lang === 'ar'
                  ? 'بانتظار الاتصال بقاعدة البيانات (MongoDB)'
                  : 'Waiting for MongoDB Connection'}
              </p>
              <p className="text-xs text-[#6B5848]">
                {lang === 'ar'
                  ? 'قم بإضافة رابط MongoDB Atlas في ملف server/.env ثم شغّل npm run seed لتحميل المنتجات.'
                  : 'Add your MongoDB Atlas URI in server/.env and run npm run seed to load products.'}
              </p>
            </div>
          ) : displayedProducts.length === 0 ? (
            <div className="rounded-3xl border border-[#241A12]/10 bg-[#F4ECDD]/50 p-12 text-center space-y-3">
              <p className="font-display text-xl font-bold text-[#241A12]">
                {lang === 'ar' ? 'لا توجد منتجات مطابقة' : 'No products found'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('all');
                  setSearchQuery('');
                  setInStockOnly(false);
                }}
                className="rounded-xl bg-gradient-to-r from-[#B87308] to-[#DF961C] px-5 py-2.5 text-xs font-semibold text-[#FCF9F2] shadow-xs cursor-pointer"
              >
                {lang === 'ar' ? 'عرض جميع المنتجات' : 'Show All Products'}
              </button>
            </div>
          ) : (
            <>
              <div className="grid gap-4 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                {displayedProducts.map((product, index) => (
                  <StaggerItem
                    key={`${selectedCategory}-${product._id}`}
                    index={index}
                    columns={5}
                  >
                    <ProductCard
                      product={product}
                      onQuickView={setQuickViewProduct}
                    />
                  </StaggerItem>
                ))}
              </div>

              {filteredProducts.length > displayedProducts.length && (
                <div className="mt-10 text-center">
                  <Link
                    to="/shop"
                    className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#B87308] via-[#C98A1A] to-[#DF961C] px-8 py-3.5 text-sm font-semibold text-[#FCF9F2] shadow-md shadow-[#C98A1A]/25 hover:from-[#9E650D] hover:to-[#B87308] transition-colors"
                  >
                    <span>
                      {lang === 'ar'
                        ? `عرض كل المنتجات (${filteredProducts.length})`
                        : `View All Products (${filteredProducts.length})`}
                    </span>
                    <ArrowIcon className="h-4 w-4 text-[#FFF4D2]" />
                  </Link>
                </div>
              )}
            </>
          )}
        </section>
      </CursorAmbientGlow>

      {/* === STORE FEATURE BOXES (Staggered One-by-One Reveal) === */}
      <section className="relative z-10 border-t border-[#241A12]/10 bg-[#F4ECDD]/70 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 md:grid-cols-3">
            {[
              {
                icon: Truck,
                iconBg: 'bg-[#C98A1A]/15 text-[#9E650D]',
                title: lang === 'ar' ? 'شحن لجميع المحافظات' : 'Nationwide Egypt Delivery',
                body:
                  lang === 'ar'
                    ? 'توصيل سريع إلى القاهرة والجيزة ووجه بحري ووجه قبلي وسيناء والمناطق الحدودية.'
                    : 'Reliable delivery across Cairo, Giza, Delta, Upper Egypt, and Sinai.',
              },
              {
                icon: Clock,
                iconBg: 'bg-[#4F6346]/15 text-[#4F6346]',
                title: lang === 'ar' ? 'للتواصل 24 ساعة / 7 أيام' : 'Available 24/7',
                body:
                  lang === 'ar'
                    ? 'فريق أوليفيا متاح للرد على استفساراتكم ومساعدتكم في اختيار المنتجات المناسبة عبر واتساب.'
                    : 'Our support team is ready to assist you any day via WhatsApp.',
              },
              {
                icon: CreditCard,
                iconBg: 'bg-[#C98A1A]/15 text-[#B87308]',
                title: lang === 'ar' ? 'جميع وسائل الدفع' : 'Flexible Payment Options',
                body:
                  lang === 'ar'
                    ? 'فودافون كاش - محافظ إلكترونية - إنستا باي - تحويل بنكي - أو الدفع عند الاستلام.'
                    : 'Vodafone Cash, Mobile Wallets, InstaPay, Bank Transfer, or Cash on Delivery.',
              },
            ].map((box, idx) => {
              const Icon = box.icon;
              return (
                <StaggerItem key={box.title} index={idx} columns={3}>
                  <div className="h-full rounded-3xl border border-[#C98A1A]/25 bg-[#FCF9F2] p-6 space-y-3">
                    <div className={`flex h-11 w-11 items-center justify-center rounded-2xl ${box.iconBg}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="font-display text-xl font-bold text-[#241A12]">
                      {box.title}
                    </h3>
                    <p className="text-xs sm:text-sm leading-relaxed text-[#6B5848]">
                      {box.body}
                    </p>
                  </div>
                </StaggerItem>
              );
            })}
          </div>
        </div>
      </section>

      <ProductQuickModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </div>
  );
};
