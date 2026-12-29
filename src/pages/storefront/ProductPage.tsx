import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { Product } from '../../types';
import { ProductDetailContent } from '../../components/storefront/ProductDetailContent';

export const ProductPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { lang, t } = useApp();
  const [product, setProduct] = useState<Product | null>(null);
  const [pairings, setPairings] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    setError(false);

    api
      .get<{ product: Product; pairings: Product[] }>(`/products/${slug}`)
      .then((res) => {
        setProduct(res.product);
        setPairings(res.pairings);
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [slug]);

  const SepIcon = lang === 'ar' ? ChevronLeft : ChevronRight;

  return (
    <div className="relative z-10 mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav className="mb-8 flex items-center gap-2 text-xs font-medium text-[#6B5848]">
        <Link to="/" className="hover:text-[#9E650D]">
          {t.nav.home}
        </Link>
        <SepIcon className="h-3.5 w-3.5" />
        <Link to="/shop" className="hover:text-[#9E650D]">
          {t.nav.shop}
        </Link>
        {product && (
          <>
            <SepIcon className="h-3.5 w-3.5" />
            <span className="text-[#241A12] font-semibold truncate">
              {lang === 'ar' ? product.nameAr : product.nameEn}
            </span>
          </>
        )}
      </nav>

      {loading ? (
        <div className="h-96 animate-pulse rounded-3xl bg-[#F4ECDD]/70" />
      ) : error || !product ? (
        <div className="rounded-3xl border border-[#241A12]/10 bg-[#F4ECDD]/60 p-12 text-center space-y-4">
          <h1 className="font-display text-2xl font-bold text-[#241A12]">
            {lang === 'ar' ? 'المنتج غير موجود' : 'Product not found'}
          </h1>
          <Link
            to="/shop"
            className="inline-block rounded-xl bg-gradient-to-r from-[#B87308] to-[#DF961C] px-6 py-2.5 text-xs font-semibold text-[#FCF9F2] shadow-xs"
          >
            {t.cart.browseShop}
          </Link>
        </div>
      ) : (
        <ProductDetailContent product={product} pairings={pairings} />
      )}
    </div>
  );
};
