import React, { useMemo, useState } from 'react';
import { Pause, Pencil, Play, Plus, Sparkles, Tag, Trash2, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { Category, Discount, Order, Product } from '../../types';
import { formatMoney } from '../../utils/currency';

interface AdminDiscountsTabProps {
  discounts: Discount[];
  categories: Category[];
  products: Product[];
  orders?: Order[];
  onRefresh: () => void;
}

export const AdminDiscountsTab: React.FC<AdminDiscountsTabProps> = ({
  discounts,
  categories,
  products,
  orders = [],
  onRefresh,
}) => {
  const { lang, refreshPromos, notify } = useApp();
  const [editing, setEditing] = useState<Partial<Discount> | null>(null);

  const openNew = () => {
    setEditing({
      nameAr: '',
      nameEn: '',
      code: '',
      type: 'percentage',
      percentageValue: 10,
      valueEgp: 50,
      valueUsd: 2,
      scope: 'storewide',
      targetCategoryIds: [],
      targetProductIds: [],
      minSubtotalEgp: 0,
      minSubtotalUsd: 0,
      isActive: true,
      bannerTextAr: '',
      bannerTextEn: '',
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    try {
      const payload = {
        ...editing,
        code: editing.code?.trim() ? editing.code.trim().toUpperCase() : undefined,
        startsAt: editing.startsAt ? new Date(editing.startsAt).toISOString() : null,
        endsAt: editing.endsAt ? new Date(editing.endsAt).toISOString() : null,
      };
      if (editing._id) {
        await api.put(`/discounts/${editing._id}`, payload);
      } else {
        await api.post('/discounts', payload);
      }
      setEditing(null);
      onRefresh();
      refreshPromos();
      notify(lang === 'ar' ? 'تم حفظ الخصم' : 'Discount saved', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Save failed', 'error');
    }
  };

  const toggleActive = async (d: Discount) => {
    try {
      await api.put(`/discounts/${d._id}`, { isActive: !d.isActive });
      onRefresh();
      refreshPromos();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Toggle failed', 'error');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await api.del(`/discounts/${id}`);
      onRefresh();
      refreshPromos();
      notify(lang === 'ar' ? 'تم حذف الخصم' : 'Discount deleted', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Delete failed', 'error');
    }
  };

  const stats = useMemo(() => {
    const activeCount = discounts.filter((d) => d.isActive).length;
    const inactiveCount = discounts.length - activeCount;
    const validOrders = orders.filter((o) => o.status !== 'cancelled' && (o.discountTotal || 0) > 0);
    const totalSavedEgp = validOrders
      .filter((o) => o.currency === 'EGP')
      .reduce((sum, o) => sum + (o.discountTotal || 0), 0);
    const popular = [...discounts].sort((a, b) => (b.usedCount || 0) - (a.usedCount || 0))[0];
    return {
      activeCount,
      inactiveCount,
      discountedOrdersCount: validOrders.length,
      totalSavedEgp,
      popular,
    };
  }, [discounts, orders]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#241A12]">
            {lang === 'ar' ? 'الخصومات والعروض' : 'Discounts & Promotions'}
          </h1>
          <p className="text-xs sm:text-sm text-[#6B5848]">
            {lang === 'ar'
              ? 'إنشاء عروض تلقائية على المتجر/الفئات/المنتجات أو كوبونات خصم — تغذي شريط العروض تلقائياً.'
              : 'Create automatic storewide/category/product offers or checkout coupon codes.'}
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#241A12] to-[#3B2A1A] px-4 py-2.5 text-xs font-semibold text-[#FCF9F2] hover:from-[#9E650D] hover:to-[#C98A1A] transition-colors cursor-pointer"
        >
          <Plus className="h-4 w-4 text-[#F4C451]" />
          <span>{lang === 'ar' ? 'إنشاء عرض / كوبون' : 'Create Promotion'}</span>
        </button>
      </div>

      {/* 4 Summary KPI Cards + Most Popular Promo Card */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-2xl border border-[#241A12]/10 bg-white p-4 space-y-1">
          <div className="text-[11px] font-semibold text-[#6B5848]">
            {lang === 'ar' ? 'العروض النشطة' : 'Active Discounts'}
          </div>
          <div className="text-2xl font-bold text-[#241A12]">{stats.activeCount}</div>
        </div>
        <div className="rounded-2xl border border-[#241A12]/10 bg-white p-4 space-y-1">
          <div className="text-[11px] font-semibold text-[#6B5848]">
            {lang === 'ar' ? 'متوقفة / منتهية' : 'Expired / Inactive'}
          </div>
          <div className="text-2xl font-bold text-[#241A12]">{stats.inactiveCount}</div>
        </div>
        <div className="rounded-2xl border border-[#241A12]/10 bg-white p-4 space-y-1">
          <div className="text-[11px] font-semibold text-[#6B5848]">
            {lang === 'ar' ? 'طلبات استخدمت خصم' : 'Discounted Orders'}
          </div>
          <div className="text-2xl font-bold text-[#241A12]">{stats.discountedOrdersCount}</div>
        </div>
        <div className="rounded-2xl border border-[#241A12]/10 bg-white p-4 space-y-1">
          <div className="text-[11px] font-semibold text-[#6B5848]">
            {lang === 'ar' ? 'إجمالي توفير العملاء' : 'Total Saved by Customers'}
          </div>
          <div className="text-xl font-bold text-[#9E650D]">
            {formatMoney(stats.totalSavedEgp, 'EGP', lang)}
          </div>
        </div>
        <div className="rounded-2xl bg-gradient-to-br from-[#241A12] to-[#3B2A1A] p-4 text-[#FCF9F2] space-y-1">
          <div className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#F4C451]">
            <Sparkles className="h-3 w-3" />
            <span>{lang === 'ar' ? 'الأكثر استخداماً' : 'Most Popular'}</span>
          </div>
          <div className="font-display text-sm font-bold truncate">
            {stats.popular
              ? lang === 'ar'
                ? stats.popular.nameAr
                : stats.popular.nameEn
              : lang === 'ar'
              ? 'لا يوجد'
              : 'None yet'}
          </div>
          <div className="text-[11px] text-[#F4ECDD]/70">
            {stats.popular
              ? `${stats.popular.usedCount || 0} ${lang === 'ar' ? 'مرة' : 'uses'}`
              : '—'}
          </div>
        </div>
      </div>

      {/* Promotions Table with Play/Pause, Edit & Delete */}
      <div className="overflow-x-auto rounded-2xl border border-[#241A12]/10 bg-white shadow-2xs">
        <table className="w-full text-start text-xs">
          <thead className="border-b border-[#241A12]/8 bg-[#FCF9F2] text-[#6B5848]">
            <tr>
              <th className="p-3.5 text-start font-bold uppercase tracking-wider text-[10px]">
                {lang === 'ar' ? 'العرض' : 'Promotion'}
              </th>
              <th className="p-3.5 text-start font-bold uppercase tracking-wider text-[10px]">
                {lang === 'ar' ? 'القيمة' : 'Value'}
              </th>
              <th className="p-3.5 text-start font-bold uppercase tracking-wider text-[10px]">
                {lang === 'ar' ? 'النطاق' : 'Scope'}
              </th>
              <th className="p-3.5 text-start font-bold uppercase tracking-wider text-[10px]">
                {lang === 'ar' ? 'الكوبون' : 'Coupon'}
              </th>
              <th className="p-3.5 text-start font-bold uppercase tracking-wider text-[10px]">
                {lang === 'ar' ? 'الجدول' : 'Schedule'}
              </th>
              <th className="p-3.5 text-start font-bold uppercase tracking-wider text-[10px]">
                {lang === 'ar' ? 'الحالة' : 'Status'}
              </th>
              <th className="p-3.5 text-end font-bold uppercase tracking-wider text-[10px]">
                {lang === 'ar' ? 'إجراءات' : 'Actions'}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#241A12]/8">
            {discounts.map((d) => (
              <tr key={d._id} className="hover:bg-[#F4ECDD]/30">
                <td className="p-3.5">
                  <div className="font-bold text-[#241A12]">
                    {lang === 'ar' ? d.nameAr : d.nameEn}
                  </div>
                  <div className="text-[11px] text-[#6B5848] max-w-[240px] truncate">
                    {lang === 'ar' ? d.bannerTextAr : d.bannerTextEn}
                  </div>
                </td>
                <td className="p-3.5 font-bold text-[#9E650D]">
                  {d.type === 'percentage'
                    ? `${d.percentageValue}% OFF`
                    : `${d.valueEgp} EGP / $${d.valueUsd} OFF`}
                </td>
                <td className="p-3.5 capitalize text-[#6B5848]">{d.scope}</td>
                <td className="p-3.5">
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#C98A1A]/35 bg-[#FCF9F2] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#241A12]">
                    <Tag className="h-3 w-3 text-[#C98A1A]" />
                    <span>{d.code || (lang === 'ar' ? 'تلقائي' : 'Automatic')}</span>
                  </span>
                </td>
                <td className="p-3.5 text-[11px] text-[#6B5848]">
                  {d.startsAt || d.endsAt
                    ? `${d.startsAt ? new Date(d.startsAt).toLocaleDateString() : '—'} → ${
                        d.endsAt ? new Date(d.endsAt).toLocaleDateString() : '∞'
                      }`
                    : lang === 'ar'
                    ? 'دائم'
                    : 'Always'}
                </td>
                <td className="p-3.5">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      d.isActive
                        ? 'bg-[#4F6346]/12 text-[#4F6346]'
                        : 'bg-[#241A12]/10 text-[#6B5848]'
                    }`}
                  >
                    {d.isActive ? (lang === 'ar' ? 'نشط' : 'Active') : lang === 'ar' ? 'متوقف' : 'Paused'}
                  </span>
                </td>
                <td className="p-3.5 text-end">
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => toggleActive(d)}
                      title={d.isActive ? (lang === 'ar' ? 'إيقاف' : 'Pause') : lang === 'ar' ? 'تشغيل' : 'Activate'}
                      className={`rounded-lg border p-1.5 cursor-pointer ${
                        d.isActive
                          ? 'border-[#C98A1A]/40 bg-[#FCF9F2] text-[#9E650D] hover:bg-[#C98A1A] hover:text-white'
                          : 'border-[#4F6346]/30 bg-[#4F6346]/10 text-[#4F6346] hover:bg-[#4F6346] hover:text-white'
                      }`}
                    >
                      {d.isActive ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditing(d)}
                      title={lang === 'ar' ? 'تعديل' : 'Edit'}
                      className="rounded-lg border border-[#241A12]/15 bg-white p-1.5 text-[#241A12] hover:border-[#C98A1A] cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(d._id)}
                      title={lang === 'ar' ? 'حذف' : 'Delete'}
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

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#241A12]/55 p-4">
          <form
            onSubmit={handleSave}
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-[#FCF9F2] p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-bold">
                {editing._id ? 'Edit Discount' : 'New Discount / Coupon'}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="p-1.5 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold mb-1">Name (AR) *</label>
                <input
                  type="text"
                  required
                  value={editing.nameAr || ''}
                  onChange={(e) => setEditing({ ...editing, nameAr: e.target.value })}
                  className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Name (EN) *</label>
                <input
                  type="text"
                  required
                  value={editing.nameEn || ''}
                  onChange={(e) => setEditing({ ...editing, nameEn: e.target.value })}
                  className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Coupon Code (leave blank for automatic)
                </label>
                <input
                  type="text"
                  value={editing.code || ''}
                  onChange={(e) => setEditing({ ...editing, code: e.target.value })}
                  className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3 py-2 text-xs uppercase"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Type</label>
                <select
                  value={editing.type || 'percentage'}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      type: e.target.value as 'percentage' | 'fixed',
                    })
                  }
                  className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3 py-2 text-xs"
                >
                  <option value="percentage">Percentage (%)</option>
                  <option value="fixed">Fixed Amount</option>
                </select>
              </div>

              {editing.type === 'percentage' ? (
                <div>
                  <label className="block text-xs font-semibold mb-1">Percentage (%)</label>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={editing.percentageValue ?? 10}
                    onChange={(e) =>
                      setEditing({ ...editing, percentageValue: Number(e.target.value) })
                    }
                    className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3 py-2 text-xs"
                  />
                </div>
              ) : (
                <>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Fixed EGP</label>
                    <input
                      type="number"
                      min={0}
                      value={editing.valueEgp ?? 0}
                      onChange={(e) =>
                        setEditing({ ...editing, valueEgp: Number(e.target.value) })
                      }
                      className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Fixed USD</label>
                    <input
                      type="number"
                      min={0}
                      value={editing.valueUsd ?? 0}
                      onChange={(e) =>
                        setEditing({ ...editing, valueUsd: Number(e.target.value) })
                      }
                      className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3 py-2 text-xs"
                    />
                  </div>
                </>
              )}

              <div>
                <label className="block text-xs font-semibold mb-1">Scope</label>
                <select
                  value={editing.scope || 'storewide'}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      scope: e.target.value as 'storewide' | 'category' | 'product',
                    })
                  }
                  className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3 py-2 text-xs"
                >
                  <option value="storewide">Storewide</option>
                  <option value="category">Specific Categories</option>
                  <option value="product">Specific Products</option>
                </select>
              </div>
            </div>

            {editing.scope === 'category' && (
              <div>
                <label className="block text-xs font-semibold mb-1">Target Categories</label>
                <div className="flex flex-wrap gap-2">
                  {categories.map((cat) => {
                    const checked = editing.targetCategoryIds?.includes(cat._id);
                    return (
                      <label key={cat._id} className="inline-flex items-center gap-1.5 text-xs bg-white px-2.5 py-1 rounded-lg border border-[#241A12]/15">
                        <input
                          type="checkbox"
                          checked={Boolean(checked)}
                          onChange={(e) => {
                            const current = editing.targetCategoryIds || [];
                            setEditing({
                              ...editing,
                              targetCategoryIds: e.target.checked
                                ? [...current, cat._id]
                                : current.filter((id) => id !== cat._id),
                            });
                          }}
                        />
                        <span>{lang === 'ar' ? cat.nameAr : cat.nameEn}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}

            {editing.scope === 'product' && (
              <div>
                <label className="block text-xs font-semibold mb-1">Target Products</label>
                <div className="max-h-36 overflow-y-auto flex flex-wrap gap-2 border border-[#241A12]/10 rounded-xl p-2 bg-white">
                  {products.map((prod) => {
                    const checked = editing.targetProductIds?.includes(prod._id);
                    return (
                      <label key={prod._id} className="inline-flex items-center gap-1.5 text-xs">
                        <input
                          type="checkbox"
                          checked={Boolean(checked)}
                          onChange={(e) => {
                            const current = editing.targetProductIds || [];
                            setEditing({
                              ...editing,
                              targetProductIds: e.target.checked
                                ? [...current, prod._id]
                                : current.filter((id) => id !== prod._id),
                            });
                          }}
                        />
                        <span>{lang === 'ar' ? prod.nameAr : prod.nameEn}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold mb-1">Min Subtotal EGP</label>
                <input
                  type="number"
                  min={0}
                  value={editing.minSubtotalEgp ?? 0}
                  onChange={(e) =>
                    setEditing({ ...editing, minSubtotalEgp: Number(e.target.value) })
                  }
                  className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Usage Limit (Optional)</label>
                <input
                  type="number"
                  min={1}
                  value={editing.usageLimit ?? ''}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      usageLimit: e.target.value ? Number(e.target.value) : undefined,
                    })
                  }
                  className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Ticker Banner (AR)</label>
                <input
                  type="text"
                  value={editing.bannerTextAr || ''}
                  onChange={(e) => setEditing({ ...editing, bannerTextAr: e.target.value })}
                  className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Ticker Banner (EN)</label>
                <input
                  type="text"
                  value={editing.bannerTextEn || ''}
                  onChange={(e) => setEditing({ ...editing, bannerTextEn: e.target.value })}
                  className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3 py-2 text-xs"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-[#241A12] py-3 text-xs font-semibold text-[#FCF9F2] hover:bg-[#9E650D] cursor-pointer"
            >
              {lang === 'ar' ? 'حفظ الخصم' : 'Save Discount'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
