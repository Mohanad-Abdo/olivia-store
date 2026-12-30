import React, { useEffect, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  KeyRound,
  MessageCircle,
  Radio,
  Save,
  Send,
  ShieldAlert,
  Sparkles,
  Wallet,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { StoreSettings } from '../../types';

interface AdminSettingsTabProps {
  settings: StoreSettings | null;
  onRefresh: () => void;
}

const DEFAULT_TEMPLATES = {
  orderConfirmedAr: '',
  orderConfirmedEn: '',
  orderReadyAr: '',
  orderReadyEn: '',
  orderDeliveredAr: '',
  orderDeliveredEn: '',
  orderRejectedAr: '',
  orderRejectedEn: '',
};

export const AdminSettingsTab: React.FC<AdminSettingsTabProps> = ({
  settings,
  onRefresh,
}) => {
  const { lang, refreshSettings, logout, notify } = useApp();
  const [form, setForm] = useState<StoreSettings | null>(settings);
  const [saving, setSaving] = useState(false);
  const [testingTg, setTestingTg] = useState(false);
  const [detectingTg, setDetectingTg] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [updatingPwd, setUpdatingPwd] = useState(false);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  if (!form) {
    return <div className="h-64 animate-pulse rounded-2xl bg-[#F4ECDD]/70" />;
  }

  const saveAllSettings = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setSaving(true);
    try {
      await api.put('/admin/settings', form);
      onRefresh();
      refreshSettings();
      notify(lang === 'ar' ? 'تم حفظ جميع الإعدادات' : 'All settings saved', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Save failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDetectChatId = async () => {
    setDetectingTg(true);
    try {
      const res = await api.post<{ chatId: string }>('/admin/telegram/detect-chat', {
        botToken: form.telegram?.botToken || '',
      });
      setForm({
        ...form,
        telegram: {
          enabled: form.telegram?.enabled ?? true,
          botToken: form.telegram?.botToken || '',
          chatId: res.chatId,
        },
      });
      notify(
        lang === 'ar'
          ? `تم اكتشاف Chat ID بنجاح: ${res.chatId}`
          : `Detected Chat ID: ${res.chatId}`,
        'success'
      );
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not detect Chat ID', 'error');
    } finally {
      setDetectingTg(false);
    }
  };

  const handleTestTelegram = async () => {
    setTestingTg(true);
    try {
      await api.post('/admin/telegram/test', {
        botToken: form.telegram?.botToken || '',
        chatId: form.telegram?.chatId || '',
      });
      notify(
        lang === 'ar' ? 'تم إرسال رسالة اختبار تليجرام بنجاح!' : 'Telegram test alert sent!',
        'success'
      );
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Telegram test failed', 'error');
    } finally {
      setTestingTg(false);
    }
  };

  const handleUpdatePassword = async () => {
    if (!currentPassword || newPassword.length < 8) {
      notify(
        lang === 'ar'
          ? 'أدخل كلمة المرور الحالية وكلمة مرور جديدة (8 أحرف على الأقل)'
          : 'Enter current password and new password (8+ characters)',
        'error'
      );
      return;
    }
    setUpdatingPwd(true);
    try {
      await api.post('/auth/change-password', { currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      notify(
        lang === 'ar' ? 'تم تحديث كلمة المرور بنجاح' : 'Admin password updated',
        'success'
      );
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Password update failed', 'error');
    } finally {
      setUpdatingPwd(false);
    }
  };

  const handleRevokeAllSessions = async () => {
    try {
      await api.post('/auth/revoke-sessions');
      notify(
        lang === 'ar' ? 'تم إنهاء جميع الجلسات النشطة' : 'All sessions revoked',
        'info'
      );
      await logout();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not revoke sessions', 'error');
    }
  };

  const tgEnabled = Boolean(form.telegram?.enabled !== false && form.telegram?.botToken && form.telegram?.chatId);
  const templates = { ...DEFAULT_TEMPLATES, ...(form.whatsappTemplates || {}) };

  return (
    <form onSubmit={saveAllSettings} className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#241A12]">
            {lang === 'ar' ? 'العملة وإعدادات المتجر' : 'Currency & Store Settings'}
          </h1>
          <p className="text-xs sm:text-sm text-[#6B5848]">
            {lang === 'ar'
              ? 'إدارة حسابات الدفع المصرية والدولية (IBAN/SWIFT)، سعر الصرف، تنبيهات تليجرام، وقوالب واتساب.'
              : 'Configure EGP payment accounts, USD international IBAN, exchange rate, Telegram alerts, and WhatsApp templates.'}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {tgEnabled && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#4F6346]/12 px-3 py-1.5 text-[11px] font-bold text-[#4F6346]">
              <Radio className="h-3.5 w-3.5" />
              <span>{lang === 'ar' ? 'تليجرام متصل' : 'Telegram Alerts Live'}</span>
            </span>
          )}
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#B87308] via-[#C98A1A] to-[#DF961C] px-5 py-2.5 text-xs font-bold text-[#FCF9F2] shadow-sm hover:from-[#9E650D] hover:to-[#B87308] cursor-pointer"
          >
            <Save className="h-3.5 w-3.5" />
            <span>{saving ? '...' : lang === 'ar' ? 'حفظ التغييرات' : 'Save All Changes'}</span>
          </button>
        </div>
      </div>

      {/* 1. USD Payment — International Bank Transfer (IBAN) */}
      <section className="rounded-2xl border border-[#241A12]/10 bg-white p-5 sm:p-6 shadow-2xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#241A12]/8 pb-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#241A12] text-[#F4C451] text-xs font-bold">
              $
            </span>
            <div>
              <h2 className="font-display text-base sm:text-lg font-bold text-[#241A12]">
                {lang === 'ar'
                  ? 'الدفع بالدولار — التحويل البنكي الدولي (IBAN / SWIFT)'
                  : 'USD Payment — International Bank Transfer (IBAN)'}
              </h2>
              <p className="text-[11px] text-[#6B5848]">
                {lang === 'ar'
                  ? 'يظهر حصرياً عند اختيار العميل الدفع بعملة الدولار USD'
                  : 'Shown exclusively when the customer selects USD at checkout'}
              </p>
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#241A12] cursor-pointer">
            <input
              type="checkbox"
              checked={form.payments.intlBank.enabled}
              onChange={(e) =>
                setForm({
                  ...form,
                  payments: {
                    ...form.payments,
                    intlBank: { ...form.payments.intlBank, enabled: e.target.checked },
                  },
                })
              }
              className="accent-[#C98A1A]"
            />
            <span>{lang === 'ar' ? 'مُفعّل' : 'Active'}</span>
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-3 text-xs">
          <div>
            <label className="block font-semibold text-[#6B5848] mb-1">
              {lang === 'ar' ? 'اسم البنك' : 'Bank Name'}
            </label>
            <input
              type="text"
              value={form.payments.intlBank.bankName}
              onChange={(e) =>
                setForm({
                  ...form,
                  payments: {
                    ...form.payments,
                    intlBank: { ...form.payments.intlBank, bankName: e.target.value },
                  },
                })
              }
              className="w-full rounded-xl border border-[#241A12]/15 bg-[#FCF9F2] px-3 py-2"
            />
          </div>
          <div>
            <label className="block font-semibold text-[#6B5848] mb-1">
              {lang === 'ar' ? 'اسم صاحب الحساب' : 'Account Holder Name'}
            </label>
            <input
              type="text"
              value={form.payments.intlBank.accountName}
              onChange={(e) =>
                setForm({
                  ...form,
                  payments: {
                    ...form.payments,
                    intlBank: { ...form.payments.intlBank, accountName: e.target.value },
                  },
                })
              }
              className="w-full rounded-xl border border-[#241A12]/15 bg-[#FCF9F2] px-3 py-2"
            />
          </div>
          <div>
            <label className="block font-semibold text-[#6B5848] mb-1">
              {lang === 'ar' ? 'رقم الآيبان (IBAN)' : 'IBAN'}
            </label>
            <input
              type="text"
              dir="ltr"
              value={form.payments.intlBank.iban}
              onChange={(e) =>
                setForm({
                  ...form,
                  payments: {
                    ...form.payments,
                    intlBank: { ...form.payments.intlBank, iban: e.target.value },
                  },
                })
              }
              className="w-full rounded-xl border border-[#241A12]/15 bg-[#FCF9F2] px-3 py-2 font-mono"
            />
          </div>
          <div>
            <label className="block font-semibold text-[#6B5848] mb-1">
              {lang === 'ar' ? 'رمز السويفت (SWIFT / BIC)' : 'SWIFT / BIC Code'}
            </label>
            <input
              type="text"
              dir="ltr"
              value={form.payments.intlBank.swift}
              onChange={(e) =>
                setForm({
                  ...form,
                  payments: {
                    ...form.payments,
                    intlBank: { ...form.payments.intlBank, swift: e.target.value },
                  },
                })
              }
              className="w-full rounded-xl border border-[#241A12]/15 bg-[#FCF9F2] px-3 py-2 font-mono uppercase"
            />
          </div>
          <div>
            <label className="block font-semibold text-[#6B5848] mb-1">
              {lang === 'ar' ? 'دولة البنك' : 'Bank Country'}
            </label>
            <input
              type="text"
              value={form.payments.intlBank.bankCountry || 'Egypt'}
              onChange={(e) =>
                setForm({
                  ...form,
                  payments: {
                    ...form.payments,
                    intlBank: { ...form.payments.intlBank, bankCountry: e.target.value },
                  },
                })
              }
              className="w-full rounded-xl border border-[#241A12]/15 bg-[#FCF9F2] px-3 py-2"
            />
          </div>
          <div>
            <label className="block font-semibold text-[#6B5848] mb-1">
              {lang === 'ar' ? 'عملة الحساب' : 'Account Currency'}
            </label>
            <input
              type="text"
              dir="ltr"
              value={form.payments.intlBank.accountCurrency || 'USD'}
              onChange={(e) =>
                setForm({
                  ...form,
                  payments: {
                    ...form.payments,
                    intlBank: { ...form.payments.intlBank, accountCurrency: e.target.value },
                  },
                })
              }
              className="w-full rounded-xl border border-[#241A12]/15 bg-[#FCF9F2] px-3 py-2 uppercase"
            />
          </div>
          <div className="sm:col-span-3 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block font-semibold text-[#6B5848] mb-1">
                {lang === 'ar' ? 'تعليمات التحويل (إنجليزي)' : 'Transfer Instructions (English)'}
              </label>
              <textarea
                rows={2}
                dir="ltr"
                value={form.payments.intlBank.instructionsEn}
                onChange={(e) =>
                  setForm({
                    ...form,
                    payments: {
                      ...form.payments,
                      intlBank: { ...form.payments.intlBank, instructionsEn: e.target.value },
                    },
                  })
                }
                className="w-full rounded-xl border border-[#241A12]/15 bg-[#FCF9F2] px-3 py-2"
              />
            </div>
            <div>
              <label className="block font-semibold text-[#6B5848] mb-1">
                {lang === 'ar' ? 'تعليمات التحويل (عربي)' : 'Transfer Instructions (Arabic)'}
              </label>
              <textarea
                rows={2}
                value={form.payments.intlBank.instructionsAr}
                onChange={(e) =>
                  setForm({
                    ...form,
                    payments: {
                      ...form.payments,
                      intlBank: { ...form.payments.intlBank, instructionsAr: e.target.value },
                    },
                  })
                }
                className="w-full rounded-xl border border-[#241A12]/15 bg-[#FCF9F2] px-3 py-2"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. EGP Payment Accounts (Vodafone Cash, InstaPay, Wallets, Bank & COD) */}
      <section className="rounded-2xl border border-[#241A12]/10 bg-white p-5 sm:p-6 shadow-2xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#241A12]/8 pb-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#C98A1A]/18 text-[#9E650D]">
              <Wallet className="h-4 w-4" />
            </span>
            <h2 className="font-display text-base sm:text-lg font-bold text-[#241A12]">
              {lang === 'ar'
                ? 'حسابات الدفع بالجنيه المصري (فودافون كاش، إنستا باي، المحافظ، البنك)'
                : 'EGP Payment Accounts (Vodafone Cash, InstaPay, Wallets & Bank)'}
            </h2>
          </div>

          <label className="inline-flex items-center gap-2 rounded-full border border-[#4F6346]/30 bg-[#4F6346]/10 px-3 py-1 text-xs font-semibold text-[#4F6346] cursor-pointer">
            <input
              type="checkbox"
              checked={form.payments.cod.enabled}
              onChange={(e) =>
                setForm({
                  ...form,
                  payments: {
                    ...form.payments,
                    cod: { ...form.payments.cod, enabled: e.target.checked },
                  },
                })
              }
              className="accent-[#4F6346]"
            />
            <span>{lang === 'ar' ? 'تفعيل الدفع عند الاستلام (COD)' : 'Cash on Delivery (COD) Active'}</span>
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 text-xs">
          {/* Vodafone Cash */}
          <div className="rounded-2xl border border-[#241A12]/10 bg-[#FCF9F2]/70 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-bold text-sm text-[#241A12]">
                {lang === 'ar' ? 'فودافون كاش' : 'Vodafone Cash'}
              </span>
              <label className="inline-flex items-center gap-1.5 font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.payments.vodafoneCash.enabled}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      payments: {
                        ...form.payments,
                        vodafoneCash: { ...form.payments.vodafoneCash, enabled: e.target.checked },
                      },
                    })
                  }
                  className="accent-[#C98A1A]"
                />
                <span>{lang === 'ar' ? 'نشط' : 'Active'}</span>
              </label>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#6B5848] mb-1">
                {lang === 'ar' ? 'رقم المحفظة / الحساب' : 'Account Number / Address'}
              </label>
              <input
                type="text"
                dir="ltr"
                value={form.payments.vodafoneCash.number}
                onChange={(e) =>
                  setForm({
                    ...form,
                    payments: {
                      ...form.payments,
                      vodafoneCash: { ...form.payments.vodafoneCash, number: e.target.value },
                    },
                  })
                }
                className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#6B5848] mb-1">
                {lang === 'ar' ? 'اسم صاحب الحساب' : 'Account Holder'}
              </label>
              <input
                type="text"
                value={form.payments.vodafoneCash.accountName}
                onChange={(e) =>
                  setForm({
                    ...form,
                    payments: {
                      ...form.payments,
                      vodafoneCash: { ...form.payments.vodafoneCash, accountName: e.target.value },
                    },
                  })
                }
                className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3 py-2"
              />
            </div>
          </div>

          {/* InstaPay Egypt */}
          <div className="rounded-2xl border border-[#241A12]/10 bg-[#FCF9F2]/70 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-bold text-sm text-[#241A12]">
                {lang === 'ar' ? 'إنستا باي مصر (InstaPay)' : 'InstaPay Egypt'}
              </span>
              <label className="inline-flex items-center gap-1.5 font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.payments.instapay.enabled}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      payments: {
                        ...form.payments,
                        instapay: { ...form.payments.instapay, enabled: e.target.checked },
                      },
                    })
                  }
                  className="accent-[#C98A1A]"
                />
                <span>{lang === 'ar' ? 'نشط' : 'Active'}</span>
              </label>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#6B5848] mb-1">
                {lang === 'ar' ? 'عنوان / رقم إنستا باي' : 'InstaPay Handle / Phone'}
              </label>
              <input
                type="text"
                dir="ltr"
                value={form.payments.instapay.handle}
                onChange={(e) =>
                  setForm({
                    ...form,
                    payments: {
                      ...form.payments,
                      instapay: { ...form.payments.instapay, handle: e.target.value },
                    },
                  })
                }
                className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#6B5848] mb-1">
                {lang === 'ar' ? 'اسم صاحب الحساب' : 'Account Holder'}
              </label>
              <input
                type="text"
                value={form.payments.instapay.accountName}
                onChange={(e) =>
                  setForm({
                    ...form,
                    payments: {
                      ...form.payments,
                      instapay: { ...form.payments.instapay, accountName: e.target.value },
                    },
                  })
                }
                className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3 py-2"
              />
            </div>
          </div>

          {/* Other Mobile Wallets */}
          <div className="rounded-2xl border border-[#241A12]/10 bg-[#FCF9F2]/70 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-bold text-sm text-[#241A12]">
                {lang === 'ar'
                  ? 'محافظ اتصالات / أورنج / WE كاش'
                  : 'Etisalat / Orange / WE Cash Wallet'}
              </span>
              <label className="inline-flex items-center gap-1.5 font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.payments.ewallets.enabled}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      payments: {
                        ...form.payments,
                        ewallets: { ...form.payments.ewallets, enabled: e.target.checked },
                      },
                    })
                  }
                  className="accent-[#C98A1A]"
                />
                <span>{lang === 'ar' ? 'نشط' : 'Active'}</span>
              </label>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#6B5848] mb-1">
                {lang === 'ar' ? 'رقم المحفظة / الحساب' : 'Account Number / Address'}
              </label>
              <input
                type="text"
                dir="ltr"
                value={form.payments.ewallets.number}
                onChange={(e) =>
                  setForm({
                    ...form,
                    payments: {
                      ...form.payments,
                      ewallets: { ...form.payments.ewallets, number: e.target.value },
                    },
                  })
                }
                className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#6B5848] mb-1">
                {lang === 'ar' ? 'اسم صاحب الحساب' : 'Account Holder'}
              </label>
              <input
                type="text"
                value={form.payments.ewallets.accountName || ''}
                onChange={(e) =>
                  setForm({
                    ...form,
                    payments: {
                      ...form.payments,
                      ewallets: { ...form.payments.ewallets, accountName: e.target.value },
                    },
                  })
                }
                className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3 py-2"
              />
            </div>
          </div>

          {/* Local Bank Transfer */}
          <div className="rounded-2xl border border-[#241A12]/10 bg-[#FCF9F2]/70 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-bold text-sm text-[#241A12]">
                {lang === 'ar' ? 'التحويل البنكي المحلي (ج.م)' : 'Local Bank Transfer (EGP)'}
              </span>
              <label className="inline-flex items-center gap-1.5 font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.payments.localBank.enabled}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      payments: {
                        ...form.payments,
                        localBank: { ...form.payments.localBank, enabled: e.target.checked },
                      },
                    })
                  }
                  className="accent-[#C98A1A]"
                />
                <span>{lang === 'ar' ? 'نشط' : 'Active'}</span>
              </label>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-semibold text-[#6B5848] mb-1">
                  {lang === 'ar' ? 'رقم الحساب' : 'Account Number'}
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={form.payments.localBank.accountNumber}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      payments: {
                        ...form.payments,
                        localBank: { ...form.payments.localBank, accountNumber: e.target.value },
                      },
                    })
                  }
                  className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#6B5848] mb-1">
                  {lang === 'ar' ? 'رقم الآيبان (IBAN)' : 'IBAN'}
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={form.payments.localBank.iban}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      payments: {
                        ...form.payments,
                        localBank: { ...form.payments.localBank, iban: e.target.value },
                      },
                    })
                  }
                  className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3 py-2"
                />
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#6B5848] mb-1">
                {lang === 'ar' ? 'اسم صاحب الحساب' : 'Account Holder'}
              </label>
              <input
                type="text"
                value={form.payments.localBank.accountName}
                onChange={(e) =>
                  setForm({
                    ...form,
                    payments: {
                      ...form.payments,
                      localBank: { ...form.payments.localBank, accountName: e.target.value },
                    },
                  })
                }
                className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3 py-2"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 3. Currency Rate & Store Settings */}
      <section className="rounded-2xl border border-[#241A12]/10 bg-white p-5 sm:p-6 shadow-2xs space-y-4">
        <div className="flex items-center gap-2.5 border-b border-[#241A12]/8 pb-3">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#F4ECDD] text-[#9E650D]">
            <Building2 className="h-4 w-4" />
          </span>
          <h2 className="font-display text-base sm:text-lg font-bold text-[#241A12]">
            {lang === 'ar' ? 'سعر الصرف وإعدادات المتجر' : 'Currency Rate & Store Settings'}
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-3 text-xs">
          <div>
            <label className="block font-semibold text-[#6B5848] mb-1">
              {lang === 'ar' ? 'اسم المتجر (إنجليزي)' : 'Brand Name (EN)'}
            </label>
            <input
              type="text"
              dir="ltr"
              value={form.brandNameEn}
              onChange={(e) => setForm({ ...form, brandNameEn: e.target.value })}
              className="w-full rounded-xl border border-[#241A12]/15 bg-[#FCF9F2] px-3 py-2"
            />
          </div>
          <div>
            <label className="block font-semibold text-[#6B5848] mb-1">
              {lang === 'ar'
                ? 'سعر الصرف المرجعي (جنيه لكل 1 دولار)'
                : 'Reference Rate (EGP per 1 USD)'}
            </label>
            <input
              type="number"
              min={1}
              step={0.1}
              value={form.egpPerUsd}
              onChange={(e) => setForm({ ...form, egpPerUsd: Number(e.target.value) || 50 })}
              className="w-full rounded-xl border border-[#C98A1A]/40 bg-[#FCF9F2] px-3 py-2 font-bold text-[#9E650D]"
            />
          </div>
          <div>
            <label className="block font-semibold text-[#6B5848] mb-1">
              {lang === 'ar' ? 'رقم واتساب الدعم' : 'Support WhatsApp'}
            </label>
            <input
              type="text"
              dir="ltr"
              value={form.whatsappNumber}
              onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
              className="w-full rounded-xl border border-[#241A12]/15 bg-[#FCF9F2] px-3 py-2"
            />
          </div>
          <div>
            <label className="block font-semibold text-[#6B5848] mb-1">
              {lang === 'ar' ? 'البريد الإلكتروني للدعم' : 'Support Email'}
            </label>
            <input
              type="email"
              dir="ltr"
              value={form.supportEmail}
              onChange={(e) => setForm({ ...form, supportEmail: e.target.value })}
              className="w-full rounded-xl border border-[#241A12]/15 bg-[#FCF9F2] px-3 py-2"
            />
          </div>
          <div>
            <label className="block font-semibold text-[#6B5848] mb-1">
              {lang === 'ar' ? 'رابط صفحة فيسبوك' : 'Facebook URL'}
            </label>
            <input
              type="url"
              dir="ltr"
              value={form.facebookUrl}
              onChange={(e) => setForm({ ...form, facebookUrl: e.target.value })}
              className="w-full rounded-xl border border-[#241A12]/15 bg-[#FCF9F2] px-3 py-2"
            />
          </div>
          <div>
            <label className="block font-semibold text-[#6B5848] mb-1">
              {lang === 'ar' ? 'تكلفة الشحن الدولي ($)' : 'International Shipping (USD)'}
            </label>
            <input
              type="number"
              min={0}
              value={form.intlShippingUsd}
              onChange={(e) => setForm({ ...form, intlShippingUsd: Number(e.target.value) || 0 })}
              className="w-full rounded-xl border border-[#241A12]/15 bg-[#FCF9F2] px-3 py-2"
            />
          </div>
        </div>
      </section>

      {/* 4. Instant Admin Telegram Order Alerts */}
      <section className="rounded-2xl border border-[#C98A1A]/35 bg-white p-5 sm:p-6 shadow-2xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
              <Send className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-display text-base sm:text-lg font-bold text-[#241A12]">
                {lang === 'ar'
                  ? 'تنبيهات تليجرام الفورية للطلبات (مجانية مدى الحياة)'
                  : 'Instant Admin Telegram Order Alerts (Free Forever)'}
              </h2>
              <p className="text-[11px] text-[#6B5848]">
                {lang === 'ar'
                  ? 'إشعار فوري على تليجرام بمجرد وصول أي طلب جديد'
                  : 'Receive real-time Telegram notifications the moment any new order arrives.'}
              </p>
            </div>
          </div>

          <label className="inline-flex items-center gap-2 rounded-full border border-[#4F6346]/25 bg-[#4F6346]/10 px-3 py-1 text-xs font-semibold text-[#4F6346] cursor-pointer">
            <input
              type="checkbox"
              checked={form.telegram?.enabled !== false}
              onChange={(e) =>
                setForm({
                  ...form,
                  telegram: {
                    botToken: form.telegram?.botToken || '',
                    chatId: form.telegram?.chatId || '',
                    enabled: e.target.checked,
                  },
                })
              }
              className="accent-[#4F6346]"
            />
            <span>
              {tgEnabled
                ? lang === 'ar'
                  ? 'التنبيهات مفعّلة'
                  : 'Alerts Enabled'
                : lang === 'ar'
                ? 'تفعيل التنبيهات'
                : 'Enable Alerts'}
            </span>
          </label>
        </div>

        <div className="rounded-xl bg-[#FCF9F2] border border-[#241A12]/10 p-3.5 text-[11px] text-[#6B5848] space-y-1">
          <div className="font-bold text-[#241A12]">
            {lang === 'ar' ? 'إعداد سريع في دقيقتين:' : 'Quick 2-Minute Setup:'}
          </div>
          <div>
            {lang === 'ar'
              ? '1. افتح @BotFather في تليجرام وأرسل /newbot ثم انسخ التوكن والصقه بالأسفل.'
              : '1. Open @BotFather in Telegram, send /newbot, and paste the Bot Token below.'}
          </div>
          <div>
            {lang === 'ar'
              ? '2. افتح البوت الجديد واضغط Start ثم اضغط زر اكتشاف Chat ID تلقائياً.'
              : '2. Open your new bot in Telegram, press Start, then click Detect My Chat ID.'}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 text-xs">
          <div>
            <label className="block font-semibold text-[#6B5848] mb-1">
              {lang === 'ar' ? 'توكن بوت تليجرام (Bot Token)' : 'Telegram Bot Token'}
            </label>
            <input
              type="text"
              dir="ltr"
              value={form.telegram?.botToken || ''}
              onChange={(e) =>
                setForm({
                  ...form,
                  telegram: {
                    enabled: form.telegram?.enabled ?? true,
                    chatId: form.telegram?.chatId || '',
                    botToken: e.target.value,
                  },
                })
              }
              className="w-full rounded-xl border border-[#241A12]/15 bg-[#FCF9F2] px-3 py-2 font-mono"
            />
          </div>
          <div>
            <label className="block font-semibold text-[#6B5848] mb-1">
              {lang === 'ar' ? 'معرّف المحادثة (Chat ID)' : 'Telegram Chat ID'}
            </label>
            <input
              type="text"
              dir="ltr"
              value={form.telegram?.chatId || ''}
              onChange={(e) =>
                setForm({
                  ...form,
                  telegram: {
                    enabled: form.telegram?.enabled ?? true,
                    botToken: form.telegram?.botToken || '',
                    chatId: e.target.value,
                  },
                })
              }
              className="w-full rounded-xl border border-[#241A12]/15 bg-[#FCF9F2] px-3 py-2 font-mono"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={detectingTg}
            onClick={handleDetectChatId}
            className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-700 cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>{detectingTg ? '...' : lang === 'ar' ? 'اكتشاف Chat ID تلقائياً' : 'Detect My Chat ID'}</span>
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={() => saveAllSettings()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#241A12]/15 bg-white px-4 py-2 text-xs font-semibold text-[#241A12] hover:border-[#C98A1A] cursor-pointer"
          >
            <Save className="h-3.5 w-3.5" />
            <span>{lang === 'ar' ? 'حفظ الإعدادات' : 'Save Settings'}</span>
          </button>

          <button
            type="button"
            disabled={testingTg}
            onClick={handleTestTelegram}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#241A12] px-4 py-2 text-xs font-semibold text-[#FCF9F2] hover:bg-[#9E650D] cursor-pointer"
          >
            <Send className="h-3.5 w-3.5 text-[#F4C451]" />
            <span>
              {testingTg ? '...' : lang === 'ar' ? 'إرسال تنبيه تجريبي الآن' : 'Send Test Alert Now'}
            </span>
          </button>
        </div>
      </section>

      {/* 5. Studio Security & Password */}
      <section className="rounded-2xl border border-[#241A12]/10 bg-white p-5 sm:p-6 shadow-2xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-red-50 text-red-700">
              <KeyRound className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-display text-base sm:text-lg font-bold text-[#241A12]">
                {lang === 'ar' ? 'الأمان وكلمة مرور الإدارة' : 'Studio Security & Password'}
              </h2>
              <p className="text-[11px] text-[#6B5848]">
                {lang === 'ar'
                  ? 'تحديث كلمة مرور لوحة التحكم أو إنهاء جميع الجلسات النشطة فوراً.'
                  : 'Update your administrator password or revoke all active sessions immediately.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleRevokeAllSessions}
            className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 cursor-pointer"
          >
            <ShieldAlert className="h-3.5 w-3.5" />
            <span>{lang === 'ar' ? 'إنهاء جميع الجلسات' : 'Revoke All Sessions'}</span>
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-12 items-end text-xs">
          <div className="sm:col-span-4">
            <label className="block font-semibold text-[#6B5848] mb-1">
              {lang === 'ar' ? 'كلمة المرور الحالية' : 'Current Password'}
            </label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full rounded-xl border border-[#241A12]/15 bg-[#FCF9F2] px-3 py-2"
            />
          </div>
          <div className="sm:col-span-5">
            <label className="block font-semibold text-[#6B5848] mb-1">
              {lang === 'ar' ? 'كلمة المرور الجديدة (8+ أحرف)' : 'New Password (8+ chars)'}
            </label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full rounded-xl border border-[#241A12]/15 bg-[#FCF9F2] px-3 py-2"
            />
          </div>
          <div className="sm:col-span-3">
            <button
              type="button"
              disabled={updatingPwd}
              onClick={handleUpdatePassword}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#241A12] px-4 py-2 text-xs font-semibold text-[#FCF9F2] hover:bg-[#9E650D] cursor-pointer"
            >
              <CheckCircle2 className="h-3.5 w-3.5 text-[#F4C451]" />
              <span>{updatingPwd ? '...' : lang === 'ar' ? 'تحديث كلمة المرور' : 'Update Password'}</span>
            </button>
          </div>
        </div>
      </section>

      {/* 6. WhatsApp Message Templates */}
      <section className="rounded-2xl border border-[#241A12]/10 bg-white p-5 sm:p-6 shadow-2xs space-y-4">
        <div className="flex items-center gap-2.5 border-b border-[#241A12]/8 pb-3">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#25D366]/15 text-[#15803D]">
            <MessageCircle className="h-4 w-4" />
          </span>
          <div>
            <h2 className="font-display text-base sm:text-lg font-bold text-[#241A12]">
              {lang === 'ar' ? 'قوالب رسائل واتساب للعملاء' : 'WhatsApp Message Templates'}
            </h2>
            <p className="text-[11px] text-[#6B5848]">
              {lang === 'ar'
                ? 'المتغيرات المتاحة: {customerName}، {orderNumber}، {total}، {eta}، {brandName}'
                : 'Variables: {customerName}, {orderNumber}, {total}, {eta}, {brandName}'}
            </p>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 text-xs">
          <div className="rounded-2xl border border-[#241A12]/10 bg-[#FCF9F2]/60 p-4 space-y-2">
            <div className="flex items-center justify-between font-bold text-[#241A12]">
              <span>
                {lang === 'ar' ? 'الطلب قيد التجهيز' : 'Order Preparing (AR / EN)'}
              </span>
              <span className="rounded-full bg-sky-50 px-2 py-0.5 text-[10px] text-sky-700">
                {lang === 'ar' ? 'جاري التجهيز' : 'Preparing'}
              </span>
            </div>
            <textarea
              rows={3}
              value={lang === 'ar' ? templates.orderConfirmedAr : templates.orderConfirmedEn}
              onChange={(e) =>
                setForm({
                  ...form,
                  whatsappTemplates: {
                    ...templates,
                    [lang === 'ar' ? 'orderConfirmedAr' : 'orderConfirmedEn']: e.target.value,
                  },
                })
              }
              className="w-full rounded-xl border border-[#241A12]/15 bg-white p-2.5"
            />
          </div>

          <div className="rounded-2xl border border-[#241A12]/10 bg-[#FCF9F2]/60 p-4 space-y-2">
            <div className="flex items-center justify-between font-bold text-[#241A12]">
              <span>
                {lang === 'ar' ? 'الطلب جاهز للتوصيل' : 'Order Ready (AR / EN)'}
              </span>
              <span className="rounded-full bg-[#4F6346]/15 px-2 py-0.5 text-[10px] text-[#4F6346]">
                {lang === 'ar' ? 'جاهز' : 'Ready'}
              </span>
            </div>
            <textarea
              rows={3}
              value={lang === 'ar' ? templates.orderReadyAr : templates.orderReadyEn}
              onChange={(e) =>
                setForm({
                  ...form,
                  whatsappTemplates: {
                    ...templates,
                    [lang === 'ar' ? 'orderReadyAr' : 'orderReadyEn']: e.target.value,
                  },
                })
              }
              className="w-full rounded-xl border border-[#241A12]/15 bg-white p-2.5"
            />
          </div>

          <div className="rounded-2xl border border-[#241A12]/10 bg-[#FCF9F2]/60 p-4 space-y-2">
            <div className="flex items-center justify-between font-bold text-[#241A12]">
              <span>
                {lang === 'ar'
                  ? 'مشكلة في تأكيد الدفع'
                  : 'Payment Verification Issue (AR / EN)'}
              </span>
              <span className="rounded-full bg-red-50 px-2 py-0.5 text-[10px] text-red-700">
                {lang === 'ar' ? 'مرفوض' : 'Rejected'}
              </span>
            </div>
            <textarea
              rows={3}
              value={lang === 'ar' ? templates.orderRejectedAr : templates.orderRejectedEn}
              onChange={(e) =>
                setForm({
                  ...form,
                  whatsappTemplates: {
                    ...templates,
                    [lang === 'ar' ? 'orderRejectedAr' : 'orderRejectedEn']: e.target.value,
                  },
                })
              }
              className="w-full rounded-xl border border-[#241A12]/15 bg-white p-2.5"
            />
          </div>

          <div className="rounded-2xl border border-[#241A12]/10 bg-[#FCF9F2]/60 p-4 space-y-2">
            <div className="flex items-center justify-between font-bold text-[#241A12]">
              <span>
                {lang === 'ar' ? 'تم تسليم الطلب' : 'Order Delivered (AR / EN)'}
              </span>
              <span className="rounded-full bg-[#241A12]/10 px-2 py-0.5 text-[10px] text-[#241A12]">
                {lang === 'ar' ? 'تم التسليم' : 'Delivered'}
              </span>
            </div>
            <textarea
              rows={3}
              value={lang === 'ar' ? templates.orderDeliveredAr : templates.orderDeliveredEn}
              onChange={(e) =>
                setForm({
                  ...form,
                  whatsappTemplates: {
                    ...templates,
                    [lang === 'ar' ? 'orderDeliveredAr' : 'orderDeliveredEn']: e.target.value,
                  },
                })
              }
              className="w-full rounded-xl border border-[#241A12]/15 bg-white p-2.5"
            />
          </div>
        </div>
      </section>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#B87308] via-[#C98A1A] to-[#DF961C] px-8 py-3 text-sm font-bold text-[#FCF9F2] shadow-md hover:from-[#9E650D] hover:to-[#B87308] cursor-pointer"
        >
          <Save className="h-4 w-4" />
          <span>{saving ? '...' : lang === 'ar' ? 'حفظ جميع الإعدادات' : 'Save All Settings'}</span>
        </button>
      </div>
    </form>
  );
};
