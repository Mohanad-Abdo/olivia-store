import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Product } from '../../types';
import { CursorAmbientGlow } from '../../components/animations/CursorAmbientGlow';
import { ScrollReveal, StaggerItem } from '../../components/animations/ScrollReveal';
import { ProductCard } from '../../components/storefront/ProductCard';
import { ProductQuickModal } from '../../components/storefront/ProductQuickModal';

export const ShopPage: React.FC = () => {
  const { lang, currency, t, categories, products, catalogLoading, catalogError } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCat = searchParams.get('category') || 'all';

  const [selectedCategory, setSelectedCategory] = useState(initialCat);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBadge, setSelectedBadge] = useState('all');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'featured' | 'price_asc' | 'price_desc'>('featured');
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  useEffect(() => {
    const paramCat = searchParams.get('category') || 'all';
    setSelectedCategory(paramCat);
  }, [searchParams]);

  const selectCategory = (slug: string) => {
    setSelectedCategory(slug);
    if (slug === 'all') searchParams.delete('category');
    else searchParams.set('category', slug);
    setSearchParams(searchParams);
  };

  const filtered = useMemo(() => {
    let list = [...products];

    if (selectedCategory !== 'all') {
      list = list.filter(
        (p) =>
          p.categorySlug === selectedCategory ||
          p.extraCategorySlugs?.includes(selectedCategory)
      );
    }

    if (selectedBadge !== 'all') {
      list = list.filter((p) => p.badges.includes(selectedBadge));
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
          p.tastingNotesAr.toLowerCase().includes(q) ||
          p.tastingNotesEn.toLowerCase().includes(q)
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
  }, [products, selectedCategory, selectedBadge, inStockOnly, searchQuery, sortBy, currency]);

  return (
    <CursorAmbientGlow className="relative z-10 min-h-screen py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header */}
        <ScrollReveal>
          <div className="rounded-3xl border border-[#C98A1A]/25 bg-[#F4ECDD]/70 p-6 sm:p-10">
            <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#241A12]">
              {lang === 'ar' ? 'المتجر' : 'Shop'}
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-[#6B5848]">
              {t.discovery.subtitle}
            </p>
          </div>
        </ScrollReveal>

        {/* Filters */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            <div className="relative w-full sm:w-auto sm:flex-1 min-w-0">
              <Search className="pointer-events-none absolute top-1/2 start-3 -translate-y-1/2 h-4 w-4 text-[#6B5848]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.discovery.searchPlaceholder}
                className="w-full rounded-xl border border-[#241A12]/15 bg-white py-2.5 ps-9 pe-4 text-sm focus:border-[#C98A1A] focus-visible:ring-2 focus-visible:ring-[#C98A1A]/40 focus:outline-none"
              />
            </div>

            <select
              value={selectedBadge}
              onChange={(e) => setSelectedBadge(e.target.value)}
              aria-label="Badge filter"
              className="flex-1 sm:flex-initial min-w-0 rounded-xl border border-[#241A12]/15 bg-white px-3 py-2.5 text-xs font-semibold text-[#241A12]"
            >
              <option value="all">{lang === 'ar' ? 'كل التصنيفات' : 'All Badges'}</option>
              <option value="best_seller">{t.badges.best_seller}</option>
              <option value="raw_unfiltered">{t.badges.raw_unfiltered}</option>
              <option value="rare_reserve">{t.badges.rare_reserve}</option>
              <option value="new_harvest">{t.badges.new_harvest}</option>
              <option value="artisanal_roasted">{t.badges.artisanal_roasted}</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as 'featured' | 'price_asc' | 'price_desc')
              }
              aria-label="Sort"
              className="rounded-xl border border-[#241A12]/15 bg-white px-3.5 py-2.5 text-xs font-semibold text-[#241A12]"
            >
              <option value="featured">{t.discovery.sortFeatured}</option>
              <option value="price_asc">{t.discovery.sortPriceAsc}</option>
              <option value="price_desc">{t.discovery.sortPriceDesc}</option>
            </select>

            <label className="inline-flex items-center gap-2 rounded-xl border border-[#241A12]/15 bg-white px-3.5 py-2.5 text-xs font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                className="h-4 w-4 accent-[#C98A1A]"
              />
              <span>{t.discovery.inStockOnly}</span>
            </label>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => selectCategory('all')}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                selectedCategory === 'all'
                  ? 'bg-gradient-to-r from-[#B87308] to-[#DF961C] text-[#FCF9F2] shadow-sm shadow-[#C98A1A]/25'
                  : 'border border-[#C98A1A]/25 bg-[#FCF9F2] text-[#6B5848] hover:border-[#C98A1A] hover:text-[#9E650D]'
              }`}
            >
              {t.discovery.all}
            </button>
            {categories.map((cat) => (
              <button
                key={cat._id}
                type="button"
                onClick={() => selectCategory(cat.slug)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  selectedCategory === cat.slug
                    ? 'bg-gradient-to-r from-[#B87308] to-[#DF961C] text-[#FCF9F2] shadow-sm shadow-[#C98A1A]/25'
                    : 'border border-[#C98A1A]/25 bg-[#FCF9F2] text-[#6B5848] hover:border-[#C98A1A] hover:text-[#9E650D]'
                }`}
              >
                {lang === 'ar' ? cat.nameAr : cat.nameEn}
              </button>
            ))}
          </div>
        </div>

        {/* Grid */}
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
                ? 'قم بإضافة رابط MongoDB Atlas في ملف server/.env ثم شغّل npm run seed.'
                : 'Add your MongoDB Atlas URI in server/.env and run npm run seed.'}
            </p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-3xl border border-[#241A12]/10 bg-[#F4ECDD]/50 p-12 text-center space-y-3">
            <p className="font-display text-xl font-bold text-[#241A12]">
              {lang === 'ar' ? 'لا توجد نتائج مطابقة' : 'No matching items found'}
            </p>
          </div>
        ) : (
          <div className="grid gap-4 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {filtered.map((p, index) => (
              <StaggerItem key={`${selectedCategory}-${p._id}`} index={index} columns={5}>
                <ProductCard product={p} onQuickView={setQuickViewProduct} />
              </StaggerItem>
            ))}
          </div>
        )}
      </div>

      <ProductQuickModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </CursorAmbientGlow>
  );
};
