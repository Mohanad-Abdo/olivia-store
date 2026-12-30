import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, FolderPlus, Pencil, Plus, Power, Trash2, Upload, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { Category, Product, ProductCustomField, ProductVariant } from '../../types';
import { formatMoney } from '../../utils/currency';

interface AdminCatalogTabProps {
  view?: 'products' | 'categories';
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
  view,
  categories,
  products,
  onRefresh,
}) => {
  const { lang, notify } = useApp();
  const [internalTab, setInternalTab] = useState<'products' | 'categories'>('products');
  const activeView = view ?? internalTab;

  // Quick Inline Add Category State
  const [quickCatName, setQuickCatName] = useState('');
  const [quickCatTagline, setQuickCatTagline] = useState('');
  const [addingQuickCat, setAddingQuickCat] = useState(false);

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

  const toggleProductActive = async (prod: Product) => {
    try {
      await api.put(`/products/${prod._id}`, { isActive: !prod.isActive });
      onRefresh();
      notify(
        prod.isActive
          ? lang === 'ar'
            ? 'تم إخفاء المنتج'
            : 'Product paused'
          : lang === 'ar'
          ? 'تم تفعيل المنتج'
          : 'Product activated',
        'success'
      );
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Toggle failed', 'error');
    }
  };

  const handleQuickAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const rawName = quickCatName.trim();
    if (!rawName) return;
    setAddingQuickCat(true);
    try {
      const baseSlug =
        rawName
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '') || `cat-${Date.now().toString(36)}`;
      await api.post('/categories', {
        slug: baseSlug,
        nameAr: rawName,
        nameEn: rawName,
        descriptionAr: quickCatTagline.trim(),
        descriptionEn: quickCatTagline.trim(),
        sortOrder: categories.length + 1,
        isActive: true,
      });
      setQuickCatName('');
      setQuickCatTagline('');
      onRefresh();
      notify(lang === 'ar' ? 'تمت إضافة الفئة بنجاح' : 'Category added', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to add category', 'error');
    } finally {
      setAddingQuickCat(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#241A12]">
            {activeView === 'products'
              ? lang === 'ar'
                ? 'المنتجات وكتالوج المتجر'
                : 'Products & Store Catalog'
              : lang === 'ar'
              ? 'إدارة الفئات'
              : 'Category Management'}
          </h1>
          <p className="text-xs sm:text-sm text-[#6B5848]">
            {activeView === 'products'
              ? lang === 'ar'
                ? 'إدارة الأسعار والأوزان والمخزون وصور GridFS لكل منتج.'
                : 'Manage bilingual names, EGP/USD pricing, stock variants, and GridFS images.'
              : lang === 'ar'
              ? 'تنظيم أقسام العسل والمكسرات والصناديق الظاهرة في المتجر والفلاتر.'
              : 'Organize honey, nuts, and gift categories shown across the storefront.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!view && (
            <div className="flex gap-1.5 rounded-xl bg-[#F4ECDD] p-1">
              <button
                type="button"
                onClick={() => setInternalTab('products')}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
                  activeView === 'products' ? 'bg-[#241A12] text-[#FCF9F2]' : 'text-[#6B5848]'
                }`}
              >
                {lang === 'ar' ? `المنتجات (${products.length})` : `Products (${products.length})`}
              </button>
              <button
                type="button"
                onClick={() => setInternalTab('categories')}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
                  activeView === 'categories' ? 'bg-[#241A12] text-[#FCF9F2]' : 'text-[#6B5848]'
                }`}
              >
                {lang === 'ar' ? `الفئات (${categories.length})` : `Categories (${categories.length})`}
              </button>
            </div>
          )}

          {activeView === 'products' ? (
            <button
              type="button"
              onClick={openNewProduct}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#241A12] to-[#3B2A1A] px-4 py-2.5 text-xs font-semibold text-[#FCF9F2] hover:from-[#9E650D] hover:to-[#C98A1A] transition-colors cursor-pointer"
            >
              <Plus className="h-4 w-4 text-[#F4C451]" />
              <span>{lang === 'ar' ? 'إضافة منتج جديد' : 'Add New Product'}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={openNewCategory}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#241A12]/15 bg-white px-4 py-2.5 text-xs font-semibold text-[#241A12] hover:border-[#C98A1A] cursor-pointer"
            >
              <FolderPlus className="h-4 w-4 text-[#9E650D]" />
              <span>{lang === 'ar' ? 'نموذج فئة متقدم' : 'Full Category Form'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Compact Visual Products Cards Grid */}
      {activeView === 'products' ? (
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((prod) => {
            const totalStock = prod.variants.reduce((s, v) => s + v.stock, 0);
            const firstV = prod.variants[0];
            const minEgp = firstV ? firstV.priceEgp : 0;
            const minUsd = firstV ? firstV.priceUsd : 0;

            return (
              <div
                key={prod._id}
                className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[#241A12]/10 bg-white shadow-2xs transition-colors hover:border-[#C98A1A]/50"
              >
                <div>
                  <div className="relative h-32 w-full bg-[#FCF9F2] border-b border-[#241A12]/8 p-2">
                    {prod.images[0] ? (
                      <img
                        src={prod.images[0]}
                        alt={lang === 'ar' ? prod.nameAr : prod.nameEn}
                        loading="lazy"
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-xs text-[#6B5848]">
                        {lang === 'ar' ? 'بدون صورة' : 'No Image'}
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => toggleProductActive(prod)}
                      className={`absolute top-2 end-2 rounded-full px-2 py-0.5 text-[10px] font-bold cursor-pointer ${
                        prod.isActive
                          ? 'bg-[#4F6346] text-white'
                          : 'bg-[#241A12]/70 text-[#FCF9F2]'
                      }`}
                    >
                      {prod.isActive
                        ? lang === 'ar'
                          ? 'نشط'
                          : 'Active'
                        : lang === 'ar'
                        ? 'مخفي'
                        : 'Hidden'}
                    </button>
                  </div>

                  <div className="p-3.5 space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-[10px]">
                      <span className="font-bold uppercase tracking-wider text-[#9E650D] truncate">
                        {prod.categorySlug}
                      </span>
                      <span className="font-semibold text-[#241A12] shrink-0">
                        {formatMoney(minEgp, 'EGP', lang)} / ${minUsd}
                      </span>
                    </div>
                    <h3 className="font-display text-sm font-bold text-[#241A12] line-clamp-1">
                      {lang === 'ar' ? prod.nameAr : prod.nameEn}
                    </h3>
                    <p className="text-[11px] text-[#6B5848] line-clamp-2 leading-snug">
                      {lang === 'ar' ? prod.shortDescAr : prod.shortDescEn}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-1.5 border-t border-[#241A12]/8 bg-[#FCF9F2]/60 px-3.5 py-2.5">
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      totalStock === 0
                        ? 'bg-red-100 text-red-800'
                        : 'bg-[#4F6346]/12 text-[#4F6346]'
                    }`}
                  >
                    {lang === 'ar' ? `المخزون: ${totalStock}` : `Stock: ${totalStock}`}
                  </span>

                  <div className="flex items-center gap-1">
                    <Link
                      to={`/product/${prod.slug}`}
                      target="_blank"
                      title={lang === 'ar' ? 'عرض بالمتجر' : 'Live View'}
                      className="rounded-lg border border-[#241A12]/12 bg-white p-1.5 text-[#6B5848] hover:text-[#241A12]"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => toggleProductActive(prod)}
                      title={
                        prod.isActive
                          ? lang === 'ar'
                            ? 'إخفاء'
                            : 'Hide'
                          : lang === 'ar'
                          ? 'إظهار'
                          : 'Show'
                      }
                      className="rounded-lg border border-[#241A12]/12 bg-white p-1.5 text-[#9E650D] hover:border-[#C98A1A] cursor-pointer"
                    >
                      <Power className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingProd(prod)}
                      title={lang === 'ar' ? 'تعديل' : 'Edit'}
                      className="rounded-lg border border-[#241A12]/12 bg-white p-1.5 text-[#241A12] hover:border-[#C98A1A] cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteProduct(prod._id)}
                      title={lang === 'ar' ? 'حذف' : 'Delete'}
                      className="rounded-lg border border-red-200 bg-red-50 p-1.5 text-red-700 hover:bg-red-100 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="space-y-5">
          {/* Quick Inline Add Category Bar */}
          <form
            onSubmit={handleQuickAddCategory}
            className="grid gap-3 sm:grid-cols-12 items-end rounded-2xl border border-[#241A12]/10 bg-white p-4 shadow-2xs"
          >
            <div className="sm:col-span-4">
              <label className="block text-[11px] font-semibold text-[#6B5848] mb-1">
                {lang === 'ar' ? 'اسم الفئة' : 'Category Name'}
              </label>
              <input
                type="text"
                required
                value={quickCatName}
                onChange={(e) => setQuickCatName(e.target.value)}
                className="w-full rounded-xl border border-[#241A12]/15 bg-[#FCF9F2] px-3 py-2 text-xs"
              />
            </div>
            <div className="sm:col-span-5">
              <label className="block text-[11px] font-semibold text-[#6B5848] mb-1">
                {lang === 'ar' ? 'وصف مختصر' : 'Tagline'}
              </label>
              <input
                type="text"
                value={quickCatTagline}
                onChange={(e) => setQuickCatTagline(e.target.value)}
                className="w-full rounded-xl border border-[#241A12]/15 bg-[#FCF9F2] px-3 py-2 text-xs"
              />
            </div>
            <div className="sm:col-span-3">
              <button
                type="submit"
                disabled={addingQuickCat}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#241A12] to-[#3B2A1A] px-4 py-2 text-xs font-semibold text-[#FCF9F2] hover:from-[#9E650D] hover:to-[#C98A1A] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5 text-[#F4C451]" />
                <span>{addingQuickCat ? '...' : lang === 'ar' ? 'إضافة فئة' : 'Add Category'}</span>
              </button>
            </div>
          </form>

          {/* Category Cards Grid */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((cat) => (
              <div
                key={cat._id}
                className="rounded-2xl border border-[#241A12]/10 bg-white p-5 shadow-2xs flex flex-col justify-between gap-3 hover:border-[#C98A1A]/50 transition-colors"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-[#F4ECDD] px-2.5 py-0.5 text-[10px] font-semibold text-[#9E650D]">
                      {cat.slug}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        cat.isActive
                          ? 'bg-[#4F6346]/12 text-[#4F6346]'
                          : 'bg-[#241A12]/10 text-[#6B5848]'
                      }`}
                    >
                      {cat.isActive
                        ? lang === 'ar'
                          ? 'نشط'
                          : 'Active'
                        : lang === 'ar'
                        ? 'مخفي'
                        : 'Hidden'}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    {cat.image && (
                      <img
                        src={cat.image}
                        alt=""
                        className="h-10 w-10 rounded-full object-contain border border-[#C98A1A]/30 bg-[#FCF9F2] p-0.5 shrink-0"
                      />
                    )}
                    <div className="min-w-0">
                      <h3 className="font-display text-base font-bold text-[#241A12] truncate">
                        {lang === 'ar' ? cat.nameAr : cat.nameEn}
                      </h3>
                      <p className="text-xs text-[#6B5848] line-clamp-2">
                        {lang === 'ar' ? cat.descriptionAr : cat.descriptionEn}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-1.5 border-t border-[#241A12]/8 pt-3">
                  <button
                    type="button"
                    onClick={() => setEditingCat(cat)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#241A12]/15 bg-[#FCF9F2] px-2.5 py-1 text-[11px] font-semibold text-[#241A12] hover:border-[#C98A1A] cursor-pointer"
                  >
                    <Pencil className="h-3 w-3" />
                    <span>{lang === 'ar' ? 'تعديل' : 'Edit'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteCategory(cat)}
                    title={lang === 'ar' ? 'حذف' : 'Delete'}
                    className="rounded-lg border border-red-200 bg-red-50 p-1.5 text-red-700 hover:bg-red-100 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Category Modal */}
      {editingCat && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#241A12]/55 p-3 sm:p-5 backdrop-blur-xs">
          <form
            onSubmit={saveCategory}
            className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-3xl border border-[#C98A1A]/25 bg-[#FCF9F2] shadow-2xl"
          >
            <div className="shrink-0 flex items-center justify-between border-b border-[#241A12]/10 bg-[#FCF9F2] px-5 py-4 sm:px-6">
              <h3 className="font-display text-lg sm:text-xl font-bold text-[#241A12]">
                {editingCat._id
                  ? lang === 'ar'
                    ? 'تعديل الفئة'
                    : 'Edit Category'
                  : lang === 'ar'
                  ? 'إضافة فئة جديدة'
                  : 'New Category'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingCat(null)}
                aria-label={lang === 'ar' ? 'إغلاق' : 'Close'}
                className="rounded-xl p-1.5 text-[#6B5848] hover:bg-[#F4ECDD] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto overflow-x-hidden px-5 py-4 sm:px-6 space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="min-w-0">
                  <label className="block text-xs font-semibold text-[#241A12] mb-1">
                    {lang === 'ar' ? 'الرابط المختصر (Slug) *' : 'Slug *'}
                  </label>
                  <input
                    type="text"
                    required
                    dir="ltr"
                    value={editingCat.slug || ''}
                    onChange={(e) => setEditingCat({ ...editingCat, slug: e.target.value })}
                    className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3 py-2 text-xs"
                  />
                </div>
                <div className="min-w-0">
                  <label className="block text-xs font-semibold text-[#241A12] mb-1">
                    {lang === 'ar' ? 'ترتيب العرض' : 'Sort Order'}
                  </label>
                  <input
                    type="number"
                    value={editingCat.sortOrder ?? 0}
                    onChange={(e) =>
                      setEditingCat({ ...editingCat, sortOrder: Number(e.target.value) })
                    }
                    className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3 py-2 text-xs"
                  />
                </div>
                <div className="min-w-0">
                  <label className="block text-xs font-semibold text-[#241A12] mb-1">
                    {lang === 'ar' ? 'الاسم بالعربي *' : 'Arabic Name *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={editingCat.nameAr || ''}
                    onChange={(e) => setEditingCat({ ...editingCat, nameAr: e.target.value })}
                    className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3 py-2 text-xs"
                  />
                </div>
                <div className="min-w-0">
                  <label className="block text-xs font-semibold text-[#241A12] mb-1">
                    {lang === 'ar' ? 'الاسم بالإنجليزي *' : 'English Name *'}
                  </label>
                  <input
                    type="text"
                    required
                    dir="ltr"
                    value={editingCat.nameEn || ''}
                    onChange={(e) => setEditingCat({ ...editingCat, nameEn: e.target.value })}
                    className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#241A12] mb-1">
                  {lang === 'ar' ? 'الوصف (عربي)' : 'Description (AR)'}
                </label>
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
                <label className="block text-xs font-semibold text-[#241A12] mb-1">
                  {lang === 'ar' ? 'الوصف (إنجليزي)' : 'Description (EN)'}
                </label>
                <textarea
                  rows={2}
                  dir="ltr"
                  value={editingCat.descriptionEn || ''}
                  onChange={(e) =>
                    setEditingCat({ ...editingCat, descriptionEn: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3 py-2 text-xs"
                />
              </div>
            </div>

            <div className="shrink-0 border-t border-[#241A12]/10 bg-[#FCF9F2] px-5 py-3.5 sm:px-6">
              <button
                type="submit"
                className="w-full rounded-xl bg-[#241A12] py-3 text-xs font-semibold text-[#FCF9F2] hover:bg-[#9E650D] transition-colors cursor-pointer"
              >
                {lang === 'ar' ? 'حفظ الفئة' : 'Save Category'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Product Modal */}
      {editingProd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#241A12]/55 p-3 sm:p-5 backdrop-blur-xs">
          <form
            onSubmit={saveProduct}
            className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-[#C98A1A]/25 bg-[#FCF9F2] shadow-2xl"
          >
            {/* Sticky Modal Header */}
            <div className="shrink-0 flex items-center justify-between gap-3 border-b border-[#241A12]/10 bg-[#FCF9F2] px-5 py-4 sm:px-7">
              <h3 className="font-display text-lg sm:text-xl font-bold text-[#241A12]">
                {editingProd._id
                  ? lang === 'ar'
                    ? 'تعديل المنتج'
                    : 'Edit Product'
                  : lang === 'ar'
                  ? 'إضافة منتج جديد'
                  : 'New Product'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingProd(null)}
                aria-label={lang === 'ar' ? 'إغلاق' : 'Close'}
                className="rounded-xl p-1.5 text-[#6B5848] hover:bg-[#F4ECDD] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Scrollable Body with Generous Padding */}
            <div className="flex-1 overflow-y-auto overflow-x-hidden px-5 py-5 sm:px-7 space-y-5">
              <div className="grid gap-3.5 sm:grid-cols-3">
                <div className="min-w-0">
                  <label className="block text-xs font-semibold text-[#241A12] mb-1">
                    {lang === 'ar' ? 'الرابط المختصر (Slug) *' : 'Slug *'}
                  </label>
                  <input
                    type="text"
                    required
                    dir="ltr"
                    value={editingProd.slug || ''}
                    onChange={(e) => setEditingProd({ ...editingProd, slug: e.target.value })}
                    className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3 py-2 text-xs"
                  />
                </div>
                <div className="min-w-0">
                  <label className="block text-xs font-semibold text-[#241A12] mb-1">
                    {lang === 'ar' ? 'الفئة *' : 'Category *'}
                  </label>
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
                <div className="min-w-0 flex flex-wrap items-end gap-4 pb-2">
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#241A12] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(editingProd.isFeatured)}
                      onChange={(e) =>
                        setEditingProd({ ...editingProd, isFeatured: e.target.checked })
                      }
                      className="accent-[#C98A1A]"
                    />
                    <span>{lang === 'ar' ? 'منتج مميز' : 'Featured'}</span>
                  </label>
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#241A12] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingProd.isActive !== false}
                      onChange={(e) =>
                        setEditingProd({ ...editingProd, isActive: e.target.checked })
                      }
                      className="accent-[#4F6346]"
                    />
                    <span>{lang === 'ar' ? 'نشط بالمتجر' : 'Active'}</span>
                  </label>
                </div>
              </div>

              <div className="grid gap-3.5 sm:grid-cols-2">
                <div className="min-w-0">
                  <label className="block text-xs font-semibold text-[#241A12] mb-1">
                    {lang === 'ar' ? 'اسم المنتج (عربي) *' : 'Arabic Name *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={editingProd.nameAr || ''}
                    onChange={(e) => setEditingProd({ ...editingProd, nameAr: e.target.value })}
                    className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3 py-2 text-xs"
                  />
                </div>
                <div className="min-w-0">
                  <label className="block text-xs font-semibold text-[#241A12] mb-1">
                    {lang === 'ar' ? 'اسم المنتج (إنجليزي) *' : 'English Name *'}
                  </label>
                  <input
                    type="text"
                    required
                    dir="ltr"
                    value={editingProd.nameEn || ''}
                    onChange={(e) => setEditingProd({ ...editingProd, nameEn: e.target.value })}
                    className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3 py-2 text-xs"
                  />
                </div>
                <div className="min-w-0">
                  <label className="block text-xs font-semibold text-[#241A12] mb-1">
                    {lang === 'ar' ? 'الوصف المختصر (عربي)' : 'Short Description (AR)'}
                  </label>
                  <input
                    type="text"
                    value={editingProd.shortDescAr || ''}
                    onChange={(e) =>
                      setEditingProd({ ...editingProd, shortDescAr: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3 py-2 text-xs"
                  />
                </div>
                <div className="min-w-0">
                  <label className="block text-xs font-semibold text-[#241A12] mb-1">
                    {lang === 'ar' ? 'الوصف المختصر (إنجليزي)' : 'Short Description (EN)'}
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={editingProd.shortDescEn || ''}
                    onChange={(e) =>
                      setEditingProd({ ...editingProd, shortDescEn: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3 py-2 text-xs"
                  />
                </div>
                <div className="min-w-0">
                  <label className="block text-xs font-semibold text-[#241A12] mb-1">
                    {lang === 'ar' ? 'الوصف الكامل (عربي)' : 'Full Description (AR)'}
                  </label>
                  <textarea
                    rows={3}
                    value={editingProd.fullDescAr || ''}
                    onChange={(e) =>
                      setEditingProd({ ...editingProd, fullDescAr: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3 py-2 text-xs leading-relaxed"
                  />
                </div>
                <div className="min-w-0">
                  <label className="block text-xs font-semibold text-[#241A12] mb-1">
                    {lang === 'ar' ? 'الوصف الكامل (إنجليزي)' : 'Full Description (EN)'}
                  </label>
                  <textarea
                    rows={3}
                    dir="ltr"
                    value={editingProd.fullDescEn || ''}
                    onChange={(e) =>
                      setEditingProd({ ...editingProd, fullDescEn: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3 py-2 text-xs leading-relaxed"
                  />
                </div>
                <div className="min-w-0">
                  <label className="block text-xs font-semibold text-[#241A12] mb-1">
                    {lang === 'ar' ? 'بلد / مصدر الإنتاج (عربي)' : 'Origin (AR)'}
                  </label>
                  <input
                    type="text"
                    value={editingProd.originAr || ''}
                    onChange={(e) => setEditingProd({ ...editingProd, originAr: e.target.value })}
                    className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3 py-2 text-xs"
                  />
                </div>
                <div className="min-w-0">
                  <label className="block text-xs font-semibold text-[#241A12] mb-1">
                    {lang === 'ar' ? 'بلد / مصدر الإنتاج (إنجليزي)' : 'Origin (EN)'}
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={editingProd.originEn || ''}
                    onChange={(e) => setEditingProd({ ...editingProd, originEn: e.target.value })}
                    className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3 py-2 text-xs"
                  />
                </div>
                <div className="min-w-0">
                  <label className="block text-xs font-semibold text-[#241A12] mb-1">
                    {lang === 'ar' ? 'ملاحظات الطعم والقوام (عربي)' : 'Tasting Notes (AR)'}
                  </label>
                  <input
                    type="text"
                    value={editingProd.tastingNotesAr || ''}
                    onChange={(e) =>
                      setEditingProd({ ...editingProd, tastingNotesAr: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3 py-2 text-xs"
                  />
                </div>
                <div className="min-w-0">
                  <label className="block text-xs font-semibold text-[#241A12] mb-1">
                    {lang === 'ar' ? 'ملاحظات الطعم والقوام (إنجليزي)' : 'Tasting Notes (EN)'}
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={editingProd.tastingNotesEn || ''}
                    onChange={(e) =>
                      setEditingProd({ ...editingProd, tastingNotesEn: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3 py-2 text-xs"
                  />
                </div>
              </div>

              {/* GridFS Multi-Image Upload */}
              <div className="space-y-3 rounded-2xl border border-[#241A12]/12 bg-[#F4ECDD]/50 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#241A12]">
                    {lang === 'ar' ? 'صور المنتج' : 'Product Images'}
                  </span>
                  <label className="inline-flex items-center gap-1.5 rounded-lg bg-[#241A12] px-3 py-1.5 text-xs font-semibold text-[#FCF9F2] hover:bg-[#9E650D] transition-colors cursor-pointer">
                    <Upload className="h-3.5 w-3.5" />
                    <span>
                      {uploadingImgs
                        ? '...'
                        : lang === 'ar'
                        ? 'رفع صور جديدة'
                        : 'Upload Images'}
                    </span>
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
                      <img src={url} alt="" className="h-full w-full rounded-xl object-cover border border-[#241A12]/10 bg-white" />
                      <button
                        type="button"
                        onClick={() =>
                          setEditingProd({
                            ...editingProd,
                            images: (editingProd.images || []).filter((_, i) => i !== idx),
                          })
                        }
                        aria-label={lang === 'ar' ? 'حذف الصورة' : 'Remove image'}
                        className="absolute -top-1.5 -end-1.5 rounded-full bg-red-600 p-0.5 text-white cursor-pointer"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Variants Editor with clear field labels */}
              <div className="space-y-3 rounded-2xl border border-[#241A12]/12 bg-[#F4ECDD]/50 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#241A12]">
                    {lang === 'ar'
                      ? 'الأوزان والأسعار والمخزون'
                      : 'Variants (Weight / Price / Stock)'}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingProd({
                        ...editingProd,
                        variants: [...(editingProd.variants || []), emptyVariant()],
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-lg bg-[#C98A1A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#9E650D] transition-colors cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>{lang === 'ar' ? 'إضافة وزن / حجم' : 'Add Variant'}</span>
                  </button>
                </div>

                <div className="space-y-2.5">
                  {(editingProd.variants || []).map((v, idx) => (
                    <div
                      key={v.id}
                      className="grid gap-2.5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 items-end bg-white p-3 rounded-xl border border-[#241A12]/10"
                    >
                      <div className="min-w-0 lg:col-span-3">
                        <label className="block text-[11px] font-semibold text-[#6B5848] mb-1">
                          {lang === 'ar' ? 'الوزن / الاسم (عربي)' : 'Label (AR)'}
                        </label>
                        <input
                          type="text"
                          value={v.labelAr}
                          onChange={(e) => {
                            const next = [...(editingProd.variants || [])];
                            next[idx] = { ...next[idx], labelAr: e.target.value };
                            setEditingProd({ ...editingProd, variants: next });
                          }}
                          className="w-full rounded-lg border border-[#241A12]/15 bg-[#FCF9F2]/50 px-2.5 py-1.5 text-xs"
                        />
                      </div>

                      <div className="min-w-0 lg:col-span-3">
                        <label className="block text-[11px] font-semibold text-[#6B5848] mb-1">
                          {lang === 'ar' ? 'الوزن / الاسم (إنجليزي)' : 'Label (EN)'}
                        </label>
                        <input
                          type="text"
                          dir="ltr"
                          value={v.labelEn}
                          onChange={(e) => {
                            const next = [...(editingProd.variants || [])];
                            next[idx] = { ...next[idx], labelEn: e.target.value };
                            setEditingProd({ ...editingProd, variants: next });
                          }}
                          className="w-full rounded-lg border border-[#241A12]/15 bg-[#FCF9F2]/50 px-2.5 py-1.5 text-xs"
                        />
                      </div>

                      <div className="min-w-0 lg:col-span-2">
                        <label className="block text-[11px] font-semibold text-[#6B5848] mb-1">
                          {lang === 'ar' ? 'السعر (ج.م)' : 'Price (EGP)'}
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={v.priceEgp}
                          onChange={(e) => {
                            const next = [...(editingProd.variants || [])];
                            next[idx] = { ...next[idx], priceEgp: Number(e.target.value) };
                            setEditingProd({ ...editingProd, variants: next });
                          }}
                          className="w-full rounded-lg border border-[#241A12]/15 bg-[#FCF9F2]/50 px-2.5 py-1.5 text-xs"
                        />
                      </div>

                      <div className="min-w-0 lg:col-span-2">
                        <label className="block text-[11px] font-semibold text-[#6B5848] mb-1">
                          {lang === 'ar' ? 'السعر ($)' : 'Price (USD)'}
                        </label>
                        <input
                          type="number"
                          min={0}
                          step="0.01"
                          value={v.priceUsd}
                          onChange={(e) => {
                            const next = [...(editingProd.variants || [])];
                            next[idx] = { ...next[idx], priceUsd: Number(e.target.value) };
                            setEditingProd({ ...editingProd, variants: next });
                          }}
                          className="w-full rounded-lg border border-[#241A12]/15 bg-[#FCF9F2]/50 px-2.5 py-1.5 text-xs"
                        />
                      </div>

                      <div className="min-w-0 lg:col-span-1">
                        <label className="block text-[11px] font-semibold text-[#6B5848] mb-1">
                          {lang === 'ar' ? 'المخزون' : 'Stock'}
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={v.stock}
                          onChange={(e) => {
                            const next = [...(editingProd.variants || [])];
                            next[idx] = { ...next[idx], stock: Number(e.target.value) };
                            setEditingProd({ ...editingProd, variants: next });
                          }}
                          className="w-full rounded-lg border border-[#241A12]/15 bg-[#FCF9F2]/50 px-2.5 py-1.5 text-xs"
                        />
                      </div>

                      <div className="lg:col-span-1 flex justify-end pb-0.5">
                        <button
                          type="button"
                          title={lang === 'ar' ? 'حذف الوزن' : 'Remove variant'}
                          onClick={() => {
                            const next = (editingProd.variants || []).filter((_, i) => i !== idx);
                            if (next.length > 0) setEditingProd({ ...editingProd, variants: next });
                          }}
                          className="rounded-lg bg-red-50 p-2 text-red-700 hover:bg-red-100 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Dynamic Custom Field Builder */}
              <div className="space-y-3 rounded-2xl border border-[#241A12]/12 bg-[#F4ECDD]/50 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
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
                    className="inline-flex items-center gap-1 rounded-lg bg-[#241A12] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#9E650D] transition-colors cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>{lang === 'ar' ? 'إضافة حقل مخصص' : 'Add Custom Field'}</span>
                  </button>
                </div>

                {(editingProd.customFields || []).map((cf, idx) => (
                  <div
                    key={cf.id}
                    className="grid gap-2.5 sm:grid-cols-12 items-end bg-white p-3 rounded-xl border border-[#241A12]/10"
                  >
                    <div className="min-w-0 sm:col-span-3">
                      <label className="block text-[11px] font-semibold text-[#6B5848] mb-1">
                        {lang === 'ar' ? 'اسم الحقل (عربي)' : 'Field Label (AR)'}
                      </label>
                      <input
                        type="text"
                        value={cf.labelAr}
                        onChange={(e) => {
                          const next = [...(editingProd.customFields || [])];
                          next[idx] = { ...next[idx], labelAr: e.target.value };
                          setEditingProd({ ...editingProd, customFields: next });
                        }}
                        className="w-full rounded-lg border border-[#241A12]/15 bg-[#FCF9F2]/50 px-2.5 py-1.5 text-xs"
                      />
                    </div>
                    <div className="min-w-0 sm:col-span-3">
                      <label className="block text-[11px] font-semibold text-[#6B5848] mb-1">
                        {lang === 'ar' ? 'اسم الحقل (إنجليزي)' : 'Field Label (EN)'}
                      </label>
                      <input
                        type="text"
                        dir="ltr"
                        value={cf.labelEn}
                        onChange={(e) => {
                          const next = [...(editingProd.customFields || [])];
                          next[idx] = { ...next[idx], labelEn: e.target.value };
                          setEditingProd({ ...editingProd, customFields: next });
                        }}
                        className="w-full rounded-lg border border-[#241A12]/15 bg-[#FCF9F2]/50 px-2.5 py-1.5 text-xs"
                      />
                    </div>
                    <div className="min-w-0 sm:col-span-3">
                      <label className="block text-[11px] font-semibold text-[#6B5848] mb-1">
                        {lang === 'ar' ? 'نوع الحقل' : 'Field Type'}
                      </label>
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
                        className="w-full rounded-lg border border-[#241A12]/15 bg-[#FCF9F2]/50 px-2.5 py-1.5 text-xs"
                      >
                        <option value="text">{lang === 'ar' ? 'نص قصير' : 'Text'}</option>
                        <option value="textarea">{lang === 'ar' ? 'نص طويل' : 'Textarea'}</option>
                        <option value="select">{lang === 'ar' ? 'قائمة اختيارات' : 'Select'}</option>
                        <option value="checkbox">{lang === 'ar' ? 'مربع اختيار' : 'Checkbox'}</option>
                        <option value="file">{lang === 'ar' ? 'رفع ملف' : 'File Upload'}</option>
                      </select>
                    </div>
                    <div className="sm:col-span-2 pb-1.5">
                      <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#241A12] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={cf.required}
                          onChange={(e) => {
                            const next = [...(editingProd.customFields || [])];
                            next[idx] = { ...next[idx], required: e.target.checked };
                            setEditingProd({ ...editingProd, customFields: next });
                          }}
                          className="accent-[#C98A1A]"
                        />
                        <span>{lang === 'ar' ? 'إلزامي' : 'Required'}</span>
                      </label>
                    </div>
                    <div className="sm:col-span-1 flex justify-end pb-0.5">
                      <button
                        type="button"
                        title={lang === 'ar' ? 'حذف الحقل' : 'Remove field'}
                        onClick={() =>
                          setEditingProd({
                            ...editingProd,
                            customFields: (editingProd.customFields || []).filter((_, i) => i !== idx),
                          })
                        }
                        className="rounded-lg bg-red-50 p-2 text-red-700 hover:bg-red-100 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Sticky Footer Save Button */}
            <div className="shrink-0 border-t border-[#241A12]/10 bg-[#FCF9F2] px-5 py-3.5 sm:px-7">
              <button
                type="submit"
                className="w-full rounded-xl bg-[#241A12] py-3.5 text-sm font-semibold text-[#FCF9F2] hover:bg-[#9E650D] transition-colors cursor-pointer"
              >
                {lang === 'ar' ? 'حفظ المنتج' : 'Save Product'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
