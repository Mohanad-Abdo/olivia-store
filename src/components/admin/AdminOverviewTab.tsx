import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  DollarSign,
  Download,
  ShoppingBag,
  Sparkles,
  Tag,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Order, OrderStatus } from '../../types';
import { formatMoney } from '../../utils/currency';
import { exportOrdersToCsv } from '../../utils/exportCsv';
import type { AdminTab } from '../../pages/admin/AdminDashboardPage';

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
  discountedOrdersCount?: number;
  totalSavingsEgp?: number;
  totalSavingsUsd?: number;
  monthlySummary: {
    month: string;
    orders: number;
    revenueEgp: number;
    revenueUsd: number;
  }[];
}

interface AdminOverviewTabProps {
  overview: OverviewStats | null;
  orders: Order[];
  onNavigate: (tab: AdminTab) => void;
}

const STATUS_BADGE: Record<OrderStatus, string> = {
  received: 'bg-amber-50 text-amber-800 border-amber-200',
  approved: 'bg-sky-50 text-sky-700 border-sky-200',
  preparing: 'bg-sky-50 text-sky-700 border-sky-200',
  ready: 'bg-[#4F6346]/12 text-[#4F6346] border-[#4F6346]/25',
  delivered: 'bg-[#241A12]/8 text-[#241A12] border-[#241A12]/15',
  cancelled: 'bg-red-50 text-red-700 border-red-200',
};

const getStatusLabel = (status: OrderStatus, lang: 'ar' | 'en') => {
  const ar: Record<OrderStatus, string> = {
    received: 'تم استلام الطلب',
    approved: 'جاري التجهيز',
    preparing: 'جاري التجهيز',
    ready: 'جاهز للتوصيل',
    delivered: 'تم التسليم',
    cancelled: 'ملغي',
  };
  const en: Record<OrderStatus, string> = {
    received: 'Received',
    approved: 'Preparing',
    preparing: 'Preparing',
    ready: 'Ready',
    delivered: 'Delivered',
    cancelled: 'Cancelled',
  };
  return (lang === 'ar' ? ar : en)[status] || status;
};

export const AdminOverviewTab: React.FC<AdminOverviewTabProps> = ({
  overview,
  orders,
  onNavigate,
}) => {
  const { lang } = useApp();
  const ArrowIcon = lang === 'ar' ? ArrowLeft : ArrowRight;

  if (!overview) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-32 animate-pulse rounded-2xl bg-[#F4ECDD]/70" />
          ))}
        </div>
        <div className="h-72 animate-pulse rounded-2xl bg-[#F4ECDD]/70" />
      </div>
    );
  }

  const maxMonthlyEgp = Math.max(1, ...overview.monthlySummary.map((m) => m.revenueEgp));
  const validOrdersCount = orders.filter((o) => o.status !== 'cancelled').length;
  const avgOrderEgp =
    validOrdersCount > 0 ? Math.round(overview.revenueEgp / validOrdersCount) : 0;
  const recentOrders = orders.slice(0, 8);

  const monthLabel = (ym: string) => {
    const [year, month] = ym.split('-').map(Number);
    const d = new Date(year, (month || 1) - 1, 1);
    return d.toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-US', { month: 'short' });
  };

  return (
    <div className="space-y-6">
      {/* Studio Overview Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-[11px] font-bold tracking-[0.16em] uppercase text-[#9E650D]">
            <span className="h-2 w-2 rounded-full bg-[#C98A1A]" />
            <span>{lang === 'ar' ? 'ملخص الأداء المباشر' : 'LIVE STUDIO TELEMETRY'}</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#241A12]">
            {lang === 'ar' ? 'ملخص المتجر' : 'Studio Overview'}
          </h1>
          <p className="text-xs sm:text-sm text-[#6B5848]">
            {lang === 'ar'
              ? 'متابعة فورية لطلبات أوليفيا، شحنات الإكسبريس، الإيرادات، والعروض النشطة.'
              : 'Real-time analytics across Olivia store orders, Express priority queue, and promotions.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => exportOrdersToCsv(orders)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#241A12]/15 bg-white px-4 py-2.5 text-xs font-semibold text-[#241A12] hover:border-[#C98A1A] transition-colors cursor-pointer"
          >
            <Download className="h-3.5 w-3.5 text-[#9E650D]" />
            <span>{lang === 'ar' ? 'تصدير CSV' : 'Export CSV'}</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('orders')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#241A12] to-[#3B2A1A] px-4 py-2.5 text-xs font-semibold text-[#FCF9F2] shadow-sm hover:from-[#9E650D] hover:to-[#C98A1A] transition-colors cursor-pointer"
          >
            <span>{lang === 'ar' ? 'إدارة الطلبات' : 'Manage Orders'}</span>
            <ArrowIcon className="h-3.5 w-3.5 text-[#F4C451]" />
          </button>
        </div>
      </div>

      {/* 4 KPI Cards ONLY (Pending Review, Delivered, Total Orders, Total Revenue) */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#241A12]/10 bg-white p-5 shadow-2xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#6B5848]">
              {lang === 'ar' ? 'إجمالي الطلبات' : 'Total Orders'}
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F4ECDD] text-[#9E650D]">
              <ShoppingBag className="h-4 w-4" />
            </span>
          </div>
          <div className="text-3xl font-bold text-[#241A12]">{overview.totalOrders}</div>
          <div className="text-[11px] font-medium text-[#6B5848]">
            {lang === 'ar'
              ? `إكسبريس نشط: ${overview.expressPendingCount} • عملاء: ${overview.customersCount}`
              : `Express active: ${overview.expressPendingCount} • Customers: ${overview.customersCount}`}
          </div>
        </div>

        <div className="rounded-2xl border border-[#C98A1A]/35 bg-white p-5 shadow-2xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#6B5848]">
              {lang === 'ar' ? 'بانتظار المراجعة' : 'Pending Review'}
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#C98A1A]/15 text-[#B87308]">
              <Clock className="h-4 w-4" />
            </span>
          </div>
          <div className="text-3xl font-bold text-[#241A12]">
            {overview.statusCounts.received || 0}
          </div>
          <div className="text-[11px] font-medium text-[#9E650D]">
            {lang === 'ar' ? 'بانتظار تأكيد الدفع والتحويل' : 'Awaiting transfer check'}
          </div>
        </div>

        <div className="rounded-2xl border border-[#4F6346]/25 bg-white p-5 shadow-2xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#6B5848]">
              {lang === 'ar' ? 'تم التسليم' : 'Delivered'}
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#4F6346]/12 text-[#4F6346]">
              <CheckCircle2 className="h-4 w-4" />
            </span>
          </div>
          <div className="text-3xl font-bold text-[#241A12]">
            {overview.statusCounts.delivered || 0}
          </div>
          <div className="text-[11px] font-medium text-[#4F6346]">
            {lang === 'ar' ? 'طلبات مكتملة وتم تسليمها' : 'Completed & delivered orders'}
          </div>
        </div>

        <div className="rounded-2xl border border-[#C98A1A]/35 bg-gradient-to-br from-[#FCF9F2] to-[#F4ECDD]/70 p-5 shadow-2xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#6B5848]">
              {lang === 'ar' ? 'إجمالي الإيرادات (ج.م)' : 'Total Revenue (EGP)'}
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#C98A1A]/20 text-[#9E650D]">
              <DollarSign className="h-4 w-4" />
            </span>
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-[#241A12]">
            {formatMoney(overview.revenueEgp, 'EGP', lang)}
          </div>
          <div className="text-[11px] font-semibold text-[#9E650D]">
            {overview.revenueUsd > 0
              ? `+ ${formatMoney(overview.revenueUsd, 'USD', lang)} • `
              : ''}
            {lang === 'ar' ? 'متوسط الطلب:' : 'Avg order:'}{' '}
            {formatMoney(avgOrderEgp, 'EGP', lang)}
          </div>
        </div>
      </div>

      {/* Live Monthly Revenue Chart + Promotions Pulse Card */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="lg:col-span-8 rounded-2xl border border-[#241A12]/10 bg-white p-5 sm:p-6 shadow-2xs flex flex-col justify-between space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-bold text-[#241A12]">
                {lang === 'ar' ? 'الإيرادات الشهرية المباشرة' : 'Live Monthly Revenue'}
              </h2>
              <p className="text-xs text-[#6B5848]">
                {lang === 'ar'
                  ? 'محسوبة من الطلبات المؤكدة خلال آخر 6 شهور (بالجنيه المصري)'
                  : 'Calculated directly from verified orders across the last 6 months (EGP eq.)'}
              </p>
            </div>
            <span className="rounded-full bg-[#F4ECDD] px-3 py-1 text-[11px] font-semibold text-[#9E650D]">
              {validOrdersCount} {lang === 'ar' ? 'طلب صالح' : 'valid orders'}
            </span>
          </div>

          <div className="grid grid-cols-6 gap-2 sm:gap-4 items-end h-52 pt-6 border-b border-[#241A12]/10 pb-2">
            {overview.monthlySummary.map((m) => {
              const pct = Math.round((m.revenueEgp / maxMonthlyEgp) * 100);
              const heightPct = m.revenueEgp > 0 ? Math.max(14, pct) : 4;
              return (
                <div key={m.month} className="flex flex-col items-center justify-end h-full gap-1.5">
                  <div className="text-center leading-tight">
                    <div className="text-[11px] font-bold text-[#241A12]">
                      {m.revenueEgp > 0 ? m.revenueEgp.toLocaleString() : '0'}
                    </div>
                    <div className="text-[10px] text-[#6B5848]">
                      {m.orders} {lang === 'ar' ? 'ط' : 'ord'}
                    </div>
                  </div>
                  <div className="w-full max-w-[44px] flex-1 flex items-end">
                    <div
                      className={`w-full rounded-t-xl transition-[height] duration-300 ${
                        m.revenueEgp > 0
                          ? 'bg-gradient-to-t from-[#9E650D] via-[#C98A1A] to-[#F4C451] shadow-xs'
                          : 'bg-[#F4ECDD]'
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-6 gap-2 sm:gap-4 text-center">
            {overview.monthlySummary.map((m) => (
              <span key={m.month} className="text-[11px] font-semibold text-[#6B5848]">
                {monthLabel(m.month)}
              </span>
            ))}
          </div>
        </div>

        {/* Promotions Pulse Card */}
        <div className="lg:col-span-4 rounded-2xl bg-gradient-to-br from-[#241A12] via-[#312318] to-[#4A3219] p-6 text-[#FCF9F2] shadow-md flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#F4C451]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{lang === 'ar' ? 'نبض العروض' : 'Promotions Pulse'}</span>
            </div>
            <h2 className="font-display text-2xl font-bold">
              {lang === 'ar' ? 'الخصومات والكوبونات' : 'Discounts & Coupons'}
            </h2>

            <div className="space-y-2.5 pt-2">
              <div className="flex items-center justify-between rounded-xl bg-white/8 px-4 py-3 border border-white/10">
                <span className="text-xs text-[#F4ECDD]/80">
                  {lang === 'ar' ? 'العروض النشطة' : 'Active Promotions'}
                </span>
                <span className="text-lg font-bold text-[#F4C451]">
                  {overview.activeDiscountsCount}
                </span>
              </div>

              <div className="flex items-center justify-between rounded-xl bg-white/8 px-4 py-3 border border-white/10">
                <span className="text-xs text-[#F4ECDD]/80">
                  {lang === 'ar' ? 'إجمالي توفير العملاء' : 'Total Customer Savings'}
                </span>
                <span className="text-sm font-bold text-[#FCF9F2]">
                  {formatMoney(overview.totalSavingsEgp || 0, 'EGP', lang)}
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('discounts')}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#B87308] via-[#C98A1A] to-[#DF961C] px-4 py-3 text-xs font-bold text-[#FCF9F2] shadow-md hover:from-[#9E650D] hover:to-[#B87308] transition-colors cursor-pointer"
          >
            <Tag className="h-3.5 w-3.5" />
            <span>{lang === 'ar' ? 'إدارة الخصومات' : 'Manage Discounts'}</span>
            <ArrowIcon className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Priority & Recent Orders Table */}
      <div className="rounded-2xl border border-[#241A12]/10 bg-white shadow-2xs overflow-hidden">
        <div className="flex items-center justify-between gap-3 border-b border-[#241A12]/8 px-5 py-4">
          <h2 className="font-display text-lg font-bold text-[#241A12]">
            {lang === 'ar' ? 'أولوية التجهيز وأحدث الطلبات' : 'Priority & Recent Orders'}
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('orders')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#9E650D] hover:text-[#241A12] cursor-pointer"
          >
            <span>{lang === 'ar' ? 'عرض جميع الطلبات' : 'View All Orders'}</span>
            <ArrowIcon className="h-3.5 w-3.5" />
          </button>
        </div>

        {recentOrders.length === 0 ? (
          <div className="p-8 text-center text-xs text-[#6B5848]">
            {lang === 'ar' ? 'لا توجد طلبات مسجلة بعد.' : 'No orders recorded yet.'}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs">
              <thead className="border-b border-[#241A12]/8 bg-[#FCF9F2] text-[#6B5848]">
                <tr>
                  <th className="px-5 py-3 text-start font-bold uppercase tracking-wider text-[10px]">
                    {lang === 'ar' ? 'رقم الطلب' : 'Order ID'}
                  </th>
                  <th className="px-5 py-3 text-start font-bold uppercase tracking-wider text-[10px]">
                    {lang === 'ar' ? 'العميل' : 'Customer'}
                  </th>
                  <th className="px-5 py-3 text-start font-bold uppercase tracking-wider text-[10px]">
                    {lang === 'ar' ? 'المنتجات' : 'Items'}
                  </th>
                  <th className="px-5 py-3 text-start font-bold uppercase tracking-wider text-[10px]">
                    {lang === 'ar' ? 'التاريخ' : 'Date'}
                  </th>
                  <th className="px-5 py-3 text-start font-bold uppercase tracking-wider text-[10px]">
                    {lang === 'ar' ? 'الإجمالي' : 'Total'}
                  </th>
                  <th className="px-5 py-3 text-end font-bold uppercase tracking-wider text-[10px]">
                    {lang === 'ar' ? 'الحالة' : 'Status'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#241A12]/6">
                {recentOrders.map((order) => (
                  <tr
                    key={order._id}
                    onClick={() => onNavigate('orders')}
                    className="hover:bg-[#F4ECDD]/35 cursor-pointer transition-colors"
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-[#241A12]" dir="ltr">
                          {order.orderNumber}
                        </span>
                        {order.isExpress && (
                          <span className="rounded-full bg-[#C98A1A]/18 border border-[#C98A1A]/35 px-2 py-0.5 text-[10px] font-bold text-[#9E650D]">
                            {lang === 'ar' ? 'إكسبريس' : 'Express'}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-3.5 font-medium text-[#241A12]">
                      {order.customerName}
                    </td>
                    <td className="px-5 py-3.5 text-[#6B5848] max-w-[260px] truncate">
                      {order.items
                        .map((i) => `${lang === 'ar' ? i.nameAr : i.nameEn} (${i.quantity})`)
                        .join('، ')}
                    </td>
                    <td className="px-5 py-3.5 text-[#6B5848]">
                      {new Date(order.createdAt).toLocaleDateString(
                        lang === 'ar' ? 'ar-EG' : 'en-US',
                        { month: 'short', day: 'numeric', year: 'numeric' }
                      )}
                    </td>
                    <td className="px-5 py-3.5 font-bold text-[#241A12]">
                      {formatMoney(order.total, order.currency, lang)}
                    </td>
                    <td className="px-5 py-3.5 text-end">
                      <span
                        className={`inline-block rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${
                          STATUS_BADGE[order.status] || STATUS_BADGE.received
                        }`}
                      >
                        {getStatusLabel(order.status, lang)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
