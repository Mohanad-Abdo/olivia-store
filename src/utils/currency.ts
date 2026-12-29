import { Currency, Language } from '../types';

export function formatMoney(amount: number, currency: Currency, lang: Language): string {
  const formatted = new Intl.NumberFormat(lang === 'ar' ? 'ar-EG' : 'en-US', {
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);

  if (currency === 'USD') {
    return `$${formatted}`;
  }
  return lang === 'ar' ? `${formatted} ج.م` : `${formatted} EGP`;
}
