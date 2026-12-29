import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Lock, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { User } from '../../types';

export const AuthModal: React.FC = () => {
  const { lang, t, isAuthModalOpen, setIsAuthModalOpen, setUser, notify } = useApp();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const res =
        mode === 'login'
          ? await api.post<{ user: User }>('/auth/login', { email, password, rememberMe })
          : await api.post<{ user: User }>('/auth/register', {
              name,
              email,
              phone,
              password,
              rememberMe,
            });

      setUser(res.user);
      setIsAuthModalOpen(false);
      notify(
        lang === 'ar' ? `مرحبًا ${res.user.name}` : `Welcome, ${res.user.name}`,
        'success'
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isAuthModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsAuthModalOpen(false)}
            className="fixed inset-0 bg-[#241A12]/50 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            className="relative z-10 max-h-[90vh] w-full max-w-md overflow-y-auto rounded-3xl border border-[#C98A1A]/25 bg-[#FCF9F2] p-5 sm:p-8 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4 mb-5">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F4ECDD] text-[#9E650D]">
                  <Lock className="h-4 w-4" />
                </span>
                <h2 className="font-display text-xl font-bold text-[#241A12]">
                  {mode === 'login' ? t.auth.loginTitle : t.auth.registerTitle}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsAuthModalOpen(false)}
                aria-label="Close"
                className="rounded-lg p-1.5 text-[#6B5848] hover:bg-[#F4ECDD] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {error && (
              <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'register' && (
                <>
                  <div>
                    <label
                      htmlFor="auth-name"
                      className="block text-xs font-semibold text-[#241A12] mb-1.5"
                    >
                      {t.auth.nameLabel}
                    </label>
                    <input
                      id="auth-name"
                      type="text"
                      required
                      minLength={2}
                      autoComplete="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3.5 py-2.5 text-sm text-[#241A12] focus:border-[#C98A1A] focus-visible:ring-2 focus-visible:ring-[#C98A1A]/40 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="auth-phone"
                      className="block text-xs font-semibold text-[#241A12] mb-1.5"
                    >
                      {t.auth.phoneLabel}
                    </label>
                    <input
                      id="auth-phone"
                      type="tel"
                      required
                      minLength={6}
                      autoComplete="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3.5 py-2.5 text-sm text-[#241A12] focus:border-[#C98A1A] focus-visible:ring-2 focus-visible:ring-[#C98A1A]/40 focus:outline-none"
                    />
                  </div>
                </>
              )}

              <div>
                <label
                  htmlFor="auth-email"
                  className="block text-xs font-semibold text-[#241A12] mb-1.5"
                >
                  {t.auth.emailLabel}
                </label>
                <input
                  id="auth-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3.5 py-2.5 text-sm text-[#241A12] focus:border-[#C98A1A] focus-visible:ring-2 focus-visible:ring-[#C98A1A]/40 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="auth-password"
                  className="block text-xs font-semibold text-[#241A12] mb-1.5"
                >
                  {t.auth.passwordLabel}
                </label>
                <input
                  id="auth-password"
                  type="password"
                  required
                  minLength={6}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3.5 py-2.5 text-sm text-[#241A12] focus:border-[#C98A1A] focus-visible:ring-2 focus-visible:ring-[#C98A1A]/40 focus:outline-none"
                />
              </div>

              <label className="flex items-center gap-2 text-xs text-[#6B5848] cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded border-[#241A12]/25 accent-[#C98A1A]"
                />
                <span>{t.auth.rememberMe}</span>
              </label>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-gradient-to-r from-[#B87308] via-[#C98A1A] to-[#DF961C] py-3 text-sm font-semibold text-[#FCF9F2] shadow-sm hover:from-[#9E650D] hover:to-[#B87308] transition-colors disabled:opacity-60 cursor-pointer"
              >
                {mode === 'login' ? t.auth.loginBtn : t.auth.registerBtn}
              </button>
            </form>

            <div className="mt-5 border-t border-[#241A12]/10 pt-4 text-center">
              <button
                type="button"
                onClick={() => {
                  setError('');
                  setMode((m) => (m === 'login' ? 'register' : 'login'));
                }}
                className="text-xs font-semibold text-[#9E650D] hover:text-[#241A12] cursor-pointer"
              >
                {mode === 'login' ? t.auth.switchToRegister : t.auth.switchToLogin}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
