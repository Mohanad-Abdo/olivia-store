import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  ExternalLink,
  FolderTree,
  Lock,
  Menu,
  Package,
  Settings,
  ShoppingBag,
  Tag,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { Category, Discount, Order, Product, StoreSettings, User } from '../../types';
import { BrandLogo } from '../../components/brand/BrandLogo';
import { AdminCatalogTab } from '../../components/admin/AdminCatalogTab';
import { AdminCustomerRow, AdminCustomersTab } from '../../components/admin/AdminCustomersTab';
import { AdminDiscountsTab } from '../../components/admin/AdminDiscountsTab';
import { AdminOrdersTab } from '../../components/admin/AdminOrdersTab';
import { AdminOverviewTab, OverviewStats } from '../../components/admin/AdminOverviewTab';
import { AdminSettingsTab } from '../../components/admin/AdminSettingsTab';

export type AdminTab =
  | 'overview'
  | 'orders'
  | 'products'
  | 'discounts'
  | 'categories'
  | 'customers'
  | 'settings';

export const AdminDashboardPage: React.FC = () => {
  const { lang, setLang, user, setUser, authLoading, logout, refreshCatalog, notify } =
    useApp();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [overview, setOverview] = useState<OverviewStats | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [discounts, setDiscounts] = useState<Discount[]>([]);
  const [customers, setCustomers] = useState<AdminCustomerRow[]>([]);
  const [adminSettings, setAdminSettings] = useState<StoreSettings | null>(null);

  const loadAdminData = useCallback(async () => {
    try {
      const [ov, ord, cat, prod, disc, cust, sett] = await Promise.all([
        api.get<{ overview: OverviewStats }>('/admin/overview'),
        api.get<{ orders: Order[] }>('/admin/orders'),
        api.get<{ categories: Category[] }>('/categories?all=true'),
        api.get<{ products: Product[] }>('/products?all=true'),
        api.get<{ discounts: Discount[] }>('/discounts'),
        api.get<{ customers: AdminCustomerRow[] }>('/admin/customers'),
        api.get<{ settings: StoreSettings }>('/admin/settings'),
      ]);

      setOverview(ov.overview);
      setOrders(ord.orders);
      setCategories(cat.categories);
      setProducts(prod.products);
      setDiscounts(disc.discounts);
      setCustomers(cust.customers);
      setAdminSettings(sett.settings);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed loading admin data', 'error');
    }
  }, [notify]);

  useEffect(() => {
    if (user?.role === 'admin') {
      loadAdminData();
    }
  }, [user, loadAdminData]);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      const res = await api.post<{ user: User }>('/auth/admin-login', {
        email,
        password,
        rememberMe: true,
      });
      setUser(res.user);
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setLoggingIn(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FCF9F2]">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-[#C98A1A] border-t-transparent" />
      </div>
    );
  }

  // Stealth Admin Login Screen (NO placeholder examples)
  if (!user || user.role !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FCF9F2] p-4">
        <div className="w-full max-w-md rounded-3xl border border-[#C98A1A]/30 bg-white p-8 shadow-xl space-y-6">
          <div className="flex items-center justify-between">
            <BrandLogo size="md" />
            <button
              type="button"
              onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
              className="rounded-lg border border-[#241A12]/15 px-2.5 py-1 text-xs font-semibold cursor-pointer"
            >
              {lang === 'ar' ? 'EN' : 'عربي'}
            </button>
          </div>

          <div className="flex items-center gap-2 text-[#9E650D]">
            <Lock className="h-4 w-4" />
            <h1 className="font-display text-xl font-bold text-[#241A12]">
              {lang === 'ar' ? 'بوابة إدارة أوليفيا' : 'Olivia Studio Admin'}
            </h1>
          </div>

          {loginError && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800">
              {loginError}
            </div>
          )}

          <form onSubmit={handleAdminLogin} className="space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs font-semibold text-[#241A12] mb-1.5"
              >
                {lang === 'ar' ? 'البريد الإلكتروني' : 'Email'}
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-[#241A12]/15 bg-[#FCF9F2] px-3.5 py-2.5 text-sm focus:border-[#C98A1A] focus-visible:ring-2 focus-visible:ring-[#C98A1A]/40 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-semibold text-[#241A12] mb-1.5"
              >
                {lang === 'ar' ? 'كلمة المرور' : 'Password'}
              </label>
              <input
                id="admin-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-[#241A12]/15 bg-[#FCF9F2] px-3.5 py-2.5 text-sm focus:border-[#C98A1A] focus-visible:ring-2 focus-visible:ring-[#C98A1A]/40 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full rounded-xl bg-gradient-to-r from-[#B87308] via-[#C98A1A] to-[#DF961C] py-3 text-sm font-semibold text-[#FCF9F2] shadow-md hover:from-[#9E650D] hover:to-[#B87308] transition-colors cursor-pointer"
            >
              {loggingIn ? '...' : lang === 'ar' ? 'دخول لوحة التحكم' : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const pendingOrdersCount = orders.filter((o) => o.status === 'received').length;

  const navItems: {
    id: AdminTab;
    labelAr: string;
    labelEn: string;
    icon: React.ElementType;
    badge?: number;
  }[] = [
    { id: 'overview', labelAr: 'نظرة عامة', labelEn: 'Overview', icon: BarChart3 },
    {
      id: 'orders',
      labelAr: 'الطلبات',
      labelEn: 'Orders',
      icon: ShoppingBag,
      badge: pendingOrdersCount > 0 ? pendingOrdersCount : undefined,
    },
    { id: 'products', labelAr: 'المنتجات', labelEn: 'Products', icon: Package },
    {
      id: 'discounts',
      labelAr: 'الخصومات والعروض',
      labelEn: 'Discounts & Promotions',
      icon: Tag,
    },
    { id: 'categories', labelAr: 'الفئات', labelEn: 'Categories', icon: FolderTree },
    { id: 'customers', labelAr: 'العملاء', labelEn: 'Customers', icon: Users },
    {
      id: 'settings',
      labelAr: 'العملة والإعدادات',
      labelEn: 'Currency & Settings',
      icon: Settings,
    },
  ];

  const selectTab = (tab: AdminTab) => {
    setActiveTab(tab);
    setMobileSidebarOpen(false);
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    document.documentElement.scrollTop = 0;
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[#FCF9F2] border-e border-[#241A12]/10">
      <div className="p-4 space-y-5">
        <div className="flex items-center justify-between px-2 pt-1">
          <BrandLogo size="sm" />
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(false)}
            aria-label="Close menu"
            className="lg:hidden rounded-lg p-1.5 text-[#6B5848] hover:bg-[#F4ECDD]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => selectTab(item.id)}
                className={`flex w-full items-center justify-between gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-gradient-to-r from-[#241A12] to-[#3B2A1A] text-[#FCF9F2] shadow-sm'
                    : 'text-[#6B5848] hover:bg-[#F4ECDD]/70 hover:text-[#241A12]'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      active ? 'text-[#F4C451]' : 'text-[#9E650D]'
                    }`}
                  />
                  <span className="truncate">{lang === 'ar' ? item.labelAr : item.labelEn}</span>
                </span>
                {item.badge !== undefined && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                      active
                        ? 'bg-[#C98A1A] text-[#241A12]'
                        : 'bg-[#C98A1A]/18 text-[#9E650D]'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Sidebar Bottom Administration Card */}
      <div className="p-4 border-t border-[#241A12]/10 space-y-2.5">
        <div className="rounded-2xl border border-[#C98A1A]/25 bg-[#F4ECDD]/75 p-3.5 space-y-2.5">
          <div className="flex items-center gap-2 text-[11px] font-semibold text-[#6B5848]">
            <span className="h-2 w-2 rounded-full bg-[#4F6346]" />
            <span className="truncate">
              {lang === 'ar' ? 'إدارة متجر أوليفيا' : 'Olivia Studio Administration'}
            </span>
          </div>
          <button
            type="button"
            onClick={logout}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#241A12]/15 bg-white px-3 py-2 text-xs font-semibold text-[#241A12] hover:border-[#C98A1A] hover:text-[#9E650D] transition-colors cursor-pointer"
          >
            <Lock className="h-3.5 w-3.5 text-[#9E650D]" />
            <span>{lang === 'ar' ? 'قفل لوحة التحكم' : 'Lock Admin Panel'}</span>
          </button>
        </div>

        <Link
          to="/"
          className="flex w-full items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-[#241A12] hover:bg-[#F4ECDD] transition-colors"
        >
          <span>{lang === 'ar' ? 'العودة إلى المتجر' : 'Return to Storefront'}</span>
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F7F3EA] text-[#241A12] overflow-x-clip">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            onClick={() => setMobileSidebarOpen(false)}
            className="fixed inset-0 bg-[#241A12]/45 backdrop-blur-xs"
          />
          <aside className="relative z-10 w-64 max-w-[82vw] h-full shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 border-b border-[#241A12]/10 bg-[#FCF9F2]/92 backdrop-blur-md">
          <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(true)}
                aria-label="Open navigation"
                className="lg:hidden rounded-xl border border-[#241A12]/15 bg-white p-2 text-[#241A12]"
              >
                <Menu className="h-4 w-4" />
              </button>
              <span className="text-[11px] font-bold tracking-[0.16em] uppercase text-[#6B5848] truncate">
                {lang === 'ar' ? 'إدارة استوديو أوليفيا' : 'OLIVIA STUDIO ADMINISTRATION'}
              </span>
            </div>

            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
              <div className="flex items-center rounded-full border border-[#241A12]/12 bg-[#F4ECDD]/70 p-0.5 text-[11px] font-bold">
                <button
                  type="button"
                  onClick={() => setLang('en')}
                  className={`rounded-full px-2.5 py-1 transition-colors cursor-pointer ${
                    lang === 'en' ? 'bg-[#241A12] text-[#FCF9F2]' : 'text-[#6B5848]'
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => setLang('ar')}
                  className={`rounded-full px-2.5 py-1 transition-colors cursor-pointer ${
                    lang === 'ar' ? 'bg-[#241A12] text-[#FCF9F2]' : 'text-[#6B5848]'
                  }`}
                >
                  عربي
                </button>
              </div>

              <Link
                to="/"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#C98A1A]/40 bg-white px-3 py-1.5 text-xs font-semibold text-[#9E650D] hover:bg-[#C98A1A] hover:text-[#FCF9F2] transition-colors"
              >
                <span className="hidden sm:inline">
                  {lang === 'ar' ? 'معاينة المتجر' : 'Preview Live Storefront'}
                </span>
                <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </header>

        {/* Active Section */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {activeTab === 'overview' && (
            <AdminOverviewTab
              overview={overview}
              orders={orders}
              onNavigate={selectTab}
            />
          )}
          {activeTab === 'orders' && (
            <AdminOrdersTab
              orders={orders}
              settings={adminSettings}
              onRefresh={loadAdminData}
            />
          )}
          {activeTab === 'products' && (
            <AdminCatalogTab
              view="products"
              categories={categories}
              products={products}
              onRefresh={() => {
                loadAdminData();
                refreshCatalog();
              }}
            />
          )}
          {activeTab === 'categories' && (
            <AdminCatalogTab
              view="categories"
              categories={categories}
              products={products}
              onRefresh={() => {
                loadAdminData();
                refreshCatalog();
              }}
            />
          )}
          {activeTab === 'discounts' && (
            <AdminDiscountsTab
              discounts={discounts}
              categories={categories}
              products={products}
              orders={orders}
              onRefresh={loadAdminData}
            />
          )}
          {activeTab === 'customers' && (
            <AdminCustomersTab customers={customers} onRefresh={loadAdminData} />
          )}
          {activeTab === 'settings' && (
            <AdminSettingsTab settings={adminSettings} onRefresh={loadAdminData} />
          )}
        </main>
      </div>
    </div>
  );
};
