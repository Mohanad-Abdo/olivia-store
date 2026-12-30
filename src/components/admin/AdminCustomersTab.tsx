import React, { useState } from 'react';
import { MessageCircle, Trash2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { formatMoney } from '../../utils/currency';

export interface AdminCustomerRow {
  id: string;
  name: string;
  email: string;
  phone: string;
  defaultGovernorate: string;
  createdAt: string;
  lastOrderAt?: string;
  orderCount: number;
  totalSpentEgp: number;
  totalSpentUsd: number;
}

interface AdminCustomersTabProps {
  customers: AdminCustomerRow[];
  onRefresh: () => void;
}

export const AdminCustomersTab: React.FC<AdminCustomersTabProps> = ({
  customers,
  onRefresh,
}) => {
  const { lang, notify } = useApp();
  const [confirmTarget, setConfirmTarget] = useState<AdminCustomerRow | null>(null);

  const handleDelete = async () => {
    if (!confirmTarget) return;
    try {
      await api.del(`/admin/customers/${confirmTarget.id}`);
      setConfirmTarget(null);
      onRefresh();
      notify(lang === 'ar' ? 'تم حذف العميل' : 'Customer deleted', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Delete failed', 'error');
    }
  };

  const openWhatsApp = (phone: string) => {
    const digits = phone.replace(/\D+/g, '');
    if (!digits) return;
    const waDigits = digits.startsWith('0') && digits.length === 11 ? `20${digits.slice(1)}` : digits;
    window.open(`https://wa.me/${waDigits}`, '_blank', 'noopener');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#241A12]">
            {lang === 'ar' ? 'العملاء' : 'Customers'}
          </h1>
          <p className="text-xs sm:text-sm text-[#6B5848]">
            {lang === 'ar'
              ? 'الحسابات المسجلة وتفاصيل الطلبات والتواصل السريع عبر واتساب.'
              : 'Registered customer accounts, order counts, spend totals, and 1-click WhatsApp.'}
          </p>
        </div>
        <span className="rounded-full border border-[#241A12]/12 bg-white px-3.5 py-1.5 text-xs font-bold text-[#241A12]">
          {customers.length} {lang === 'ar' ? 'إجمالي' : 'Total'}
        </span>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[#241A12]/10 bg-white shadow-2xs">
        <table className="w-full text-start text-xs">
          <thead className="border-b border-[#241A12]/8 bg-[#FCF9F2] text-[#6B5848]">
            <tr>
              <th className="p-3.5 text-start font-bold uppercase tracking-wider text-[10px]">
                {lang === 'ar' ? 'العميل' : 'Customer'}
              </th>
              <th className="p-3.5 text-start font-bold uppercase tracking-wider text-[10px]">
                {lang === 'ar' ? 'واتساب' : 'WhatsApp'}
              </th>
              <th className="p-3.5 text-start font-bold uppercase tracking-wider text-[10px]">
                {lang === 'ar' ? 'الطلبات' : 'Orders'}
              </th>
              <th className="p-3.5 text-start font-bold uppercase tracking-wider text-[10px]">
                {lang === 'ar' ? 'إجمالي الإنفاق' : 'Total Spent'}
              </th>
              <th className="p-3.5 text-start font-bold uppercase tracking-wider text-[10px]">
                {lang === 'ar' ? 'آخر نشاط' : 'Last Activity'}
              </th>
              <th className="p-3.5 text-end font-bold uppercase tracking-wider text-[10px]">
                {lang === 'ar' ? 'إجراءات' : 'Actions'}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#241A12]/8">
            {customers.map((c) => {
              const lastDate = c.lastOrderAt || c.createdAt;
              return (
                <tr key={c.id} className="hover:bg-[#F4ECDD]/30">
                  <td className="p-3.5">
                    <div className="font-bold text-[#241A12]">{c.name}</div>
                    <div className="text-[11px] text-[#6B5848]">{c.email}</div>
                  </td>
                  <td className="p-3.5 text-[#241A12]" dir="ltr">
                    {c.phone || '—'}
                  </td>
                  <td className="p-3.5 font-bold text-[#241A12]">{c.orderCount}</td>
                  <td className="p-3.5 font-bold text-[#9E650D]">
                    {formatMoney(c.totalSpentEgp, 'EGP', lang)}
                    {c.totalSpentUsd > 0 ? ` / ${formatMoney(c.totalSpentUsd, 'USD', lang)}` : ''}
                  </td>
                  <td className="p-3.5 text-[#6B5848]">
                    {lastDate
                      ? new Date(lastDate).toLocaleDateString(
                          lang === 'ar' ? 'ar-EG' : 'en-US',
                          { month: 'short', day: 'numeric', year: 'numeric' }
                        )
                      : '—'}
                  </td>
                  <td className="p-3.5 text-end">
                    <div className="inline-flex items-center gap-1.5">
                      {c.phone && (
                        <button
                          type="button"
                          onClick={() => openWhatsApp(c.phone)}
                          className="inline-flex items-center gap-1 rounded-full bg-[#16A34A] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#15803D] cursor-pointer"
                        >
                          <MessageCircle className="h-3 w-3" />
                          <span>{lang === 'ar' ? 'واتساب' : 'WhatsApp'}</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setConfirmTarget(c)}
                        title={lang === 'ar' ? 'حذف' : 'Delete'}
                        className="rounded-lg border border-red-200 bg-red-50 p-1.5 text-red-700 hover:bg-red-100 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {confirmTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#241A12]/55 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-[#FCF9F2] p-6 shadow-2xl space-y-4">
            <h4 className="font-display text-lg font-bold text-[#241A12]">
              {lang === 'ar' ? 'تأكيد حذف الحساب' : 'Confirm Customer Deletion'}
            </h4>
            <p className="text-xs text-[#6B5848]">
              {lang === 'ar'
                ? `هل تريد حذف حساب ${confirmTarget.name} (${confirmTarget.email})؟`
                : `Delete customer ${confirmTarget.name} (${confirmTarget.email})?`}
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmTarget(null)}
                className="rounded-xl border border-[#241A12]/20 px-4 py-2 text-xs font-semibold cursor-pointer"
              >
                {lang === 'ar' ? 'إلغاء' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={handleDelete}
                className="rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                {lang === 'ar' ? 'حذف' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
