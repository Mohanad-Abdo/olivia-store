import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatMoney } from '../../utils/currency';

export const CartDrawer: React.FC = () => {
  const {
    lang,
    currency,
    t,
    cart,
    cartSubtotal,
    updateCartQty,
    removeFromCart,
    isCartOpen,
    setIsCartOpen,
  } = useApp();
  const navigate = useNavigate();

  return (
    <AnimatePresence>
      {isCartOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsCartOpen(false)}
            className="fixed inset-0 z-40 bg-[#241A12]/45 backdrop-blur-xs"
          />

          <motion.aside
            initial={{ x: lang === 'ar' ? '-100%' : '100%' }}
            animate={{ x: 0 }}
            exit={{ x: lang === 'ar' ? '-100%' : '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            className="fixed inset-y-0 end-0 z-50 flex w-full max-w-md flex-col bg-[#FCF9F2] shadow-2xl border-s border-[#241A12]/10"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#241A12]/10 px-5 py-4">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="h-5 w-5 text-[#C98A1A]" />
                <h2 className="font-display text-xl font-bold text-[#241A12]">
                  {t.cart.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsCartOpen(false)}
                aria-label="Close"
                className="rounded-lg p-1.5 text-[#6B5848] hover:bg-[#F4ECDD] hover:text-[#241A12] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
              {cart.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center py-12 space-y-4">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#F4ECDD] text-[#C98A1A]">
                    <ShoppingBag className="h-8 w-8" />
                  </div>
                  <div className="space-y-1.5 max-w-xs">
                    <h3 className="font-display text-lg font-bold text-[#241A12]">
                      {t.cart.emptyTitle}
                    </h3>
                    <p className="text-xs leading-relaxed text-[#6B5848]">
                      {t.cart.emptySubtitle}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setIsCartOpen(false);
                      navigate('/shop');
                    }}
                    className="rounded-xl bg-gradient-to-r from-[#B87308] to-[#DF961C] px-5 py-2.5 text-xs font-semibold text-[#FCF9F2] shadow-xs hover:from-[#9E650D] hover:to-[#C98A1A] cursor-pointer"
                  >
                    {t.cart.browseShop}
                  </button>
                </div>
              ) : (
                cart.map((item) => {
                  const unitPrice = currency === 'USD' ? item.priceUsd : item.priceEgp;
                  return (
                    <div
                      key={item.key}
                      className="flex gap-3.5 rounded-2xl border border-[#241A12]/10 bg-[#F4ECDD]/45 p-3"
                    >
                      <Link
                        to={`/product/${item.slug}`}
                        onClick={() => setIsCartOpen(false)}
                        className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-[#F4ECDD]"
                      >
                        {item.image && (
                          <img
                            src={item.image}
                            alt={lang === 'ar' ? item.nameAr : item.nameEn}
                            className="h-full w-full object-cover"
                          />
                        )}
                      </Link>

                      <div className="flex flex-1 flex-col justify-between min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <h4 className="font-display text-sm font-bold text-[#241A12] truncate">
                              {lang === 'ar' ? item.nameAr : item.nameEn}
                            </h4>
                            <p className="text-xs text-[#6B5848]">
                              {lang === 'ar' ? item.variantLabelAr : item.variantLabelEn}
                            </p>
                            {item.customFieldValues.length > 0 && (
                              <div className="mt-1 space-y-0.5 text-[11px] text-[#9E650D]">
                                {item.customFieldValues.map((cf) => (
                                  <div key={cf.fieldId} className="truncate">
                                    {lang === 'ar' ? cf.labelAr : cf.labelEn}: {cf.value}
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.key)}
                            aria-label={t.cart.remove}
                            className="text-[#6B5848] hover:text-red-700 p-1 cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="mt-2 flex items-center justify-between">
                          <div className="inline-flex items-center rounded-lg border border-[#241A12]/15 bg-[#FCF9F2]">
                            <button
                              type="button"
                              onClick={() => updateCartQty(item.key, item.quantity - 1)}
                              className="p-1.5 text-[#241A12] hover:bg-[#F4ECDD] cursor-pointer"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="px-2.5 text-xs font-semibold">{item.quantity}</span>
                            <button
                              type="button"
                              onClick={() => updateCartQty(item.key, item.quantity + 1)}
                              className="p-1.5 text-[#241A12] hover:bg-[#F4ECDD] cursor-pointer"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>
                          <span className="text-sm font-bold text-[#241A12]">
                            {formatMoney(unitPrice * item.quantity, currency, lang)}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer */}
            {cart.length > 0 && (
              <div className="border-t border-[#241A12]/10 bg-[#F4ECDD]/50 p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-[#6B5848]">{t.cart.subtotal}</span>
                  <span className="text-lg font-bold text-[#241A12]">
                    {formatMoney(cartSubtotal, currency, lang)}
                  </span>
                </div>
                <p className="text-[11px] text-[#6B5848]">{t.cart.estimatedNote}</p>
                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setIsCartOpen(false);
                      navigate('/cart');
                    }}
                    className="rounded-xl border border-[#241A12]/20 bg-[#FCF9F2] py-2.5 text-xs font-semibold text-[#241A12] hover:border-[#C98A1A] cursor-pointer"
                  >
                    {t.cart.viewFullCart}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsCartOpen(false);
                      navigate('/checkout');
                    }}
                    className="rounded-xl bg-gradient-to-r from-[#B87308] to-[#DF961C] py-2.5 text-xs font-semibold text-[#FCF9F2] shadow-xs hover:from-[#9E650D] hover:to-[#C98A1A] transition-colors cursor-pointer"
                  >
                    {t.cart.checkoutBtn}
                  </button>
                </div>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};
