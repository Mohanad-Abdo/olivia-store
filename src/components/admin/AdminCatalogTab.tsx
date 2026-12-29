import React, { useState } from 'react';
import { FolderPlus, Pencil, Plus, Trash2, Upload, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { Category, Product, ProductCustomField, ProductVariant } from '../../types';
import { formatMoney } from '../../utils/currency';

interface AdminCatalogTabProps {
  categories: Category[];
  products: Product[];
  onRefresh: () => void;
}

const emptyVariant = (): ProductVariant => ({
  id: `v-${Date.now()}`,
  labelAr: 'نصف كيلو (500 جم)',
  labelEn: '500g Jar',
  priceEgp: 300,
  priceUsd: 6,
  stock: 20,
});

export const AdminCatalogTab: React.FC<AdminCatalogTabProps> = ({
  categories,
  products,
  onRefresh,
}) => {
  const { lang, notify } = useApp();
  const [subTab, setSubTab] = useState<'products' | 'categories'>('products');

  // Category Form Modal State
  const [editingCat, setEditingCat] = useState<Partial<Category> | null>(null);

  // Product Form Modal State
  const [editingProd, setEditingProd] = useState<Partial<Product> | null>(null);
  const [uploadingImgs, setUploadingImgs] = useState(false);

  const openNewCategory = () => {
    setEditingCat({
      slug: '',
      nameAr: '',
      nameEn: '',
      descriptionAr: '',
      descriptionEn: '',
      icon: 'Sparkles',
      sortOrder: categories.length + 1,
      isActive: true,
    });
  };

  const saveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCat) return;
    try {
      if (editingCat._id) {
        await api.put(`/categories/${editingCat._id}`, editingCat);
      } else {
        await api.post('/categories', editingCat);
      }
      setEditingCat(null);
      onRefresh();
      notify(lang === 'ar' ? 'تم حفظ الفئة' : 'Category saved', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Save failed', 'error');
    }
  };

  const deleteCategory = async (cat: Category) => {
    try {
      await api.del(`/categories/${cat._id}`);
      onRefresh();
      notify(lang === 'ar' ? 'تم حذف الفئة' : 'Category deleted', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Cannot delete category', 'error');
    }
  };

  const openNewProduct = () => {
    setEditingProd({
      slug: '',
      nameAr: '',
      nameEn: '',
      shortDescAr: '',
      shortDescEn: '',
      fullDescAr: '',
      fullDescEn: '',
      categoryId: categories[0]?._id || '',
      images: [],
      variants: [emptyVariant()],
      tastingNotesAr: '',
      tastingNotesEn: '',
      floralSourceAr: '',
      floralSourceEn: '',
      originAr: '',
      originEn: '',
      purityBadgeAr: 'نقاء مختبري 100%',
      purityBadgeEn: '100% Lab-Tested Pure',
      ingredientsAr: '',
      ingredientsEn: '',
      usageTipsAr: '',
      usageTipsEn: '',
      batchCertificate: '',
      viscosityLevel: 4,
      badges: ['raw_unfiltered'],
      pairingSlugs: [],
      customFields: [],
      isFeatured: false,
      isActive: true,
      sortOrder: products.length + 1,
    });
  };

  const handleProductImagesUpload = async (files: FileList | null) => {
    if (!files || !editingProd) return;
    setUploadingImgs(true);
    try {
      const res = await api.uploadProductImages(Array.from(files));
      const urls = res.files.map((f) => f.url);
      setEditingProd((prev) =>
        prev ? { ...prev, images: [...(prev.images || []), ...urls] } : null
      );
      notify(lang === 'ar' ? 'تم رفع الصور إلى GridFS' : 'Images uploaded to GridFS', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Image upload failed', 'error');
    } finally {
      setUploadingImgs(false);
    }
  };

  const saveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProd) return;
    try {
      if (editingProd._id) {
        await api.put(`/products/${editingProd._id}`, editingProd);
      } else {
        await api.post('/products', editingProd);
      }
      setEditingProd(null);
      onRefresh();
      notify(lang === 'ar' ? 'تم حفظ المنتج بنجاح' : 'Product saved', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Save failed', 'error');
    }
  };

  const deleteProduct = async (id: string) => {
    try {
      await api.del(`/products/${id}`);
      onRefresh();
      notify(lang === 'ar' ? 'تم حذف المنتج' : 'Product deleted', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Delete failed', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2 rounded-xl bg-[#F4ECDD] p-1">
          <button
            type="button"
            onClick={() => setSubTab('products')}
            className={`rounded-lg px-4 py-2 text-xs font-semibold cursor-pointer ${
              subTab === 'products' ? 'bg-[#241A12] text-[#FCF9F2]' : 'text-[#6B5848]'
            }`}
          >
            {lang === 'ar' ? `المنتجات (${products.length})` : `Products (${products.length})`}
          </button>
          <button
            type="button"
            onClick={() => setSubTab('categories')}
            className={`rounded-lg px-4 py-2 text-xs font-semibold cursor-pointer ${
              subTab === 'categories' ? 'bg-[#241A12] text-[#FCF9F2]' : 'text-[#6B5848]'
            }`}
          >
            {lang === 'ar' ? `الفئات (${categories.length})` : `Categories (${categories.length})`}
          </button>
        </div>

        {subTab === 'products' ? (
          <button
            type="button"
            onClick={openNewProduct}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#241A12] px-4 py-2.5 text-xs font-semibold text-[#FCF9F2] hover:bg-[#9E650D] cursor-pointer"
          >
            <Plus className="h-4 w-4 text-[#E5B85C]" />
            <span>{lang === 'ar' ? 'إضافة منتج جديد' : 'Add Product'}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={openNewCategory}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#241A12] px-4 py-2.5 text-xs font-semibold text-[#FCF9F2] hover:bg-[#9E650D] cursor-pointer"
          >
            <FolderPlus className="h-4 w-4 text-[#E5B85C]" />
            <span>{lang === 'ar' ? 'إضافة فئة جديدة' : 'Add Category'}</span>
          </button>
        )}
      </div>

      {/* Products List */}
      {subTab === 'products' ? (
        <div className="overflow-x-auto rounded-2xl border border-[#241A12]/12 bg-[#FCF9F2]">
          <table className="w-full text-start text-xs">
            <thead className="border-b border-[#241A12]/10 bg-[#F4ECDD]/80">
              <tr>
                <th className="p-3.5 text-start font-bold">{lang === 'ar' ? 'المنتج' : 'Product'}</th>
                <th className="p-3.5 text-start font-bold">{lang === 'ar' ? 'الفئة' : 'Category'}</th>
                <th className="p-3.5 text-start font-bold">{lang === 'ar' ? 'السعر' : 'Price Range'}</th>
                <th className="p-3.5 text-start font-bold">{lang === 'ar' ? 'المخزون' : 'Stock'}</th>
                <th className="p-3.5 text-end font-bold">{lang === 'ar' ? 'إجراءات' : 'Actions'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#241A12]/8">
              {products.map((prod) => {
                const totalStock = prod.variants.reduce((s, v) => s + v.stock, 0);
                const minEgp = Math.min(...prod.variants.map((v) => v.priceEgp));
                return (
                  <tr key={prod._id} className="hover:bg-[#F4ECDD]/35">
                    <td className="p-3.5 flex items-center gap-3">
                      {prod.images[0] && (
                        <img
                          src={prod.images[0]}
                          alt=""
                          className="h-10 w-10 rounded-lg object-cover bg-[#F4ECDD]"
                        />
                      )}
                      <div>
                        <div className="font-bold text-[#241A12]">
                          {lang === 'ar' ? prod.nameAr : prod.nameEn}
                        </div>
                        <div className="text-[11px] text-[#6B5848]">{prod.slug}</div>
                      </div>
                    </td>
                    <td className="p-3.5 text-[#6B5848]">{prod.categorySlug}</td>
                    <td className="p-3.5 font-semibold text-[#9E650D]">
                      {formatMoney(minEgp, 'EGP', lang)}
                    </td>
                    <td className="p-3.5">
                      <span
                        className={`rounded-full px-2 py-0.5 font-bold ${
                          totalStock === 0
                            ? 'bg-red-100 text-red-800'
                            : 'bg-[#4F6346]/12 text-[#4F6346]'
                        }`}
                      >
                        {totalStock}
                      </span>
                    </td>
                    <td className="p-3.5 text-end">
                      <div className="inline-flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => setEditingProd(prod)}
                          className="rounded-lg border border-[#241A12]/15 bg-white p-1.5 hover:border-[#C98A1A] cursor-pointer"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteProduct(prod._id)}
                          className="rounded-lg border border-red-200 bg-red-50 p-1.5 text-red-700 cursor-pointer"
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
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <div
              key={cat._id}
              className="rounded-2xl border border-[#241A12]/12 bg-[#FCF9F2] p-4 flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="font-bold text-sm text-[#241A12] truncate">
                  {lang === 'ar' ? cat.nameAr : cat.nameEn}
                </div>
                <div className="text-xs text-[#6B5848]">{cat.slug}</div>
              </div>
              <div className="flex gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setEditingCat(cat)}
                  className="rounded-lg border border-[#241A12]/15 bg-white p-1.5 cursor-pointer"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => deleteCategory(cat)}
                  className="rounded-lg border border-red-200 bg-red-50 p-1.5 text-red-700 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Category Modal */}
      {editingCat && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#241A12]/55 p-4">
          <form
            onSubmit={saveCategory}
            className="w-full max-w-lg rounded-3xl bg-[#FCF9F2] p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-bold text-[#241A12]">
                {editingCat._id ? 'Edit Category' : 'New Category'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingCat(null)}
                className="p-1.5 text-[#6B5848] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold mb-1">Slug *</label>
                <input
                  type="text"
                  required
                  value={editingCat.slug || ''}
                  onChange={(e) => setEditingCat({ ...editingCat, slug: e.target.value })}
                  className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Sort Order</label>
                <input
                  type="number"
                  value={editingCat.sortOrder ?? 0}
                  onChange={(e) =>
                    setEditingCat({ ...editingCat, sortOrder: Number(e.target.value) })
                  }
                  className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Arabic Name *</label>
                <input
                  type="text"
                  required
                  value={editingCat.nameAr || ''}
                  onChange={(e) => setEditingCat({ ...editingCat, nameAr: e.target.value })}
                  className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">English Name *</label>
                <input
                  type="text"
                  required
                  value={editingCat.nameEn || ''}
                  onChange={(e) => setEditingCat({ ...editingCat, nameEn: e.target.value })}
                  className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3 py-2 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Description (AR)</label>
              <textarea
                rows={2}
                value={editingCat.descriptionAr || ''}
                onChange={(e) =>
                  setEditingCat({ ...editingCat, descriptionAr: e.target.value })
                }
                className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3 py-2 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Description (EN)</label>
              <textarea
                rows={2}
                value={editingCat.descriptionEn || ''}
                onChange={(e) =>
                  setEditingCat({ ...editingCat, descriptionEn: e.target.value })
                }
                className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3 py-2 text-xs"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-[#241A12] py-3 text-xs font-semibold text-[#FCF9F2] hover:bg-[#9E650D] cursor-pointer"
            >
              {lang === 'ar' ? 'حفظ الفئة' : 'Save Category'}
            </button>
          </form>
        </div>
      )}

      {/* Product Modal */}
      {editingProd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#241A12]/55 p-4">
          <form
            onSubmit={saveProduct}
            className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-3xl bg-[#FCF9F2] p-6 sm:p-8 shadow-2xl space-y-5"
          >
            <div className="flex items-center justify-between border-b border-[#241A12]/10 pb-3">
              <h3 className="font-display text-xl font-bold text-[#241A12]">
                {editingProd._id ? 'Edit Product' : 'New Product'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingProd(null)}
                className="p-1.5 text-[#6B5848] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Slug *</label>
                <input
                  type="text"
                  required
                  value={editingProd.slug || ''}
                  onChange={(e) => setEditingProd({ ...editingProd, slug: e.target.value })}
                  className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Category *</label>
                <select
                  value={editingProd.categoryId || ''}
                  onChange={(e) =>
                    setEditingProd({ ...editingProd, categoryId: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3 py-2 text-xs"
                >
                  {categories.map((c) => (
                    <option key={c._id} value={c._id}>
                      {lang === 'ar' ? c.nameAr : c.nameEn}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex items-end gap-4 pb-2">
                <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(editingProd.isFeatured)}
                    onChange={(e) =>
                      setEditingProd({ ...editingProd, isFeatured: e.target.checked })
                    }
                  />
                  <span>Featured</span>
                </label>
                <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingProd.isActive !== false}
                    onChange={(e) =>
                      setEditingProd({ ...editingProd, isActive: e.target.checked })
                    }
                  />
                  <span>Active</span>
                </label>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold mb-1">Arabic Name *</label>
                <input
                  type="text"
                  required
                  value={editingProd.nameAr || ''}
                  onChange={(e) => setEditingProd({ ...editingProd, nameAr: e.target.value })}
                  className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">English Name *</label>
                <input
                  type="text"
                  required
                  value={editingProd.nameEn || ''}
                  onChange={(e) => setEditingProd({ ...editingProd, nameEn: e.target.value })}
                  className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Short Description (AR)</label>
                <input
                  type="text"
                  value={editingProd.shortDescAr || ''}
                  onChange={(e) =>
                    setEditingProd({ ...editingProd, shortDescAr: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Short Description (EN)</label>
                <input
                  type="text"
                  value={editingProd.shortDescEn || ''}
                  onChange={(e) =>
                    setEditingProd({ ...editingProd, shortDescEn: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Full Description (AR)</label>
                <textarea
                  rows={3}
                  value={editingProd.fullDescAr || ''}
                  onChange={(e) =>
                    setEditingProd({ ...editingProd, fullDescAr: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Full Description (EN)</label>
                <textarea
                  rows={3}
                  value={editingProd.fullDescEn || ''}
                  onChange={(e) =>
                    setEditingProd({ ...editingProd, fullDescEn: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Origin (AR)</label>
                <input
                  type="text"
                  value={editingProd.originAr || ''}
                  onChange={(e) => setEditingProd({ ...editingProd, originAr: e.target.value })}
                  className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Origin (EN)</label>
                <input
                  type="text"
                  value={editingProd.originEn || ''}
                  onChange={(e) => setEditingProd({ ...editingProd, originEn: e.target.value })}
                  className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Tasting Notes (AR)</label>
                <input
                  type="text"
                  value={editingProd.tastingNotesAr || ''}
                  onChange={(e) =>
                    setEditingProd({ ...editingProd, tastingNotesAr: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Tasting Notes (EN)</label>
                <input
                  type="text"
                  value={editingProd.tastingNotesEn || ''}
                  onChange={(e) =>
                    setEditingProd({ ...editingProd, tastingNotesEn: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3 py-2 text-xs"
                />
              </div>
            </div>

            {/* GridFS Multi-Image Upload */}
            <div className="space-y-2 rounded-2xl border border-[#241A12]/12 bg-[#F4ECDD]/50 p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#241A12]">
                  {lang === 'ar' ? 'صور المنتج (MongoDB GridFS)' : 'Product Images (GridFS)'}
                </span>
                <label className="inline-flex items-center gap-1.5 rounded-lg bg-[#241A12] px-3 py-1.5 text-xs font-semibold text-[#FCF9F2] cursor-pointer">
                  <Upload className="h-3.5 w-3.5" />
                  <span>{uploadingImgs ? '...' : 'Upload Images'}</span>
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleProductImagesUpload(e.target.files)}
                  />
                </label>
              </div>
              <div className="flex flex-wrap gap-3">
                {(editingProd.images || []).map((url, idx) => (
                  <div key={`${url}-${idx}`} className="relative h-20 w-20">
                    <img src={url} alt="" className="h-full w-full rounded-xl object-cover" />
                    <button
                      type="button"
                      onClick={() =>
                        setEditingProd({
                          ...editingProd,
                          images: (editingProd.images || []).filter((_, i) => i !== idx),
                        })
                      }
                      className="absolute -top-1.5 -end-1.5 rounded-full bg-red-600 p-0.5 text-white cursor-pointer"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Variants Editor */}
            <div className="space-y-3 rounded-2xl border border-[#241A12]/12 bg-[#F4ECDD]/50 p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#241A12]">Variants (Weight / Price / Stock)</span>
                <button
                  type="button"
                  onClick={() =>
                    setEditingProd({
                      ...editingProd,
                      variants: [...(editingProd.variants || []), emptyVariant()],
                    })
                  }
                  className="inline-flex items-center gap-1 rounded-lg bg-[#C98A1A] px-3 py-1 text-xs font-semibold text-white cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Variant</span>
                </button>
              </div>

              {(editingProd.variants || []).map((v, idx) => (
                <div key={v.id} className="grid gap-2 sm:grid-cols-6 items-center bg-white p-2.5 rounded-xl border border-[#241A12]/10">
                  <input
                    type="text"
                    value={v.labelAr}
                    onChange={(e) => {
                      const next = [...(editingProd.variants || [])];
                      next[idx] = { ...next[idx], labelAr: e.target.value };
                      setEditingProd({ ...editingProd, variants: next });
                    }}
                    className="rounded-lg border border-[#241A12]/15 px-2 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    value={v.labelEn}
                    onChange={(e) => {
                      const next = [...(editingProd.variants || [])];
                      next[idx] = { ...next[idx], labelEn: e.target.value };
                      setEditingProd({ ...editingProd, variants: next });
                    }}
                    className="rounded-lg border border-[#241A12]/15 px-2 py-1.5 text-xs"
                  />
                  <input
                    type="number"
                    value={v.priceEgp}
                    onChange={(e) => {
                      const next = [...(editingProd.variants || [])];
                      next[idx] = { ...next[idx], priceEgp: Number(e.target.value) };
                      setEditingProd({ ...editingProd, variants: next });
                    }}
                    className="rounded-lg border border-[#241A12]/15 px-2 py-1.5 text-xs"
                  />
                  <input
                    type="number"
                    step="0.01"
                    value={v.priceUsd}
                    onChange={(e) => {
                      const next = [...(editingProd.variants || [])];
                      next[idx] = { ...next[idx], priceUsd: Number(e.target.value) };
                      setEditingProd({ ...editingProd, variants: next });
                    }}
                    className="rounded-lg border border-[#241A12]/15 px-2 py-1.5 text-xs"
                  />
                  <input
                    type="number"
                    value={v.stock}
                    onChange={(e) => {
                      const next = [...(editingProd.variants || [])];
                      next[idx] = { ...next[idx], stock: Number(e.target.value) };
                      setEditingProd({ ...editingProd, variants: next });
                    }}
                    className="rounded-lg border border-[#241A12]/15 px-2 py-1.5 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const next = (editingProd.variants || []).filter((_, i) => i !== idx);
                      if (next.length > 0) setEditingProd({ ...editingProd, variants: next });
                    }}
                    className="justify-self-end rounded-lg bg-red-50 p-1.5 text-red-700 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>

            {/* Dynamic Custom Field Builder */}
            <div className="space-y-3 rounded-2xl border border-[#241A12]/12 bg-[#F4ECDD]/50 p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#241A12]">
                  {lang === 'ar' ? 'حقول التخصيص الديناميكية' : 'Dynamic Custom Fields'}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const newField: ProductCustomField = {
                      id: `cf-${Date.now()}`,
                      labelAr: 'ملاحظة مخصصة',
                      labelEn: 'Custom Note',
                      type: 'text',
                      required: false,
                    };
                    setEditingProd({
                      ...editingProd,
                      customFields: [...(editingProd.customFields || []), newField],
                    });
                  }}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#241A12] px-3 py-1 text-xs font-semibold text-white cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Custom Field</span>
                </button>
              </div>

              {(editingProd.customFields || []).map((cf, idx) => (
                <div
                  key={cf.id}
                  className="grid gap-2 sm:grid-cols-5 items-center bg-white p-2.5 rounded-xl border border-[#241A12]/10"
                >
                  <input
                    type="text"
                    value={cf.labelAr}
                    onChange={(e) => {
                      const next = [...(editingProd.customFields || [])];
                      next[idx] = { ...next[idx], labelAr: e.target.value };
                      setEditingProd({ ...editingProd, customFields: next });
                    }}
                    className="rounded-lg border border-[#241A12]/15 px-2 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    value={cf.labelEn}
                    onChange={(e) => {
                      const next = [...(editingProd.customFields || [])];
                      next[idx] = { ...next[idx], labelEn: e.target.value };
                      setEditingProd({ ...editingProd, customFields: next });
                    }}
                    className="rounded-lg border border-[#241A12]/15 px-2 py-1.5 text-xs"
                  />
                  <select
                    value={cf.type}
                    onChange={(e) => {
                      const next = [...(editingProd.customFields || [])];
                      next[idx] = {
                        ...next[idx],
                        type: e.target.value as ProductCustomField['type'],
                      };
                      setEditingProd({ ...editingProd, customFields: next });
                    }}
                    className="rounded-lg border border-[#241A12]/15 px-2 py-1.5 text-xs"
                  >
                    <option value="text">Text</option>
                    <option value="textarea">Textarea</option>
                    <option value="select">Select</option>
                    <option value="checkbox">Checkbox</option>
                    <option value="file">File Upload</option>
                  </select>
                  <label className="inline-flex items-center gap-1.5 text-xs cursor-pointer">
                    <input
                      type="checkbox"
                      checked={cf.required}
                      onChange={(e) => {
                        const next = [...(editingProd.customFields || [])];
                        next[idx] = { ...next[idx], required: e.target.checked };
                        setEditingProd({ ...editingProd, customFields: next });
                      }}
                    />
                    <span>Required</span>
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingProd({
                        ...editingProd,
                        customFields: (editingProd.customFields || []).filter((_, i) => i !== idx),
                      })
                    }
                    className="justify-self-end rounded-lg bg-red-50 p-1.5 text-red-700 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-[#241A12] py-3.5 text-sm font-semibold text-[#FCF9F2] hover:bg-[#9E650D] cursor-pointer"
            >
              {lang === 'ar' ? 'حفظ المنتج' : 'Save Product'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
