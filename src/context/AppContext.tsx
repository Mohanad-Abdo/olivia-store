import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { translations } from '../i18n/translations';
import { api } from '../services/api';
import {
  CartItem,
  Category,
  Currency,
  Language,
  Product,
  PromoTickerItem,
  StoreSettings,
  User,
} from '../types';

interface ToastMessage {
  id: string;
  text: string;
  tone: 'success' | 'error' | 'info';
}

interface AppContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  t: (typeof translations)['ar'] | (typeof translations)['en'];
  currency: Currency;
  setCurrency: (currency: Currency) => void;
  user: User | null;
  setUser: React.Dispatch<React.SetStateAction<User | null>>;
  authLoading: boolean;
  logout: () => Promise<void>;
  categories: Category[];
  products: Product[];
  catalogLoading: boolean;
  catalogError: boolean;
  refreshCatalog: () => Promise<void>;
  promos: PromoTickerItem[];
  refreshPromos: () => Promise<void>;
  settings: StoreSettings | null;
  refreshSettings: () => Promise<void>;
  cart: CartItem[];
  addToCart: (item: Omit<CartItem, 'key'>) => void;
  updateCartQty: (key: string, quantity: number) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;
  cartCount: number;
  cartSubtotal: number;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  isAuthModalOpen: boolean;
  setIsAuthModalOpen: (open: boolean) => void;
  notify: (text: string, tone?: 'success' | 'error' | 'info') => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const LANG_KEY = 'olivia_lang';
const CURRENCY_KEY = 'olivia_currency';
const CART_KEY = 'olivia_cart';

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Language>(() => {
    const saved = localStorage.getItem(LANG_KEY);
    return saved === 'en' ? 'en' : 'ar';
  });

  const [currency, setCurrencyState] = useState<Currency>(() => {
    const saved = localStorage.getItem(CURRENCY_KEY);
    return saved === 'USD' ? 'USD' : 'EGP';
  });

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem(CART_KEY);
      return raw ? (JSON.parse(raw) as CartItem[]) : [];
    } catch {
      return [];
    }
  });

  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState(false);
  const [promos, setPromos] = useState<PromoTickerItem[]>([]);
  const [settings, setSettings] = useState<StoreSettings | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const setLang = useCallback((nextLang: Language) => {
    setLangState(nextLang);
    localStorage.setItem(LANG_KEY, nextLang);
  }, []);

  const setCurrency = useCallback((nextCurrency: Currency) => {
    setCurrencyState(nextCurrency);
    localStorage.setItem(CURRENCY_KEY, nextCurrency);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title = translations[lang].pageTitle;
  }, [lang]);

  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }, [cart]);

  const notify = useCallback((text: string, tone: 'success' | 'error' | 'info' = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, text, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3600);
  }, []);

  const refreshCatalog = useCallback(async () => {
    setCatalogLoading(true);
    setCatalogError(false);
    try {
      const [catRes, prodRes] = await Promise.all([
        api.get<{ categories: Category[] }>('/categories'),
        api.get<{ products: Product[] }>('/products'),
      ]);
      setCategories(catRes.categories);
      setProducts(prodRes.products);
    } catch {
      setCatalogError(true);
    } finally {
      setCatalogLoading(false);
    }
  }, []);

  const refreshPromos = useCallback(async () => {
    try {
      const res = await api.get<{ promos: PromoTickerItem[] }>('/discounts/active-ticker');
      setPromos(res.promos);
    } catch {
      setPromos([]);
    }
  }, []);

  const refreshSettings = useCallback(async () => {
    try {
      const res = await api.get<{ settings: StoreSettings }>('/settings/public');
      setSettings(res.settings);
    } catch {
      // Ignore offline warning
    }
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get<{ user: User | null }>('/auth/me');
        setUser(res.user);
      } catch {
        setUser(null);
      } finally {
        setAuthLoading(false);
      }
    })();

    refreshCatalog();
    refreshPromos();
    refreshSettings();
  }, [refreshCatalog, refreshPromos, refreshSettings]);

  const logout = useCallback(async () => {
    await api.post('/auth/logout');
    setUser(null);
  }, []);

  const addToCart = useCallback((incoming: Omit<CartItem, 'key'>) => {
    const customSignature = incoming.customFieldValues
      .map((cf) => `${cf.fieldId}:${cf.value}`)
      .join('|');
    const key = `${incoming.productId}::${incoming.variantId}::${customSignature}`;

    setCart((prev) => {
      const idx = prev.findIndex((item) => item.key === key);
      if (idx >= 0) {
        const updated = [...prev];
        const nextQty = Math.min(updated[idx].stock || 99, updated[idx].quantity + incoming.quantity);
        updated[idx] = { ...updated[idx], quantity: nextQty };
        return updated;
      }
      return [...prev, { ...incoming, key }];
    });
  }, []);

  const updateCartQty = useCallback((key: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((item) => item.key !== key));
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.key === key
          ? { ...item, quantity: Math.min(item.stock || 99, quantity) }
          : item
      )
    );
  }, []);

  const removeFromCart = useCallback((key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal =
    Math.round(
      cart.reduce(
        (sum, item) => sum + (currency === 'USD' ? item.priceUsd : item.priceEgp) * item.quantity,
        0
      ) * 100
    ) / 100;

  return (
    <AppContext.Provider
      value={{
        lang,
        setLang,
        t: translations[lang],
        currency,
        setCurrency,
        user,
        setUser,
        authLoading,
        logout,
        categories,
        products,
        catalogLoading,
        catalogError,
        refreshCatalog,
        promos,
        refreshPromos,
        settings,
        refreshSettings,
        cart,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        cartCount,
        cartSubtotal,
        isCartOpen,
        setIsCartOpen,
        isAuthModalOpen,
        setIsAuthModalOpen,
        notify,
      }}
    >
      {children}
      {/* Toast Notification Stack */}
      <div
        aria-live="polite"
        className="fixed bottom-4 inset-x-4 sm:inset-x-auto sm:start-5 z-50 flex sm:max-w-sm flex-col gap-2 pointer-events-none"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto rounded-xl border px-4 py-3 text-sm font-medium shadow-lg backdrop-blur-md transition-opacity ${
              toast.tone === 'error'
                ? 'border-red-300 bg-red-50/95 text-red-900'
                : toast.tone === 'success'
                ? 'border-[#4F6346]/30 bg-[#FCF9F2]/95 text-[#241A12]'
                : 'border-[#C98A1A]/30 bg-[#FCF9F2]/95 text-[#241A12]'
            }`}
          >
            {toast.text}
          </div>
        ))}
      </div>
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
