import React, { useEffect, useState } from 'react';
import { Send } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { StoreSettings } from '../../types';

interface AdminSettingsTabProps {
  settings: StoreSettings | null;
  onRefresh: () => void;
}

export const AdminSettingsTab: React.FC<AdminSettingsTabProps> = ({
  settings,
  onRefresh,
}) => {
  const { lang, refreshSettings, notify } = useApp();
  const [form, setForm] = useState<StoreSettings | null>(settings);
  const [saving, setSaving] = useState(false);
  const [testingTg, setTestingTg] = useState(false);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  if (!form) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/admin/settings', form);
      onRefresh();
      refreshSettings();
      notify(lang === 'ar' ? 'تم حفظ الإعدادات' : 'Settings saved', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Save failed', 'error');
    } finally {
      setSaving(false);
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

  return (
    <form onSubmit={handleSave} className="space-y-8">
      {/* Brand & Socials */}
      <section className="rounded-2xl border border-[#241A12]/12 bg-[#FCF9F2] p-6 space-y-4">
        <h3 className="font-display text-lg font-bold text-[#241A12]">
          {lang === 'ar' ? 'بيانات المتجر والتواصل' : 'Brand & Contact Details'}
        </h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold mb-1">Support Email</label>
            <input
              type="email"
              value={form.supportEmail}
              onChange={(e) => setForm({ ...form, supportEmail: e.target.value })}
              className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">WhatsApp Number</label>
            <input
              type="text"
              value={form.whatsappNumber}
              onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
              className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Facebook URL</label>
            <input
              type="url"
              value={form.facebookUrl}
              onChange={(e) => setForm({ ...form, facebookUrl: e.target.value })}
              className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Instagram URL</label>
            <input
              type="url"
              value={form.instagramUrl}
              onChange={(e) => setForm({ ...form, instagramUrl: e.target.value })}
              className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3 py-2 text-xs"
            />
          </div>
        </div>
      </section>

      {/* Dynamic Payment Accounts */}
      <section className="rounded-2xl border border-[#241A12]/12 bg-[#FCF9F2] p-6 space-y-5">
        <h3 className="font-display text-lg font-bold text-[#241A12]">
          {lang === 'ar' ? 'حسابات الدفع (EGP & USD)' : 'Dynamic Payment Accounts (EGP & USD)'}
        </h3>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-[#241A12]/10 bg-white p-4 space-y-2">
            <label className="flex items-center justify-between text-xs font-bold">
              <span>Vodafone Cash</span>
              <input
                type="checkbox"
                checked={form.payments.vodafoneCash.enabled}
                onChange={(e) =>
                  setForm({
                    ...form,
                    payments: {
                      ...form.payments,
                      vodafoneCash: {
                        ...form.payments.vodafoneCash,
                        enabled: e.target.checked,
                      },
                    },
                  })
                }
              />
            </label>
            <input
              type="text"
              value={form.payments.vodafoneCash.number}
              onChange={(e) =>
                setForm({
                  ...form,
                  payments: {
                    ...form.payments,
                    vodafoneCash: {
                      ...form.payments.vodafoneCash,
                      number: e.target.value,
                    },
                  },
                })
              }
              className="w-full rounded-lg border border-[#241A12]/15 px-3 py-1.5 text-xs"
            />
          </div>

          <div className="rounded-xl border border-[#241A12]/10 bg-white p-4 space-y-2">
            <label className="flex items-center justify-between text-xs font-bold">
              <span>Other E-Wallets</span>
              <input
                type="checkbox"
                checked={form.payments.ewallets.enabled}
                onChange={(e) =>
                  setForm({
                    ...form,
                    payments: {
                      ...form.payments,
                      ewallets: {
                        ...form.payments.ewallets,
                        enabled: e.target.checked,
                      },
                    },
                  })
                }
              />
            </label>
            <input
              type="text"
              value={form.payments.ewallets.number}
              onChange={(e) =>
                setForm({
                  ...form,
                  payments: {
                    ...form.payments,
                    ewallets: {
                      ...form.payments.ewallets,
                      number: e.target.value,
                    },
                  },
                })
              }
              className="w-full rounded-lg border border-[#241A12]/15 px-3 py-1.5 text-xs"
            />
          </div>

          <div className="rounded-xl border border-[#241A12]/10 bg-white p-4 space-y-2">
            <label className="flex items-center justify-between text-xs font-bold">
              <span>InstaPay Handle</span>
              <input
                type="checkbox"
                checked={form.payments.instapay.enabled}
                onChange={(e) =>
                  setForm({
                    ...form,
                    payments: {
                      ...form.payments,
                      instapay: {
                        ...form.payments.instapay,
                        enabled: e.target.checked,
                      },
                    },
                  })
                }
              />
            </label>
            <input
              type="text"
              value={form.payments.instapay.handle}
              onChange={(e) =>
                setForm({
                  ...form,
                  payments: {
                    ...form.payments,
                    instapay: {
                      ...form.payments.instapay,
                      handle: e.target.value,
                    },
                  },
                })
              }
              className="w-full rounded-lg border border-[#241A12]/15 px-3 py-1.5 text-xs"
            />
          </div>

          <div className="rounded-xl border border-[#241A12]/10 bg-white p-4 space-y-2">
            <label className="flex items-center justify-between text-xs font-bold">
              <span>Cash on Delivery (EGP)</span>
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
              />
            </label>
            <p className="text-[11px] text-[#6B5848]">
              {lang === 'ar' ? 'تفعيل الدفع عند الاستلام داخل مصر' : 'Enable COD for EGP orders'}
            </p>
          </div>

          <div className="rounded-xl border border-[#241A12]/10 bg-white p-4 space-y-2">
            <label className="flex items-center justify-between text-xs font-bold">
              <span>Local Bank Transfer (EGP)</span>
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
              />
            </label>
            <input
              type="text"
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
              className="w-full rounded-lg border border-[#241A12]/15 px-3 py-1.5 text-xs"
            />
            <input
              type="text"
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
              className="w-full rounded-lg border border-[#241A12]/15 px-3 py-1.5 text-xs"
            />
          </div>

          <div className="rounded-xl border border-[#241A12]/10 bg-white p-4 space-y-2">
            <label className="text-xs font-bold block">USD International IBAN &amp; SWIFT</label>
            <input
              type="text"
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
              className="w-full rounded-lg border border-[#241A12]/15 px-3 py-1.5 text-xs"
            />
            <input
              type="text"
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
              className="w-full rounded-lg border border-[#241A12]/15 px-3 py-1.5 text-xs"
            />
          </div>
        </div>
      </section>

      {/* Telegram Instant Alerts */}
      <section className="rounded-2xl border border-[#C98A1A]/35 bg-[#F4ECDD]/65 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg font-bold text-[#241A12]">
            {lang === 'ar' ? 'إشعارات تليجرام الفورية للمالك' : 'Telegram Bot Instant Alerts'}
          </h3>
          <label className="inline-flex items-center gap-2 text-xs font-semibold">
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
            />
            <span>{lang === 'ar' ? 'مُفعّل' : 'Enabled'}</span>
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold mb-1">Bot Token</label>
            <input
              type="text"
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
              className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Chat ID</label>
            <input
              type="text"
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
              className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3 py-2 text-xs"
            />
          </div>
        </div>

        <button
          type="button"
          disabled={testingTg}
          onClick={handleTestTelegram}
          className="inline-flex items-center gap-2 rounded-xl border border-[#241A12]/20 bg-white px-4 py-2 text-xs font-semibold text-[#241A12] hover:border-[#C98A1A] cursor-pointer"
        >
          <Send className="h-3.5 w-3.5 text-[#C98A1A]" />
          <span>{testingTg ? '...' : lang === 'ar' ? 'إرسال تنبيه تجريبي' : 'Send Test Alert'}</span>
        </button>
      </section>

      {/* WhatsApp Templates */}
      <section className="rounded-2xl border border-[#241A12]/12 bg-[#FCF9F2] p-6 space-y-4">
        <h3 className="font-display text-lg font-bold text-[#241A12]">
          {lang === 'ar' ? 'قوالب رسائل واتساب للعملاء' : 'WhatsApp Dispatch Templates'}
        </h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold mb-1">Order Ready (AR)</label>
            <textarea
              rows={3}
              value={form.whatsappTemplates?.orderReadyAr || ''}
              onChange={(e) =>
                setForm({
                  ...form,
                  whatsappTemplates: {
                    ...(form.whatsappTemplates || {
                      orderConfirmedAr: '',
                      orderConfirmedEn: '',
                      orderReadyAr: '',
                      orderReadyEn: '',
                      orderDeliveredAr: '',
                      orderDeliveredEn: '',
                    }),
                    orderReadyAr: e.target.value,
                  },
                })
              }
              className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Order Ready (EN)</label>
            <textarea
              rows={3}
              value={form.whatsappTemplates?.orderReadyEn || ''}
              onChange={(e) =>
                setForm({
                  ...form,
                  whatsappTemplates: {
                    ...(form.whatsappTemplates || {
                      orderConfirmedAr: '',
                      orderConfirmedEn: '',
                      orderReadyAr: '',
                      orderReadyEn: '',
                      orderDeliveredAr: '',
                      orderDeliveredEn: '',
                    }),
                    orderReadyEn: e.target.value,
                  },
                })
              }
              className="w-full rounded-xl border border-[#241A12]/15 bg-white px-3 py-2 text-xs"
            />
          </div>
        </div>
      </section>

      <button
        type="submit"
        disabled={saving}
        className="rounded-xl bg-[#241A12] px-8 py-3.5 text-sm font-semibold text-[#FCF9F2] hover:bg-[#9E650D] cursor-pointer"
      >
        {saving ? '...' : lang === 'ar' ? 'حفظ جميع الإعدادات' : 'Save All Settings'}
      </button>
    </form>
  );
};
