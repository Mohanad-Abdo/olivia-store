import React from 'react';
import {
  AlertTriangle,
  BarChart3,
  PackageCheck,
  Tag,
  Users,
  Zap,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatMoney } from '../../utils/currency';

export interface OverviewStats {
  totalOrders: number;
  revenueEgp: number;
  revenueUsd: number;
  statusCounts: Record<string, number>;
  expressPendingCount: number;
  lowStockWarnings: {
    productId: string;
    slug: string;
    nameAr: string;
    nameEn: string;
    variantLabelAr: string;
    variantLabelEn: string;
    stock: number;
  }[];
  activeDiscountsCount: number;
  customersCount: number;
  monthlySummary: {
    month: string;
    orders: number;
    revenueEgp: number;
    revenueUsd: number;
  }[];
}

export const AdminOverviewTab: React.FC<{ overview: OverviewStats | null }> = ({ overview }) => {
  const { lang } = useApp();

  if (!overview) {
    return <div className="h-64 animate-pulse rounded-2xl bg-[#F4ECDD]/70" />;
  }

  const maxMonthlyEgp = Math.max(
    1,
    ...overview.monthlySummary.map((m) => m.revenueEgp)
  );

  return (
    <div className="space-y-8">
      {/* Top KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#C98A1A]/30 bg-[#FCF9F2] p-5 space-y-1">
          <div className="text-xs font-semibold text-[#6B5848]">
            {lang === 'ar' ? 'إجمالي الإيرادات (EGP)' : 'Total Revenue (EGP)'}
          </div>
          <div className="text-2xl font-bold text-[#241A12]">
            {formatMoney(overview.revenueEgp, 'EGP', lang)}
          </div>
          <div className="text-xs text-[#9E650D] font-medium">
            + {formatMoney(overview.revenueUsd, 'USD', lang)}
          </div>
        </div>

        <div className="rounded-2xl border border-[#241A12]/12 bg-[#FCF9F2] p-5 space-y-1">
          <div className="flex items-center justify-between text-xs font-semibold text-[#6B5848]">
            <span>{lang === 'ar' ? 'إجمالي الطلبات' : 'Total Orders'}</span>
            <PackageCheck className="h-4 w-4 text-[#4F6346]" />
          </div>
          <div className="text-2xl font-bold text-[#241A12]">{overview.totalOrders}</div>
          <div className="text-xs text-[#6B5848]">
            {lang === 'ar' ? 'قيد الانتظار:' : 'Pending:'}{' '}
            {(overview.statusCounts.received || 0) +
              (overview.statusCounts.approved || 0) +
              (overview.statusCounts.preparing || 0)}
          </div>
        </div>

        <div className="rounded-2xl border border-[#C98A1A] bg-[#C98A1A]/10 p-5 space-y-1">
          <div className="flex items-center justify-between text-xs font-semibold text-[#9E650D]">
            <span>{lang === 'ar' ? 'طلبات إكسبريس نشطة (6–12س)' : 'Active Express (6–12h)'}</span>
            <Zap className="h-4 w-4 text-[#9E650D]" />
          </div>
          <div className="text-2xl font-bold text-[#241A12]">{overview.expressPendingCount}</div>
          <div className="text-xs text-[#9E650D]">
            {lang === 'ar' ? 'تظهر أولاً في جدول الطلبات' : 'Pinned at top of orders table'}
          </div>
        </div>

        <div className="rounded-2xl border border-[#241A12]/12 bg-[#FCF9F2] p-5 space-y-1">
          <div className="flex items-center justify-between text-xs font-semibold text-[#6B5848]">
            <span>{lang === 'ar' ? 'العملاء والخصومات' : 'Customers & Promos'}</span>
            <Users className="h-4 w-4 text-[#C98A1A]" />
          </div>
          <div className="text-2xl font-bold text-[#241A12]">{overview.customersCount}</div>
          <div className="inline-flex items-center gap-1 text-xs text-[#4F6346] font-medium">
            <Tag className="h-3 w-3" />
            <span>
              {overview.activeDiscountsCount}{' '}
              {lang === 'ar' ? 'خصم نشط حاليًا' : 'active promos'}
            </span>
          </div>
        </div>
      </div>

      {/* Status Counts */}
      <div className="rounded-2xl border border-[#241A12]/10 bg-[#FCF9F2] p-5">
        <h3 className="font-display text-lg font-bold text-[#241A12] mb-4">
          {lang === 'ar' ? 'توزيع حالات الطلبات' : 'Orders by Status'}
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-6 gap-3">
          {Object.entries(overview.statusCounts).map(([status, count]) => (
            <div
              key={status}
              className="rounded-xl border border-[#241A12]/10 bg-[#F4ECDD]/60 p-3 text-center"
            >
              <div className="text-xs font-semibold uppercase text-[#6B5848]">{status}</div>
              <div className="mt-1 text-xl font-bold text-[#241A12]">{count}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Monthly Performance & Low Stock */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-2xl border border-[#241A12]/10 bg-[#FCF9F2] p-5 space-y-4">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-[#C98A1A]" />
            <h3 className="font-display text-lg font-bold text-[#241A12]">
              {lang === 'ar' ? 'الأداء الشهري (آخر 6 شهور)' : 'Monthly Performance (Last 6 Months)'}
            </h3>
          </div>
          <div className="space-y-3">
            {overview.monthlySummary.map((m) => {
              const pct = Math.round((m.revenueEgp / maxMonthlyEgp) * 100);
              return (
                <div key={m.month} className="space-y-1">
                  <div className="flex justify-between text-xs font-medium text-[#241A12]">
                    <span dir="ltr">{m.month}</span>
                    <span>
                      {m.orders} {lang === 'ar' ? 'طلب' : 'orders'} —{' '}
                      {formatMoney(m.revenueEgp, 'EGP', lang)}
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F4ECDD]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#C98A1A] to-[#9E650D]"
                      style={{ width: `${Math.max(4, pct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-[#241A12]/10 bg-[#FCF9F2] p-5 space-y-4">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-[#9E650D]" />
            <h3 className="font-display text-lg font-bold text-[#241A12]">
              {lang === 'ar' ? 'تنبيهات انخفاض المخزون (≤ 5)' : 'Low-Stock Alerts (≤ 5)'}
            </h3>
          </div>
          {overview.lowStockWarnings.length === 0 ? (
            <p className="text-xs text-[#6B5848]">
              {lang === 'ar' ? 'جميع الأحجام متوفرة بكميات جيدة.' : 'All variants are well stocked.'}
            </p>
          ) : (
            <div className="max-h-60 overflow-y-auto space-y-2">
              {overview.lowStockWarnings.map((w, idx) => (
                <div
                  key={`${w.productId}-${idx}`}
                  className="flex items-center justify-between rounded-xl border border-[#C98A1A]/25 bg-[#F4ECDD]/60 px-3 py-2 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-bold text-[#241A12] truncate">
                      {lang === 'ar' ? w.nameAr : w.nameEn}
                    </div>
                    <div className="text-[#6B5848]">
                      {lang === 'ar' ? w.variantLabelAr : w.variantLabelEn}
                    </div>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 font-bold ${
                      w.stock === 0
                        ? 'bg-red-100 text-red-800'
                        : 'bg-[#C98A1A]/20 text-[#9E650D]'
                    }`}
                  >
                    {w.stock}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
