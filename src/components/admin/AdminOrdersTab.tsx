import React, { useState } from 'react';
import {
  Download,
  Eye,
  MessageCircle,
  Search,
  Trash2,
  X,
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
  'approved',
  'preparing',
  'ready',
  'delivered',
  'cancelled',
];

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

  const openOrderModal = (order: Order) => {
    setSelectedOrder(order);
    setEditStatus(order.status);
    setEditEta(order.estimatedDelivery || '');
    setEditBatchNote(order.batchNote || '');
  };

  // Preserve server Express-first sorting
  const filtered = orders.filter((order) => {
    if (statusFilter !== 'all' && order.status !== statusFilter) return false;
    if (expressOnly && !order.isExpress) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      return (
        order.orderNumber.toLowerCase().includes(q) ||
        order.customerName.toLowerCase().includes(q) ||
        order.customerPhone.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleSaveOrder = async () => {
    if (!selectedOrder) return;
    setSaving(true);
    try {
      const res = await api.patch<{ order: Order }>(`/admin/orders/${selectedOrder._id}`, {
        status: editStatus,
        estimatedDelivery: editEta,
        batchNote: editBatchNote,
      });
      setSelectedOrder(res.order);
      onRefresh();
      notify(lang === 'ar' ? 'تم تحديث الطلب' : 'Order updated', 'success');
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

  const handleWhatsAppDispatch = (order: Order) => {
    const totalStr = formatMoney(order.total, order.currency, lang);
    const tplObj = settings?.whatsappTemplates;

    let template =
      lang === 'ar'
        ? tplObj?.orderReadyAr ||
          'أهلاً {customerName} 🍯\nطلبك رقم #{orderNumber} من متجر أوليفيا ({total}) جاهز الآن وفي طريقه إليك {eta}.'
        : tplObj?.orderReadyEn ||
          'Hello {customerName} 🍯\nYour Olivia order #{orderNumber} ({total}) is ready and on its way {eta}.';

    if (order.status === 'delivered') {
      template =
        (lang === 'ar' ? tplObj?.orderDeliveredAr : tplObj?.orderDeliveredEn) || template;
    } else if (order.status === 'received' || order.status === 'approved') {
      template =
        (lang === 'ar' ? tplObj?.orderConfirmedAr : tplObj?.orderConfirmedEn) || template;
    }

    const msg = template
      .replaceAll('{customerName}', order.customerName)
      .replaceAll('{orderNumber}', order.orderNumber)
      .replaceAll('{total}', totalStr)
      .replaceAll('{eta}', order.estimatedDelivery || '')
      .replaceAll('{giftLink}', '')
      .trim();

    const digits = order.customerPhone.replace(/\D+/g, '');
    const waDigits = digits.startsWith('0') && digits.length === 11 ? `20${digits.slice(1)}` : digits;
    window.open(`https://wa.me/${waDigits}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  };

  return (
    <div className="space-y-5">
      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          <div className="relative flex-1 min-w-[220px] max-w-sm">
            <Search className="pointer-events-none absolute top-1/2 start-3 -translate-y-1/2 h-4 w-4 text-[#6B5848]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-[#241A12]/15 bg-white py-2 ps-9 pe-3 text-xs focus:border-[#C98A1A] focus-visible:ring-2 focus-visible:ring-[#C98A1A]/40 focus:outline-none"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-[#241A12]/15 bg-white px-3 py-2 text-xs font-semibold"
          >
            <option value="all">{lang === 'ar' ? 'كل الحالات' : 'All Statuses'}</option>
            {ORDER_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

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

        <button
          type="button"
          onClick={() => exportOrdersToCsv(filtered)}
          className="inline-flex items-center gap-2 rounded-xl bg-[#241A12] px-4 py-2 text-xs font-semibold text-[#FCF9F2] hover:bg-[#9E650D] cursor-pointer"
        >
          <Download className="h-4 w-4 text-[#E5B85C]" />
          <span>{lang === 'ar' ? 'تصدير CSV / Excel' : 'Export CSV / Excel'}</span>
        </button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-2xl border border-[#241A12]/12 bg-[#FCF9F2]">
        <table className="w-full text-start text-xs">
          <thead className="border-b border-[#241A12]/10 bg-[#F4ECDD]/80 text-[#241A12]">
            <tr>
              <th className="p-3.5 text-start font-bold">{lang === 'ar' ? 'الطلب' : 'Order'}</th>
              <th className="p-3.5 text-start font-bold">{lang === 'ar' ? 'العميل' : 'Customer'}</th>
              <th className="p-3.5 text-start font-bold">{lang === 'ar' ? 'المحافظة' : 'Location'}</th>
              <th className="p-3.5 text-start font-bold">{lang === 'ar' ? 'الإجمالي' : 'Total'}</th>
              <th className="p-3.5 text-start font-bold">{lang === 'ar' ? 'الدفع' : 'Payment'}</th>
              <th className="p-3.5 text-start font-bold">{lang === 'ar' ? 'الحالة' : 'Status'}</th>
              <th className="p-3.5 text-end font-bold">{lang === 'ar' ? 'إجراءات' : 'Actions'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#241A12]/8">
            {filtered.map((order) => (
              <tr
                key={order._id}
                className={order.isExpress ? 'bg-[#C98A1A]/8' : 'hover:bg-[#F4ECDD]/35'}
              >
                <td className="p-3.5">
                  <div className="font-mono font-bold text-[#241A12]" dir="ltr">
                    {order.orderNumber}
                  </div>
                  {order.isExpress && (
                    <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-[#C98A1A] px-2 py-0.5 text-[10px] font-bold text-[#FCF9F2]">
                      <Zap className="h-2.5 w-2.5" />
                      EXPRESS 6-12H
                    </span>
                  )}
                </td>
                <td className="p-3.5">
                  <div className="font-semibold text-[#241A12]">{order.customerName}</div>
                  <div className="text-[#6B5848]" dir="ltr">
                    {order.customerPhone}
                  </div>
                </td>
                <td className="p-3.5 text-[#6B5848]">{order.shippingAddress.governorate}</td>
                <td className="p-3.5 font-bold text-[#241A12]">
                  {formatMoney(order.total, order.currency, lang)}
                </td>
                <td className="p-3.5">
                  <span className="font-medium text-[#241A12]">{order.paymentMethod}</span>
                  {order.paymentProofUrl && (
                    <span className="ms-1 text-[#4F6346] font-bold">✓</span>
                  )}
                </td>
                <td className="p-3.5">
                  <span className="rounded-full border border-[#241A12]/15 bg-white px-2.5 py-1 font-semibold uppercase text-[10px]">
                    {order.status}
                  </span>
                </td>
                <td className="p-3.5 text-end">
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openOrderModal(order)}
                      title="Inspect / Edit"
                      className="rounded-lg border border-[#241A12]/15 bg-white p-1.5 text-[#241A12] hover:border-[#C98A1A] cursor-pointer"
                    >
                      <Eye className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleWhatsAppDispatch(order)}
                      title={lang === 'ar' ? 'إرسال واتساب' : 'Send WhatsApp'}
                      className="rounded-lg bg-[#25D366]/15 border border-[#25D366]/40 p-1.5 text-[#15803D] hover:bg-[#25D366]/25 cursor-pointer"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(order)}
                      title="Delete Order"
                      className="rounded-lg border border-red-200 bg-red-50 p-1.5 text-red-700 hover:bg-red-100 cursor-pointer"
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

      {/* Inspect / Update Order Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#241A12]/55 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-[#C98A1A]/30 bg-[#FCF9F2] p-6 sm:p-8 shadow-2xl space-y-6">
            <div className="flex items-center justify-between border-b border-[#241A12]/10 pb-4">
              <div>
                <h3 className="font-display text-xl font-bold text-[#241A12]" dir="ltr">
                  #{selectedOrder.orderNumber}
                </h3>
                <p className="text-xs text-[#6B5848]">
                  {selectedOrder.customerName} — {selectedOrder.customerPhone}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="rounded-lg p-1.5 text-[#6B5848] hover:bg-[#F4ECDD] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 text-xs">
              <div className="rounded-2xl bg-[#F4ECDD]/60 p-4 space-y-1">
                <div className="font-bold text-[#241A12]">
                  {lang === 'ar' ? 'عنوان التوصيل' : 'Shipping Address'}
                </div>
                <p>
                  {selectedOrder.shippingAddress.governorate} —{' '}
                  {selectedOrder.shippingAddress.city}
                </p>
                <p>{selectedOrder.shippingAddress.street}</p>
                {selectedOrder.shippingAddress.notes && (
                  <p className="text-[#9E650D]">{selectedOrder.shippingAddress.notes}</p>
                )}
              </div>

              <div className="rounded-2xl bg-[#F4ECDD]/60 p-4 space-y-1.5">
                <div className="font-bold text-[#241A12]">
                  {lang === 'ar' ? 'بيانات الدفع والإيصال' : 'Payment & Receipt'}
                </div>
                <p>Method: {selectedOrder.paymentMethod}</p>
                {selectedOrder.paymentReference && (
                  <p>Ref: {selectedOrder.paymentReference}</p>
                )}
                {selectedOrder.paymentProofUrl && (
                  <a
                    href={selectedOrder.paymentProofUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-block rounded-lg bg-[#241A12] px-3 py-1.5 text-[11px] font-semibold text-[#FCF9F2]"
                  >
                    {lang === 'ar' ? 'فتح صورة إيصال التحويل (GridFS)' : 'View Payment Proof (GridFS)'}
                  </a>
                )}
              </div>
            </div>

            {/* Items */}
            <div className="space-y-2">
              <div className="text-xs font-bold text-[#241A12]">
                {lang === 'ar' ? 'المنتجات المطلوبة' : 'Order Items'}
              </div>
              {selectedOrder.items.map((item, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between rounded-xl border border-[#241A12]/10 bg-white p-3 text-xs"
                >
                  <div>
                    <span className="font-bold">{lang === 'ar' ? item.nameAr : item.nameEn}</span>{' '}
                    <span className="text-[#6B5848]">
                      ({lang === 'ar' ? item.variantLabelAr : item.variantLabelEn}) × {item.quantity}
                    </span>
                    {item.customFieldValues?.map((cf) => (
                      <div key={cf.fieldId} className="text-[11px] text-[#9E650D]">
                        {lang === 'ar' ? cf.labelAr : cf.labelEn}: {cf.value}
                      </div>
                    ))}
                  </div>
                  <span className="font-bold">
                    {formatMoney(item.lineTotal, selectedOrder.currency, lang)}
                  </span>
                </div>
              ))}
            </div>

            {/* Admin Status & Gift Controls */}
            <div className="grid gap-4 sm:grid-cols-2 border-t border-[#241A12]/10 pt-4">
              <div>
                <label className="block text-xs font-semibold text-[#241A12] mb-1.5">
                  {lang === 'ar' ? 'حالة الطلب' : 'Order Status'}
                </label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as OrderStatus)}
                  className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3 py-2 text-xs font-semibold"
                >
                  {ORDER_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#241A12] mb-1.5">
                  {lang === 'ar' ? 'موعد التوصيل المتوقع' : 'Estimated Delivery'}
                </label>
                <input
                  type="text"
                  value={editEta}
                  onChange={(e) => setEditEta(e.target.value)}
                  className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3 py-2 text-xs"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#241A12] mb-1.5">
                  {lang === 'ar' ? 'ملاحظة التشغيلة / الحصاد' : 'Batch / Harvest Note'}
                </label>
                <input
                  type="text"
                  value={editBatchNote}
                  onChange={(e) => setEditBatchNote(e.target.value)}
                  className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3 py-2 text-xs"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => handleWhatsAppDispatch(selectedOrder)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#25D366] px-4 py-2.5 text-xs font-semibold text-white hover:opacity-95 cursor-pointer"
              >
                <MessageCircle className="h-4 w-4" />
                <span>{lang === 'ar' ? 'إرسال رسالة واتساب للعميل' : 'Send WhatsApp Message'}</span>
              </button>

              <button
                type="button"
                disabled={saving}
                onClick={handleSaveOrder}
                className="rounded-xl bg-[#241A12] px-6 py-2.5 text-xs font-semibold text-[#FCF9F2] hover:bg-[#9E650D] cursor-pointer"
              >
                {saving
                  ? '...'
                  : lang === 'ar'
                  ? 'حفظ التعديلات'
                  : 'Save Changes'}
              </button>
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
