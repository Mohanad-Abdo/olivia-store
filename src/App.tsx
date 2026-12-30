import React, { Suspense, lazy, useEffect, useLayoutEffect } from 'react';
import { BrowserRouter, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { AmbientBackground } from './components/animations/AmbientBackground';
import { AuthModal } from './components/storefront/AuthModal';
import { CartDrawer } from './components/storefront/CartDrawer';
import { Footer } from './components/storefront/Footer';
import { Header } from './components/storefront/Header';
import { PromoTicker } from './components/storefront/PromoTicker';
import { CartPage } from './pages/storefront/CartPage';
import { CheckoutPage } from './pages/storefront/CheckoutPage';
import { HomePage } from './pages/storefront/HomePage';
import { NotFoundPage } from './pages/storefront/NotFoundPage';
import { PoliciesPage } from './pages/storefront/PoliciesPage';
import { ProductPage } from './pages/storefront/ProductPage';
import { ShopPage } from './pages/storefront/ShopPage';
import { TrackOrderPage } from './pages/storefront/TrackOrderPage';

const AdminDashboardPage = lazy(() =>
  import('./pages/admin/AdminDashboardPage').then((m) => ({
    default: m.AdminDashboardPage,
  }))
);

const ADMIN_PATH = import.meta.env.VITE_ADMIN_PATH || '/atelier-ctrl-olivia';

const ScrollToTop: React.FC = () => {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
  }, []);

  useLayoutEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }

    const resetTop = () => {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    };

    resetTop();
    const raf1 = requestAnimationFrame(() => {
      resetTop();
      requestAnimationFrame(resetTop);
    });
    return () => cancelAnimationFrame(raf1);
  }, [pathname, hash]);

  return null;
};

const StorefrontLayout: React.FC = () => (
  <div className="relative min-h-screen flex flex-col bg-[#FCF9F2] text-[#241A12] overflow-x-clip">
    <AmbientBackground />
    <PromoTicker />
    <Header />
    <main className="flex-1">
      <Outlet />
    </main>
    <Footer />
    <CartDrawer />
    <AuthModal />
  </div>
);

export function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          {/* Stealth Admin Route (never linked publicly) */}
          <Route
            path={ADMIN_PATH}
            element={
              <Suspense
                fallback={
                  <div className="min-h-screen flex items-center justify-center bg-[#FCF9F2]">
                    <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#C98A1A] border-t-transparent" />
                  </div>
                }
              >
                <AdminDashboardPage />
              </Suspense>
            }
          />

          <Route element={<StorefrontLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/shop" element={<ShopPage />} />
            <Route path="/product/:slug" element={<ProductPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/track-order" element={<TrackOrderPage />} />
            <Route path="/policies" element={<PoliciesPage />} />

            {/* Direct guesses like /admin, /admin/login, /admin/settings NEVER expose admin */}
            <Route path="/admin" element={<NotFoundPage />} />
            <Route path="/admin/*" element={<NotFoundPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
