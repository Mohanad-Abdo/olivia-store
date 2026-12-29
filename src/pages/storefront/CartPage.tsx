import React from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatMoney } from '../../utils/currency';

export const CartPage: React.FC = () => {
  const { lang, currency, t, cart, cartSubtotal, updateCartQty, removeFromCart } = useApp();

  return (
    <div className="relative z-10 mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#241A12] mb-8">
        {t.cart.title}
      </h1>

      {cart.length === 0 ? (
        <div className="rounded-3xl border border-[#241A12]/10 bg-[#F4ECDD]/50 p-12 text-center space-y-4">
          <ShoppingBag className="mx-auto h-10 w-10 text-[#C98A1A]" />
          <h2 className="font-display text-xl font-bold text-[#241A12]">{t.cart.emptyTitle}</h2>
          <p className="text-sm text-[#6B5848]">{t.cart.emptySubtitle}</p>
          <Link
            to="/shop"
            className="inline-block rounded-xl bg-gradient-to-r from-[#B87308] to-[#DF961C] px-6 py-3 text-xs font-semibold text-[#FCF9F2] shadow-sm hover:from-[#9E650D] hover:to-[#C98A1A]"
          >
            {t.cart.browseShop}
          </Link>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-12 items-start">
          <div className="lg:col-span-8 space-y-4">
            {cart.map((item) => {
              const unitPrice = currency === 'USD' ? item.priceUsd : item.priceEgp;
              return (
                <div
                  key={item.key}
                  className="flex flex-wrap sm:flex-nowrap items-center gap-4 rounded-2xl border border-[#241A12]/10 bg-[#FCF9F2] p-4 shadow-xs"
                >
                  <Link
                    to={`/product/${item.slug}`}
                    className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-[#F4ECDD]"
                  >
                    {item.image && (
                      <img
                        src={item.image}
                        alt={lang === 'ar' ? item.nameAr : item.nameEn}
                        className="h-full w-full object-cover"
                      />
                    )}
                  </Link>

                  <div className="w-full sm:w-auto sm:flex-1 min-w-0 space-y-1">
                    <Link
                      to={`/product/${item.slug}`}
                      className="font-display text-lg font-bold text-[#241A12] hover:text-[#9E650D]"
                    >
                      {lang === 'ar' ? item.nameAr : item.nameEn}
                    </Link>
                    <p className="text-xs text-[#6B5848]">
                      {lang === 'ar' ? item.variantLabelAr : item.variantLabelEn}
                    </p>
                    <p className="text-xs font-semibold text-[#9E650D]">
                      {formatMoney(unitPrice, currency, lang)}
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="inline-flex items-center rounded-xl border border-[#241A12]/15 bg-white">
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.key, item.quantity - 1)}
                        className="p-2 hover:bg-[#F4ECDD] cursor-pointer"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="px-3 text-sm font-bold">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.key, item.quantity + 1)}
                        className="p-2 hover:bg-[#F4ECDD] cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="min-w-[90px] text-end font-bold text-[#241A12]">
                      {formatMoney(unitPrice * item.quantity, currency, lang)}
                    </div>

                    <button
                      type="button"
                      onClick={() => removeFromCart(item.key)}
                      aria-label={t.cart.remove}
                      className="p-2 text-[#6B5848] hover:text-red-700 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="lg:col-span-4 rounded-3xl border border-[#C98A1A]/30 bg-[#F4ECDD]/70 p-6 space-y-4">
            <h2 className="font-display text-xl font-bold text-[#241A12]">
              {t.checkout.summaryTitle}
            </h2>
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#6B5848]">{t.cart.subtotal}</span>
              <span className="font-bold text-lg text-[#241A12]">
                {formatMoney(cartSubtotal, currency, lang)}
              </span>
            </div>
            <p className="text-xs text-[#6B5848]">{t.cart.estimatedNote}</p>
            <Link
              to="/checkout"
              className="block w-full rounded-xl bg-gradient-to-r from-[#B87308] via-[#C98A1A] to-[#DF961C] py-3.5 text-center text-sm font-semibold text-[#FCF9F2] shadow-md shadow-[#C98A1A]/25 hover:from-[#9E650D] hover:to-[#B87308] transition-colors"
            >
              {t.cart.checkoutBtn}
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};
