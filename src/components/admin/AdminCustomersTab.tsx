import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';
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

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto rounded-2xl border border-[#241A12]/12 bg-[#FCF9F2]">
        <table className="w-full text-start text-xs">
          <thead className="border-b border-[#241A12]/10 bg-[#F4ECDD]/80">
            <tr>
              <th className="p-3.5 text-start font-bold">{lang === 'ar' ? 'العميل' : 'Customer'}</th>
              <th className="p-3.5 text-start font-bold">{lang === 'ar' ? 'التواصل' : 'Contact'}</th>
              <th className="p-3.5 text-start font-bold">{lang === 'ar' ? 'المحافظة' : 'Governorate'}</th>
              <th className="p-3.5 text-start font-bold">{lang === 'ar' ? 'عدد الطلبات' : 'Orders'}</th>
              <th className="p-3.5 text-start font-bold">{lang === 'ar' ? 'إجمالي الإنفاق' : 'Total Spend'}</th>
              <th className="p-3.5 text-end font-bold">{lang === 'ar' ? 'حذف' : 'Delete'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#241A12]/8">
            {customers.map((c) => (
              <tr key={c.id} className="hover:bg-[#F4ECDD]/35">
                <td className="p-3.5 font-bold text-[#241A12]">{c.name}</td>
                <td className="p-3.5">
                  <div>{c.email}</div>
                  <div className="text-[#6B5848]" dir="ltr">
                    {c.phone}
                  </div>
                </td>
                <td className="p-3.5 text-[#6B5848]">{c.defaultGovernorate || '-'}</td>
                <td className="p-3.5 font-bold">{c.orderCount}</td>
                <td className="p-3.5 font-semibold text-[#9E650D]">
                  {formatMoney(c.totalSpentEgp, 'EGP', lang)}
                  {c.totalSpentUsd > 0 ? ` / ${formatMoney(c.totalSpentUsd, 'USD', lang)}` : ''}
                </td>
                <td className="p-3.5 text-end">
                  <button
                    type="button"
                    onClick={() => setConfirmTarget(c)}
                    className="rounded-lg border border-red-200 bg-red-50 p-1.5 text-red-700 hover:bg-red-100 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </td>
              </tr>
            ))}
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
