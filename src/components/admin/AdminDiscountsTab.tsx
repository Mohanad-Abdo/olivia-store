import React, { useState } from 'react';
import { Plus, Power, Trash2, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { Category, Discount, Product } from '../../types';

interface AdminDiscountsTabProps {
  discounts: Discount[];
  categories: Category[];
  products: Product[];
  onRefresh: () => void;
}

export const AdminDiscountsTab: React.FC<AdminDiscountsTabProps> = ({
  discounts,
  categories,
  products,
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

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-xs text-[#6B5848]">
          {lang === 'ar'
            ? 'الخصومات النشطة تغذي شريط العروض العلوي في المتجر تلقائيًا وتختفي فور إيقافها.'
            : 'Active discounts automatically power the storefront Promo Ticker and hide when disabled.'}
        </p>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#241A12] px-4 py-2.5 text-xs font-semibold text-[#FCF9F2] hover:bg-[#9E650D] cursor-pointer"
        >
          <Plus className="h-4 w-4 text-[#E5B85C]" />
          <span>{lang === 'ar' ? 'إضافة خصم / كوبون' : 'Add Discount'}</span>
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {discounts.map((d) => (
          <div
            key={d._id}
            className={`rounded-2xl border p-5 space-y-3 ${
              d.isActive
                ? 'border-[#C98A1A] bg-[#FCF9F2]'
                : 'border-[#241A12]/10 bg-[#F4ECDD]/40 opacity-75'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-display text-base font-bold text-[#241A12]">
                  {lang === 'ar' ? d.nameAr : d.nameEn}
                </h3>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded-md bg-[#241A12] px-2 py-0.5 font-mono font-bold text-[#E5B85C]">
                    {d.code || (lang === 'ar' ? 'خصم تلقائي' : 'AUTO')}
                  </span>
                  <span className="font-semibold text-[#9E650D]">
                    {d.type === 'percentage'
                      ? `${d.percentageValue}%`
                      : `${d.valueEgp} EGP / $${d.valueUsd}`}
                  </span>
                  <span className="text-[#6B5848]">
                    ({d.scope}) • {lang === 'ar' ? 'الاستخدام:' : 'Used:'} {d.usedCount}
                    {d.usageLimit ? ` / ${d.usageLimit}` : ''}
                  </span>
                </div>
              </div>

              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => toggleActive(d)}
                  title={d.isActive ? 'Pause' : 'Activate'}
                  className={`rounded-lg p-1.5 cursor-pointer ${
                    d.isActive
                      ? 'bg-[#4F6346]/15 text-[#4F6346]'
                      : 'bg-[#241A12]/10 text-[#6B5848]'
                  }`}
                >
                  <Power className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setEditing(d)}
                  className="rounded-lg border border-[#241A12]/15 bg-white px-2.5 py-1 text-xs font-semibold cursor-pointer"
                >
                  {lang === 'ar' ? 'تعديل' : 'Edit'}
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(d._id)}
                  className="rounded-lg bg-red-50 p-1.5 text-red-700 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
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
