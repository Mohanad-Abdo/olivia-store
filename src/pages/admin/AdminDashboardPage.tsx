import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  Lock,
  LogOut,
  Package,
  Settings,
  ShoppingBag,
  Tag,
  Users,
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

type AdminTab = 'overview' | 'orders' | 'catalog' | 'discounts' | 'customers' | 'settings';

export const AdminDashboardPage: React.FC = () => {
  const { lang, setLang, user, setUser, authLoading, logout, refreshCatalog, notify } =
    useApp();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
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
              {lang === 'ar' ? 'بوابة إدارة أوليفيا' : 'Olivia Store Admin'}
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
              className="w-full rounded-xl bg-[#241A12] py-3 text-sm font-semibold text-[#FCF9F2] hover:bg-[#9E650D] cursor-pointer"
            >
              {loggingIn ? '...' : lang === 'ar' ? 'دخول لوحة التحكم' : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const tabs: { id: AdminTab; labelAr: string; labelEn: string; icon: React.ElementType }[] = [
    { id: 'overview', labelAr: 'نظرة عامة', labelEn: 'Overview', icon: BarChart3 },
    { id: 'orders', labelAr: 'الطلبات', labelEn: 'Orders', icon: ShoppingBag },
    { id: 'catalog', labelAr: 'المنتجات والفئات', labelEn: 'Products & Categories', icon: Package },
    { id: 'discounts', labelAr: 'الخصومات', labelEn: 'Discounts', icon: Tag },
    { id: 'customers', labelAr: 'العملاء', labelEn: 'Customers', icon: Users },
    { id: 'settings', labelAr: 'الإعدادات والتنبيهات', labelEn: 'Settings & Telegram', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#FCF9F2] overflow-x-clip">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#241A12]/10 bg-[#241A12] text-[#FCF9F2]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <BrandLogo tone="light" size="sm" />
            <span className="hidden sm:inline rounded-full border border-[#C98A1A]/40 px-2.5 py-0.5 text-[11px] font-semibold text-[#E5B85C]">
              ADMIN STUDIO
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="text-xs font-medium text-[#F4ECDD]/80 hover:text-[#E5B85C]"
            >
              {lang === 'ar' ? 'عرض المتجر' : 'Storefront'}
            </Link>
            <button
              type="button"
              onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
              className="rounded-lg border border-[#F4ECDD]/20 px-2.5 py-1 text-xs font-semibold cursor-pointer"
            >
              {lang === 'ar' ? 'EN' : 'عربي'}
            </button>
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1 rounded-lg bg-[#C98A1A]/20 px-3 py-1.5 text-xs font-semibold text-[#E5B85C] cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>{lang === 'ar' ? 'خروج' : 'Logout'}</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
        {/* Tab Strip */}
        <nav className="flex flex-wrap gap-2">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#241A12] text-[#FCF9F2] shadow-sm'
                    : 'border border-[#241A12]/12 bg-white text-[#6B5848] hover:border-[#C98A1A] hover:text-[#241A12]'
                }`}
              >
                <Icon className={`h-4 w-4 ${active ? 'text-[#E5B85C]' : 'text-[#9E650D]'}`} />
                <span>{lang === 'ar' ? tab.labelAr : tab.labelEn}</span>
              </button>
            );
          })}
        </nav>

        {/* Tab Body */}
        {activeTab === 'overview' && <AdminOverviewTab overview={overview} />}
        {activeTab === 'orders' && (
          <AdminOrdersTab
            orders={orders}
            settings={adminSettings}
            onRefresh={loadAdminData}
          />
        )}
        {activeTab === 'catalog' && (
          <AdminCatalogTab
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
            onRefresh={loadAdminData}
          />
        )}
        {activeTab === 'customers' && (
          <AdminCustomersTab customers={customers} onRefresh={loadAdminData} />
        )}
        {activeTab === 'settings' && (
          <AdminSettingsTab settings={adminSettings} onRefresh={loadAdminData} />
        )}
      </div>
    </div>
  );
};
