import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Eye,
  MessageCircle,
  Search,
  Trash2,
  X,
  XCircle,
  Zap,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { Order, OrderStatus, StoreSettings } from '../../types';
import { formatMoney } from '../../utils/currency';
import { exportOrdersToCsv } from '../../utils/exportCsv';

interface AdminOrdersTabProps {
  orders: Order[];
  settings: StoreSettings | null;
  onRefresh: () => void;
}

const ORDER_STATUSES: OrderStatus[] = [
  'received',
  'preparing',
  'ready',
  'delivered',
  'cancelled',
];

const STATUS_STYLE: Record<OrderStatus, string> = {
  received: 'bg-amber-50 text-amber-800 border-amber-200',
  approved: 'bg-sky-50 text-sky-700 border-sky-200',
  preparing: 'bg-sky-50 text-sky-700 border-sky-200',
  ready: 'bg-[#4F6346]/12 text-[#4F6346] border-[#4F6346]/30',
  delivered: 'bg-[#241A12]/10 text-[#241A12] border-[#241A12]/20',
  cancelled: 'bg-red-50 text-red-700 border-red-200',
};

const getStatusLabel = (status: OrderStatus, lang: 'ar' | 'en') => {
  const ar: Record<OrderStatus, string> = {
    received: 'تم استلام الطلب',
    approved: 'جاري التجهيز',
    preparing: 'جاري التجهيز',
    ready: 'جاهز للتوصيل',
    delivered: 'تم التسليم',
    cancelled: 'مرفوض / ملغي',
  };
  const en: Record<OrderStatus, string> = {
    received: 'Received',
    approved: 'Preparing',
    preparing: 'Preparing',
    ready: 'Ready',
    delivered: 'Delivered',
    cancelled: 'Rejected / Cancelled',
  };
  return (lang === 'ar' ? ar : en)[status] || status;
};

const getPaymentMethodLabel = (method: string, lang: 'ar' | 'en') => {
  const ar: Record<string, string> = {
    vodafone_cash: 'فودافون كاش',
    ewallet: 'محافظ إلكترونية',
    instapay: 'إنستا باي',
    bank_transfer: 'تحويل بنكي محلي',
    cod: 'الدفع عند الاستلام',
    intl_bank_transfer: 'تحويل بنكي دولي',
  };
  const en: Record<string, string> = {
    vodafone_cash: 'Vodafone Cash',
    ewallet: 'Mobile Wallet',
    instapay: 'InstaPay',
    bank_transfer: 'Local Bank Transfer',
    cod: 'Cash on Delivery',
    intl_bank_transfer: 'International Bank Transfer',
  };
  return (lang === 'ar' ? ar : en)[method] || method;
};

const ETA_PRESETS_AR = ['6 – 12 ساعة', '24 ساعة', '48 ساعة', '3 أيام'];
const ETA_PRESETS_EN = ['6 – 12 Hours', '24 Hours', '48 Hours', '3 Days'];

export const AdminOrdersTab: React.FC<AdminOrdersTabProps> = ({
  orders,
  settings,
  onRefresh,
}) => {
  const { lang, notify } = useApp();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [expressOnly, setExpressOnly] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Order | null>(null);

  const [editStatus, setEditStatus] = useState<OrderStatus>('received');
  const [editEta, setEditEta] = useState('');
  const [editBatchNote, setEditBatchNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [waPreviewMsg, setWaPreviewMsg] = useState('');

  const buildWhatsAppMessage = (order: Order, targetStatus: OrderStatus, eta: string) => {
    const totalStr = formatMoney(order.total, order.currency, lang);
    const tplObj = settings?.whatsappTemplates;
    const brandName =
      lang === 'ar'
        ? settings?.brandNameAr || 'أوليفيا'
        : settings?.brandNameEn || 'Olivia Store';

    let template = '';
    if (targetStatus === 'cancelled') {
      template =
        (lang === 'ar' ? tplObj?.orderRejectedAr : tplObj?.orderRejectedEn) ||
        (lang === 'ar'
          ? 'أهلاً {customerName}، لم نتمكن من تأكيد إيصال التحويل للطلب #{orderNumber} من متجر {brandName}. يرجى الرد بصورة أوضح لنتمكن من مساعدتك فوراً.'
          : 'Hello {customerName}, we could not verify the payment proof for order #{orderNumber} at {brandName}. Please reply with a clearer screenshot so our team can assist you immediately.');
    } else if (targetStatus === 'delivered') {
      template =
        (lang === 'ar' ? tplObj?.orderDeliveredAr : tplObj?.orderDeliveredEn) ||
        (lang === 'ar'
          ? 'شكراً لاختيارك {brandName}، {customerName} 🍯\nنتمنى لك تجربة ممتازة مع طلبك #{orderNumber}.'
          : 'Thank you for choosing {brandName}, {customerName} 🍯\nWe hope you enjoy your order #{orderNumber}.');
    } else if (targetStatus === 'ready') {
      template =
        (lang === 'ar' ? tplObj?.orderReadyAr : tplObj?.orderReadyEn) ||
        (lang === 'ar'
          ? 'أهلاً {customerName} ✨\nطلبك #{orderNumber} من {brandName} جاهز الآن وفي طريقه إليك ({eta}).'
          : 'Hello {customerName} ✨\nYour {brandName} order #{orderNumber} is ready and on its way ({eta}).');
    } else {
      template =
        (lang === 'ar' ? tplObj?.orderConfirmedAr : tplObj?.orderConfirmedEn) ||
        (lang === 'ar'
          ? 'أهلاً {customerName} 🍯\nجاري تجهيز طلبك رقم #{orderNumber} من {brandName} بقيمة {total}.\nموعد التوصيل المتوقع: {eta}.'
          : 'Hello {customerName} 🍯\nYour {brandName} order #{orderNumber} ({total}) is now being prepared!\nEstimated delivery: {eta}.');
    }

    return template
      .replaceAll('{customerName}', order.customerName)
      .replaceAll('{{customerName}}', order.customerName)
      .replaceAll('{orderNumber}', order.orderNumber)
      .replaceAll('{{orderId}}', order.orderNumber)
      .replaceAll('{total}', totalStr)
      .replaceAll('{eta}', eta || order.estimatedDelivery || '')
      .replaceAll('{brandName}', brandName)
      .replaceAll('{{brandName}}', brandName)
      .replaceAll('{giftLink}', '')
      .trim();
  };

  const openOrderModal = (order: Order) => {
    const fallbackEta = lang === 'ar' ? '24 ساعة' : '24 Hours';
    const normalizedStatus: OrderStatus = order.status === 'approved' ? 'preparing' : order.status;
    setSelectedOrder(order);
    setEditStatus(normalizedStatus);
    setEditEta(order.estimatedDelivery || fallbackEta);
    setEditBatchNote(order.batchNote || '');
    setWaPreviewMsg(
      buildWhatsAppMessage(order, normalizedStatus, order.estimatedDelivery || fallbackEta)
    );
  };

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: orders.length };
    for (const s of ORDER_STATUSES) map[s] = 0;
    for (const o of orders) {
      const normalized = o.status === 'approved' ? 'preparing' : o.status;
      map[normalized] = (map[normalized] || 0) + 1;
    }
    return map;
  }, [orders]);

  // Preserve server Express-first sorting
  const filtered = orders.filter((order) => {
    const normalized = order.status === 'approved' ? 'preparing' : order.status;
    if (statusFilter !== 'all' && normalized !== statusFilter) return false;
    if (expressOnly && !order.isExpress) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      return (
        order.orderNumber.toLowerCase().includes(q) ||
        order.customerName.toLowerCase().includes(q) ||
        order.customerPhone.toLowerCase().includes(q) ||
        order.customerEmail.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const persistOrderUpdate = async (nextStatus: OrderStatus, nextEta?: string) => {
    if (!selectedOrder) return;
    setSaving(true);
    const finalEta = nextEta !== undefined ? nextEta : editEta;
    try {
      const res = await api.patch<{ order: Order }>(`/admin/orders/${selectedOrder._id}`, {
        status: nextStatus,
        estimatedDelivery: finalEta,
        batchNote: editBatchNote,
      });
      setSelectedOrder(res.order);
      setEditStatus(res.order.status);
      setEditEta(res.order.estimatedDelivery || finalEta);
      setWaPreviewMsg(buildWhatsAppMessage(res.order, res.order.status, finalEta));
      onRefresh();
      notify(lang === 'ar' ? 'تم تحديث الطلب بنجاح' : 'Order updated', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Update failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteOrder = async () => {
    if (!deleteTarget) return;
    try {
      await api.del(`/admin/orders/${deleteTarget._id}`);
      setDeleteTarget(null);
      if (selectedOrder?._id === deleteTarget._id) setSelectedOrder(null);
      onRefresh();
      notify(lang === 'ar' ? 'تم حذف الطلب' : 'Order deleted', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Delete failed', 'error');
    }
  };

  const openWhatsAppWithText = (phone: string, message: string) => {
    const digits = phone.replace(/\D+/g, '');
    const waDigits = digits.startsWith('0') && digits.length === 11 ? `20${digits.slice(1)}` : digits;
    window.open(`https://wa.me/${waDigits}?text=${encodeURIComponent(message)}`, '_blank', 'noopener');
  };

  const statusTabs = [
    { key: 'all', labelEn: 'All', labelAr: 'الكل' },
    { key: 'received', labelEn: 'Order Received', labelAr: 'تم استلام الطلب' },
    { key: 'preparing', labelEn: 'Preparing', labelAr: 'جاري التجهيز' },
    { key: 'ready', labelEn: 'Ready', labelAr: 'جاهز للتوصيل' },
    { key: 'delivered', labelEn: 'Delivered', labelAr: 'تم التسليم' },
    { key: 'cancelled', labelEn: 'Rejected / Cancelled', labelAr: 'مرفوض / ملغي' },
  ];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#241A12]">
            {lang === 'ar' ? 'إدارة الطلبات' : 'Order Management'}
          </h1>
          <p className="text-xs sm:text-sm text-[#6B5848]">
            {lang === 'ar'
              ? 'مراجعة إيصالات الدفع، ترتيب أولوية الإكسبريس، وتحديث الحالات مع تجهيز رسالة واتساب.'
              : 'Verify payment proofs, prioritize Express orders, and prepare WhatsApp customer updates.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => exportOrdersToCsv(filtered)}
          className="inline-flex items-center gap-2 rounded-xl bg-[#241A12] px-4 py-2.5 text-xs font-semibold text-[#FCF9F2] hover:bg-[#9E650D] transition-colors cursor-pointer"
        >
          <Download className="h-4 w-4 text-[#F4C451]" />
          <span>{lang === 'ar' ? 'تصدير CSV' : 'Export CSV'}</span>
        </button>
      </div>

      {/* Status Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {statusTabs.map((st) => {
          const active = statusFilter === st.key;
          return (
            <button
              key={st.key}
              type="button"
              onClick={() => setStatusFilter(st.key)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                active
                  ? 'bg-[#241A12] text-[#FCF9F2] shadow-2xs'
                  : 'border border-[#241A12]/12 bg-white text-[#6B5848] hover:border-[#C98A1A] hover:text-[#241A12]'
              }`}
            >
              {lang === 'ar' ? st.labelAr : st.labelEn} ({counts[st.key] ?? 0})
            </button>
          );
        })}
      </div>

      {/* Search + Express Filter */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 start-3 -translate-y-1/2 h-4 w-4 text-[#6B5848]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={lang === 'ar' ? 'ابحث برقم الطلب أو العميل أو الهاتف...' : 'Search order #, name, phone...'}
            className="w-full rounded-xl border border-[#241A12]/15 bg-white py-2 ps-9 pe-3 text-xs focus:border-[#C98A1A] focus-visible:ring-2 focus-visible:ring-[#C98A1A]/40 focus:outline-none"
          />
        </div>

        <label className="inline-flex items-center gap-2 rounded-xl border border-[#C98A1A]/40 bg-[#C98A1A]/10 px-3 py-2 text-xs font-semibold text-[#9E650D] cursor-pointer">
          <input
            type="checkbox"
            checked={expressOnly}
            onChange={(e) => setExpressOnly(e.target.checked)}
            className="accent-[#C98A1A]"
          />
          <Zap className="h-3.5 w-3.5" />
          <span>{lang === 'ar' ? 'إكسبريس فقط' : 'Express Only'}</span>
        </label>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-2xl border border-[#241A12]/10 bg-white shadow-2xs">
        <table className="w-full text-start text-xs">
          <thead className="border-b border-[#241A12]/8 bg-[#FCF9F2] text-[#6B5848]">
            <tr>
              <th className="p-3.5 text-start font-bold uppercase tracking-wider text-[10px]">
                {lang === 'ar' ? 'رقم الطلب' : 'Order ID'}
              </th>
              <th className="p-3.5 text-start font-bold uppercase tracking-wider text-[10px]">
                {lang === 'ar' ? 'العميل والمنتجات' : 'Customer & Product'}
              </th>
              <th className="p-3.5 text-start font-bold uppercase tracking-wider text-[10px]">
                {lang === 'ar' ? 'العملة والوسيلة' : 'Currency & Method'}
              </th>
              <th className="p-3.5 text-start font-bold uppercase tracking-wider text-[10px]">
                {lang === 'ar' ? 'الإجمالي' : 'Total'}
              </th>
              <th className="p-3.5 text-start font-bold uppercase tracking-wider text-[10px]">
                {lang === 'ar' ? 'الحالة' : 'Status'}
              </th>
              <th className="p-3.5 text-end font-bold uppercase tracking-wider text-[10px]">
                {lang === 'ar' ? 'إجراء' : 'Action'}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#241A12]/8">
            {filtered.map((order) => (
              <tr
                key={order._id}
                className={order.isExpress ? 'bg-[#C98A1A]/6 hover:bg-[#C98A1A]/10' : 'hover:bg-[#F4ECDD]/30'}
              >
                <td className="p-3.5 align-top">
                  <div className="font-mono font-bold text-[#241A12]" dir="ltr">
                    {order.orderNumber}
                  </div>
                  <div className="text-[10px] text-[#6B5848] mt-0.5">
                    {new Date(order.createdAt).toLocaleDateString(
                      lang === 'ar' ? 'ar-EG' : 'en-US',
                      { month: 'short', day: 'numeric', year: 'numeric' }
                    )}
                  </div>
                  {order.isExpress && (
                    <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-[#C98A1A] px-2 py-0.5 text-[10px] font-bold text-[#FCF9F2]">
                      <Zap className="h-2.5 w-2.5" />
                      {lang === 'ar' ? 'إكسبريس' : 'Express'}
                    </span>
                  )}
                </td>
                <td className="p-3.5 align-top">
                  <div className="font-bold text-[#241A12]">{order.customerName}</div>
                  <div className="text-[11px] text-[#6B5848]" dir="ltr">
                    {order.customerPhone} • {order.shippingAddress.governorate}
                  </div>
                  <div className="text-[11px] text-[#9E650D] mt-0.5 max-w-[260px] truncate">
                    {order.items
                      .map((i) => `${lang === 'ar' ? i.nameAr : i.nameEn} ×${i.quantity}`)
                      .join('، ')}
                  </div>
                </td>
                <td className="p-3.5 align-top">
                  <div className="font-semibold text-[#241A12]">
                    {lang === 'ar' && order.currency === 'EGP'
                      ? 'ج.م (EGP)'
                      : order.currency}
                  </div>
                  <div className="text-[11px] text-[#6B5848]">
                    {getPaymentMethodLabel(order.paymentMethod, lang)}
                  </div>
                </td>
                <td className="p-3.5 align-top font-bold text-[#241A12]">
                  {formatMoney(order.total, order.currency, lang)}
                </td>
                <td className="p-3.5 align-top">
                  <span
                    className={`inline-block rounded-full border px-2.5 py-0.5 font-bold text-[10px] ${
                      STATUS_STYLE[order.status] || STATUS_STYLE.received
                    }`}
                  >
                    {getStatusLabel(order.status, lang)}
                  </span>
                </td>
                <td className="p-3.5 align-top text-end">
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openOrderModal(order)}
                      className="inline-flex items-center gap-1 rounded-xl bg-[#241A12] px-3 py-1.5 text-[11px] font-semibold text-[#FCF9F2] hover:bg-[#9E650D] transition-colors cursor-pointer"
                    >
                      <Eye className="h-3.5 w-3.5 text-[#F4C451]" />
                      <span>{lang === 'ar' ? 'مراجعة' : 'Review'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(order)}
                      title={lang === 'ar' ? 'حذف' : 'Delete Order'}
                      className="rounded-xl border border-red-200 bg-red-50 p-1.5 text-red-700 hover:bg-red-100 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Order Review Modal (NO QR features) */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#241A12]/55 p-3 sm:p-5 backdrop-blur-xs">
          <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-[#C98A1A]/30 bg-[#FCF9F2] shadow-2xl">
            {/* Modal Top Header */}
            <div className="shrink-0 flex flex-wrap items-center justify-between gap-3 border-b border-[#241A12]/10 bg-[#FCF9F2] px-5 py-4 sm:px-7">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-[#9E650D]" dir="ltr">
                    {lang === 'ar'
                      ? `طلب #${selectedOrder.orderNumber}`
                      : `ORDER #${selectedOrder.orderNumber}`}
                  </span>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${
                      STATUS_STYLE[selectedOrder.status]
                    }`}
                  >
                    {getStatusLabel(selectedOrder.status, lang)}
                  </span>
                  {selectedOrder.isExpress && (
                    <span className="rounded-full bg-[#C98A1A] px-2.5 py-0.5 text-[10px] font-bold text-[#FCF9F2]">
                      {lang === 'ar' ? 'إكسبريس 6-12 ساعة' : 'Express 6-12h'}
                    </span>
                  )}
                </div>
                <h3 className="font-display text-lg sm:text-xl font-bold text-[#241A12] mt-1">
                  {selectedOrder.customerName} —{' '}
                  {formatMoney(selectedOrder.total, selectedOrder.currency, lang)}
                </h3>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setDeleteTarget(selectedOrder)}
                  className="inline-flex items-center gap-1 rounded-xl border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>{lang === 'ar' ? 'حذف' : 'Delete'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedOrder(null)}
                  aria-label={lang === 'ar' ? 'إغلاق' : 'Close'}
                  className="rounded-xl p-1.5 text-[#6B5848] hover:bg-[#F4ECDD] cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto overflow-x-hidden px-5 py-5 sm:px-7 space-y-5">
              {/* 2-Column Body */}
              <div className="grid gap-5 lg:grid-cols-12">
                {/* Left Column: Customer & Items */}
                <div className="min-w-0 lg:col-span-6 space-y-4">
                  <div className="rounded-2xl border border-[#241A12]/10 bg-white p-4 space-y-2 text-xs">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#6B5848]">
                      {lang === 'ar' ? 'بيانات العميل والتوصيل' : 'CUSTOMER & SHIPPING DATA'}
                    </div>
                    <div className="font-bold text-sm text-[#241A12]">{selectedOrder.customerName}</div>
                    <div className="text-[#6B5848] break-all" dir="ltr">
                      {lang === 'ar' ? 'واتساب / هاتف:' : 'WhatsApp:'} {selectedOrder.customerPhone} •{' '}
                      {selectedOrder.customerEmail}
                    </div>
                    <div className="border-t border-[#241A12]/8 pt-2 space-y-1 text-[#241A12]">
                      <div>
                        <span className="text-[#6B5848]">{lang === 'ar' ? 'المحافظة:' : 'Governorate:'}</span>{' '}
                        {selectedOrder.shippingAddress.governorate}
                        {selectedOrder.shippingAddress.city ? ` — ${selectedOrder.shippingAddress.city}` : ''}
                      </div>
                      <div>
                        <span className="text-[#6B5848]">{lang === 'ar' ? 'العنوان:' : 'Street:'}</span>{' '}
                        {selectedOrder.shippingAddress.street}
                      </div>
                      {selectedOrder.shippingAddress.notes && (
                        <div className="text-[#9E650D] font-medium">
                          {lang === 'ar' ? 'ملاحظات:' : 'Notes:'} {selectedOrder.shippingAddress.notes}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Items List */}
                  <div className="rounded-2xl border border-[#241A12]/10 bg-white p-4 space-y-2.5 text-xs">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#6B5848]">
                      {lang === 'ar' ? 'المنتجات المطلوبة' : 'ORDERED ITEMS'}
                    </div>
                    {selectedOrder.items.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex items-start justify-between gap-2 border-b last:border-b-0 border-[#241A12]/6 pb-2 last:pb-0"
                      >
                        <div>
                          <div className="font-bold text-[#241A12]">
                            {lang === 'ar' ? item.nameAr : item.nameEn}
                          </div>
                          <div className="text-[11px] text-[#6B5848]">
                            {lang === 'ar' ? item.variantLabelAr : item.variantLabelEn} × {item.quantity}
                          </div>
                          {item.customFieldValues?.map((cf) => (
                            <div key={cf.fieldId} className="text-[11px] text-[#9E650D]">
                              {lang === 'ar' ? cf.labelAr : cf.labelEn}: {cf.value}
                            </div>
                          ))}
                        </div>
                        <span className="font-bold text-[#241A12]">
                          {formatMoney(item.lineTotal, selectedOrder.currency, lang)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Right Column: Payment Proof + ETA + Preparing / Reject */}
                <div className="min-w-0 lg:col-span-6 space-y-4">
                  <div className="rounded-2xl border border-[#241A12]/10 bg-white p-4 space-y-2.5 text-xs">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#6B5848]">
                      {lang === 'ar'
                        ? `إثبات الدفع (${selectedOrder.currency === 'EGP' ? 'ج.م' : selectedOrder.currency})`
                        : `PAYMENT PROOF (${selectedOrder.currency})`}
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span>
                        {lang === 'ar' ? 'وسيلة الدفع:' : 'Method:'}{' '}
                        <strong>{getPaymentMethodLabel(selectedOrder.paymentMethod, lang)}</strong>
                      </span>
                      <span className="font-bold text-[#9E650D]">
                        {formatMoney(selectedOrder.total, selectedOrder.currency, lang)}
                      </span>
                    </div>
                    {selectedOrder.paymentReference && (
                      <div className="text-[11px] text-[#6B5848]">
                        {lang === 'ar' ? 'رقم المرجع / التحويل:' : 'Ref:'}{' '}
                        <span className="font-mono" dir="ltr">
                          {selectedOrder.paymentReference}
                        </span>
                      </div>
                    )}

                    {selectedOrder.paymentProofUrl ? (
                      <div className="space-y-2 pt-1">
                        <a
                          href={selectedOrder.paymentProofUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="block overflow-hidden rounded-xl border border-[#241A12]/12 bg-[#FCF9F2]"
                        >
                          <img
                            src={selectedOrder.paymentProofUrl}
                            alt={lang === 'ar' ? 'إيصال الدفع' : 'Payment proof'}
                            className="max-h-48 w-full object-contain"
                          />
                        </a>
                        <a
                          href={selectedOrder.paymentProofUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#9E650D] hover:underline"
                        >
                          <span>{lang === 'ar' ? 'فتح الصورة بالحجم الكامل' : 'Open Full Screenshot'}</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    ) : (
                      <div className="rounded-xl bg-[#F4ECDD]/60 px-3 py-2.5 text-[11px] text-[#6B5848]">
                        {lang === 'ar'
                          ? 'لا يوجد إيصال مرفق (دفع عند الاستلام أو بدون صورة).'
                          : 'No screenshot attached (COD or pending upload).'}
                      </div>
                    )}
                  </div>

                  {/* Estimated Delivery Time Presets + Actions */}
                  <div className="rounded-2xl border border-[#241A12]/10 bg-white p-4 space-y-3 text-xs">
                    <label className="block font-bold text-[#241A12]">
                      {lang === 'ar' ? 'تحديد موعد التوصيل المتوقع' : 'Set Estimated Delivery Time'}
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {(lang === 'ar' ? ETA_PRESETS_AR : ETA_PRESETS_EN).map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setEditEta(preset)}
                          className={`rounded-full px-3 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                            editEta === preset
                              ? 'bg-[#241A12] text-[#FCF9F2]'
                              : 'border border-[#241A12]/15 bg-[#FCF9F2] text-[#6B5848] hover:border-[#C98A1A]'
                          }`}
                        >
                          {preset}
                        </button>
                      ))}
                    </div>
                    <input
                      type="text"
                      value={editEta}
                      onChange={(e) => setEditEta(e.target.value)}
                      className="w-full rounded-xl border border-[#241A12]/15 bg-[#FCF9F2] px-3 py-2 text-xs"
                    />

                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => persistOrderUpdate('preparing')}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#4F6346] px-3 py-2.5 text-xs font-semibold text-white hover:opacity-95 cursor-pointer"
                      >
                        <CheckCircle2 className="h-4 w-4 shrink-0" />
                        <span>
                          {lang === 'ar'
                            ? 'بدء التجهيز وتجهيز واتساب'
                            : 'Start Preparing & WhatsApp'}
                        </span>
                      </button>

                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => persistOrderUpdate('cancelled')}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs font-semibold text-red-700 hover:bg-red-100 cursor-pointer"
                      >
                        <XCircle className="h-4 w-4 shrink-0" />
                        <span>{lang === 'ar' ? 'رفض / إلغاء' : 'Reject'}</span>
                      </button>
                    </div>

                    {/* Status selector & Quick Ready / Delivered */}
                    <div className="flex flex-wrap items-center gap-2 border-t border-[#241A12]/8 pt-3">
                      <select
                        value={editStatus}
                        onChange={(e) => setEditStatus(e.target.value as OrderStatus)}
                        aria-label={lang === 'ar' ? 'حالة الطلب' : 'Order status'}
                        className="flex-1 rounded-xl border border-[#241A12]/15 bg-[#FCF9F2] px-3 py-2 text-xs font-semibold"
                      >
                        {ORDER_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {getStatusLabel(s, lang)}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => persistOrderUpdate(editStatus)}
                        className="rounded-xl bg-gradient-to-r from-[#B87308] to-[#DF961C] px-4 py-2 text-xs font-semibold text-[#FCF9F2] cursor-pointer"
                      >
                        {lang === 'ar' ? 'حفظ الحالة' : 'Save Status'}
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => persistOrderUpdate('ready')}
                        className="rounded-xl border border-[#C98A1A]/40 bg-[#F4ECDD]/70 py-2 text-xs font-semibold text-[#9E650D] hover:bg-[#C98A1A] hover:text-[#FCF9F2] transition-colors cursor-pointer"
                      >
                        {lang === 'ar' ? 'تحديد كـ جاهز' : 'Mark Ready'}
                      </button>
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => persistOrderUpdate('delivered')}
                        className="rounded-xl border border-[#241A12]/15 bg-[#241A12] py-2 text-xs font-semibold text-[#FCF9F2] hover:bg-[#4F6346] transition-colors cursor-pointer"
                      >
                        {lang === 'ar' ? 'تحديد كـ تم التسليم' : 'Mark Delivered'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom WhatsApp Message Ready Card (NO QR code) */}
              <div className="rounded-2xl border border-[#25D366]/35 bg-[#F2FBF5] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#15803D]">
                    <MessageCircle className="h-4 w-4" />
                    <span>
                      {lang === 'ar'
                        ? 'رسالة الواتساب جاهزة للإرسال للعميل'
                        : 'WhatsApp Customer Message Ready'}
                    </span>
                  </div>
                  <span className="text-[11px] font-semibold text-[#15803D]">
                    {lang === 'ar' ? 'إرسال بنقرة واحدة' : '1-Click WhatsApp Send'}
                  </span>
                </div>

                <textarea
                  rows={4}
                  value={waPreviewMsg}
                  onChange={(e) => setWaPreviewMsg(e.target.value)}
                  className="w-full rounded-xl border border-[#25D366]/30 bg-white p-3 text-xs text-[#241A12] leading-relaxed"
                />

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => openWhatsAppWithText(selectedOrder.customerPhone, waPreviewMsg)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#16A34A] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#15803D] cursor-pointer"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>{lang === 'ar' ? 'إرسال عبر واتساب الآن' : 'Send via WhatsApp Now'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(waPreviewMsg).catch(() => {});
                      notify(lang === 'ar' ? 'تم نسخ الرسالة' : 'Message copied', 'success');
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#241A12]/15 bg-white px-4 py-2.5 text-xs font-semibold text-[#241A12] hover:border-[#C98A1A] cursor-pointer"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    <span>{lang === 'ar' ? 'نسخ الرسالة' : 'Copy Message'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#241A12]/55 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-[#FCF9F2] p-6 shadow-2xl space-y-4">
            <h4 className="font-display text-lg font-bold text-[#241A12]">
              {lang === 'ar' ? 'تأكيد حذف الطلب' : 'Confirm Order Deletion'}
            </h4>
            <p className="text-xs text-[#6B5848]">
              {lang === 'ar'
                ? `هل أنت متأكد من حذف الطلب ${deleteTarget.orderNumber} نهائيًا؟`
                : `Permanently delete order ${deleteTarget.orderNumber}?`}
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-xl border border-[#241A12]/20 px-4 py-2 text-xs font-semibold cursor-pointer"
              >
                {lang === 'ar' ? 'إلغاء' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={handleDeleteOrder}
                className="rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                {lang === 'ar' ? 'حذف نهائي' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
