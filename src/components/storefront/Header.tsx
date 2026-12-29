import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Globe,
  Menu,
  PackageSearch,
  ShoppingBag,
  User as UserIcon,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { BrandLogo } from '../brand/BrandLogo';

export const Header: React.FC = () => {
  const {
    lang,
    setLang,
    t,
    currency,
    setCurrency,
    user,
    logout,
    cartCount,
    setIsCartOpen,
    setIsAuthModalOpen,
  } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  const navLinks = [
    { to: '/', label: t.nav.home },
    { to: '/shop', label: t.nav.shop },
    { to: '/track-order', label: t.nav.track },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-[#241A12]/10 bg-[#FCF9F2]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 sm:gap-4 px-3 py-2.5 sm:px-6 sm:py-3 lg:px-8">
        <BrandLogo enableSecretTrigger size="md" />

        <nav className="hidden md:flex items-center gap-7">
          {navLinks.map((item) => {
            const active = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`text-sm font-medium transition-colors ${
                  active
                    ? 'text-[#9E650D] underline decoration-[#C98A1A] decoration-2 underline-offset-8'
                    : 'text-[#241A12]/80 hover:text-[#9E650D]'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
          {/* Currency Switcher (desktop/tablet top bar; mobile inside drawer) */}
          <div className="hidden sm:flex items-center rounded-full border border-[#C98A1A]/25 bg-[#F4ECDD]/70 p-0.5 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setCurrency('EGP')}
              className={`rounded-full px-2.5 py-1 transition-colors cursor-pointer ${
                currency === 'EGP'
                  ? 'bg-gradient-to-r from-[#B87308] to-[#DF961C] text-[#FCF9F2] shadow-xs'
                  : 'text-[#6B5848] hover:text-[#9E650D]'
              }`}
            >
              EGP
            </button>
            <button
              type="button"
              onClick={() => setCurrency('USD')}
              className={`rounded-full px-2.5 py-1 transition-colors cursor-pointer ${
                currency === 'USD'
                  ? 'bg-gradient-to-r from-[#B87308] to-[#DF961C] text-[#FCF9F2] shadow-xs'
                  : 'text-[#6B5848] hover:text-[#9E650D]'
              }`}
            >
              USD
            </button>
          </div>

          {/* Language Switcher */}
          <button
            type="button"
            onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
            aria-label="Toggle language"
            className="inline-flex items-center gap-1 rounded-full border border-[#241A12]/12 bg-[#FCF9F2] px-2.5 py-1.5 sm:px-3 text-xs font-semibold text-[#241A12] hover:border-[#C98A1A] transition-colors cursor-pointer"
          >
            <Globe className="h-3.5 w-3.5 text-[#9E650D]" />
            <span>{lang === 'ar' ? 'EN' : 'عربي'}</span>
          </button>

          {/* Account / Sign In */}
          {user ? (
            <div className="hidden sm:flex items-center gap-2">
              <Link
                to="/track-order"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#241A12]/12 bg-[#F4ECDD]/80 px-3 py-1.5 text-xs font-medium text-[#241A12] hover:border-[#C98A1A]"
              >
                <PackageSearch className="h-3.5 w-3.5 text-[#9E650D]" />
                <span className="max-w-[90px] truncate">{user.name.split(' ')[0]}</span>
              </Link>
              <button
                type="button"
                onClick={logout}
                className="text-xs font-medium text-[#6B5848] hover:text-[#241A12] px-2 py-1 cursor-pointer"
              >
                {t.nav.signOut}
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setIsAuthModalOpen(true)}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[#241A12]/15 bg-[#FCF9F2] px-3.5 py-1.5 text-xs font-semibold text-[#241A12] hover:border-[#C98A1A] transition-colors cursor-pointer"
            >
              <UserIcon className="h-3.5 w-3.5 text-[#9E650D]" />
              <span>{t.nav.signIn}</span>
            </button>
          )}

          {/* Cart Button */}
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            aria-label={t.cart.title}
            className="relative inline-flex items-center gap-1.5 sm:gap-2 rounded-full bg-gradient-to-r from-[#B87308] via-[#C98A1A] to-[#DF961C] px-2.5 py-1.5 sm:px-3.5 sm:py-2 text-xs font-semibold text-[#FCF9F2] shadow-sm shadow-[#C98A1A]/25 hover:from-[#9E650D] hover:to-[#C98A1A] transition-colors cursor-pointer"
          >
            <ShoppingBag className="h-4 w-4 text-[#FFF4D2]" />
            <span className="hidden sm:inline">{t.cart.title}</span>
            <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#241A12] px-1.5 text-[11px] font-bold text-[#F6C74D]">
              {cartCount}
            </span>
          </button>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Menu"
            className="md:hidden rounded-lg border border-[#241A12]/15 p-1.5 sm:p-2 text-[#241A12]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#241A12]/10 bg-[#FCF9F2] px-4 py-4 space-y-3">
          <div className="flex flex-col gap-2">
            {navLinks.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-[#241A12] hover:bg-[#F4ECDD]"
              >
                {item.label}
              </Link>
            ))}
            <Link
              to="/policies"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-[#241A12] hover:bg-[#F4ECDD]"
            >
              {t.nav.policies}
            </Link>
          </div>

          {/* Mobile Currency Switcher */}
          <div className="flex items-center justify-between border-t border-[#241A12]/10 pt-3">
            <span className="text-xs font-semibold text-[#6B5848]">
              {lang === 'ar' ? 'العملة' : 'Currency'}
            </span>
            <div className="flex items-center rounded-full border border-[#C98A1A]/25 bg-[#F4ECDD]/70 p-0.5 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setCurrency('EGP')}
                className={`rounded-full px-3 py-1 transition-colors cursor-pointer ${
                  currency === 'EGP'
                    ? 'bg-gradient-to-r from-[#B87308] to-[#DF961C] text-[#FCF9F2] shadow-xs'
                    : 'text-[#6B5848]'
                }`}
              >
                EGP
              </button>
              <button
                type="button"
                onClick={() => setCurrency('USD')}
                className={`rounded-full px-3 py-1 transition-colors cursor-pointer ${
                  currency === 'USD'
                    ? 'bg-gradient-to-r from-[#B87308] to-[#DF961C] text-[#FCF9F2] shadow-xs'
                    : 'text-[#6B5848]'
                }`}
              >
                USD
              </button>
            </div>
          </div>
          <div className="border-t border-[#241A12]/10 pt-3">
            {user ? (
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-[#241A12]">{user.name}</span>
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    setMobileOpen(false);
                  }}
                  className="text-xs font-semibold text-[#9E650D]"
                >
                  {t.nav.signOut}
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  setIsAuthModalOpen(true);
                }}
                className="w-full rounded-xl bg-gradient-to-r from-[#B87308] to-[#DF961C] py-2.5 text-sm font-semibold text-[#FCF9F2] shadow-xs"
              >
                {t.nav.signIn}
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
