import React, { useEffect, useState } from 'react';
import { Check, Clock, Lock, Package, Truck, Zap } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { Order, OrderStatus } from '../../types';
import { formatMoney } from '../../utils/currency';

type ActiveTimelineStep = 'received' | 'preparing' | 'ready' | 'delivered';

const TIMELINE_STEPS: ActiveTimelineStep[] = [
  'received',
  'preparing',
  'ready',
  'delivered',
];

export const TrackOrderPage: React.FC = () => {
  const { lang, t, user, authLoading, setIsAuthModalOpen } = useApp();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) {
      setOrders([]);
      return;
    }

    setLoading(true);
    api
      .get<{ orders: Order[] }>('/orders/my')
      .then((res) => setOrders(res.orders))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, [user]);

  return (
    <div className="relative z-10 mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      <div className="space-y-1">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#241A12]">
          {t.track.title}
        </h1>
        <p className="text-sm text-[#6B5848]">{t.track.subtitle}</p>
      </div>

      {authLoading ? (
        <div className="h-48 animate-pulse rounded-3xl bg-[#F4ECDD]/60" />
      ) : !user ? (
        <div className="rounded-3xl border border-[#C98A1A]/30 bg-[#F4ECDD]/70 p-10 text-center space-y-4">
          <Lock className="mx-auto h-9 w-9 text-[#9E650D]" />
          <p className="text-sm font-medium text-[#241A12]">{t.track.loginRequired}</p>
          <button
            type="button"
            onClick={() => setIsAuthModalOpen(true)}
            className="rounded-xl bg-gradient-to-r from-[#B87308] to-[#DF961C] px-6 py-2.5 text-xs font-semibold text-[#FCF9F2] shadow-xs hover:from-[#9E650D] hover:to-[#C98A1A] cursor-pointer"
          >
            {t.nav.signIn}
          </button>
        </div>
      ) : loading ? (
        <div className="space-y-4">
          <div className="h-48 animate-pulse rounded-3xl bg-[#F4ECDD]/60" />
          <div className="h-48 animate-pulse rounded-3xl bg-[#F4ECDD]/60" />
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-3xl border border-[#241A12]/10 bg-[#FCF9F2] p-12 text-center space-y-2">
          <Package className="mx-auto h-9 w-9 text-[#C98A1A]" />
          <p className="text-sm font-medium text-[#6B5848]">{t.track.noOrders}</p>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => {
            const normalizedStatus: OrderStatus =
              order.status === 'approved' ? 'preparing' : order.status;
            const currentStepIdx = TIMELINE_STEPS.indexOf(
              normalizedStatus as ActiveTimelineStep
            );

            return (
              <div
                key={order._id}
                className="min-w-0 overflow-hidden rounded-3xl border border-[#241A12]/12 bg-[#FCF9F2] p-5 sm:p-8 shadow-xs space-y-6"
              >
                {/* Header */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#241A12]/10 pb-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono text-base font-bold text-[#241A12]" dir="ltr">
                        #{order.orderNumber}
                      </span>
                      {order.isExpress && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#C98A1A]/18 px-2.5 py-0.5 text-[11px] font-bold text-[#9E650D]">
                          <Zap className="h-3 w-3" />
                          {t.track.expressBadge}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#6B5848]">
                      {new Date(order.createdAt).toLocaleDateString(
                        lang === 'ar' ? 'ar-EG' : 'en-US',
                        { year: 'numeric', month: 'short', day: 'numeric' }
                      )}
                    </p>
                  </div>

                  <div className="text-end">
                    <div className="text-lg font-bold text-[#241A12]">
                      {formatMoney(order.total, order.currency, lang)}
                    </div>
                    {order.estimatedDelivery && (
                      <div className="inline-flex items-center gap-1 text-xs text-[#4F6346] font-medium">
                        <Clock className="h-3.5 w-3.5" />
                        <span>{order.estimatedDelivery}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Live Visual 4-Step Progress Timeline */}
                {order.status === 'cancelled' ? (
                  <div className="rounded-xl bg-red-50 px-4 py-3 text-xs font-semibold text-red-800">
                    {t.track.steps.cancelled}
                  </div>
                ) : (
                  <div className="relative">
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                      {TIMELINE_STEPS.map((step, idx) => {
                        const completed = idx <= currentStepIdx;
                        const active = idx === currentStepIdx;
                        return (
                          <div
                            key={step}
                            className={`flex sm:flex-col items-center sm:text-center gap-3 sm:gap-2 rounded-2xl border p-3 transition-colors ${
                              active
                                ? 'border-[#C98A1A] bg-[#F4ECDD]'
                                : completed
                                ? 'border-[#4F6346]/30 bg-[#4F6346]/8'
                                : 'border-[#241A12]/10 bg-white/50 opacity-60'
                            }`}
                          >
                            <div
                              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                                completed
                                  ? 'bg-[#4F6346] text-white'
                                  : 'bg-[#241A12]/10 text-[#6B5848]'
                              }`}
                            >
                              {completed ? <Check className="h-4 w-4" /> : idx + 1}
                            </div>
                            <span className="text-xs font-semibold text-[#241A12]">
                              {t.track.steps[step]}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Items */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#241A12]/10 pt-4">
                  <div className="flex flex-wrap gap-2">
                    {order.items.map((item, i) => (
                      <span
                        key={i}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#F4ECDD]/70 px-3 py-1.5 text-xs text-[#241A12]"
                      >
                        <Truck className="h-3.5 w-3.5 text-[#9E650D]" />
                        <span>
                          {lang === 'ar' ? item.nameAr : item.nameEn} ({item.quantity})
                        </span>
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
