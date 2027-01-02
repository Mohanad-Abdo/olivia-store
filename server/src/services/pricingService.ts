import { Discount, IDiscount } from '../models/Discount.js';
import { IProduct } from '../models/Product.js';
import { ISettings, Settings } from '../models/Settings.js';

export const DEFAULT_SHIPPING_ZONES = [
  {
    id: 'cairo-giza',
    nameAr: 'القاهرة والجيزة',
    nameEn: 'Cairo & Giza',
    feeEgp: 75,
    governorates: ['القاهرة', 'الجيزة', 'Cairo', 'Giza'],
  },
  {
    id: 'lower-egypt',
    nameAr: 'وجه بحري والقناة والإسكندرية',
    nameEn: 'Delta, Canal & Alexandria',
    feeEgp: 75,
    governorates: [
      'الدقهلية',
      'الإسكندرية',
      'القليوبية',
      'الشرقية',
      'الغربية',
      'المنوفية',
      'البحيرة',
      'كفر الشيخ',
      'دمياط',
      'بورسعيد',
      'الإسماعيلية',
      'السويس',
      'Dakahlia',
      'Alexandria',
      'Qalyubia',
      'Sharqia',
      'Gharbia',
      'Monufia',
      'Beheira',
      'Kafr El Sheikh',
      'Damietta',
      'Port Said',
      'Ismailia',
      'Suez',
    ],
  },
  {
    id: 'upper-egypt',
    nameAr: 'وجه قبلي (الصعيد)',
    nameEn: 'Upper Egypt',
    feeEgp: 85,
    governorates: [
      'الفيوم',
      'بني سويف',
      'المنيا',
      'أسيوط',
      'سوهاج',
      'قنا',
      'الأقصر',
      'أسوان',
      'البحر الأحمر',
      'الوادي الجديد',
      'Faiyum',
      'Beni Suef',
      'Minya',
      'Asyut',
      'Sohag',
      'Qena',
      'Luxor',
      'Aswan',
      'Red Sea',
      'New Valley',
    ],
  },
  {
    id: 'sinai-border',
    nameAr: 'سيناء ومطروح',
    nameEn: 'Sinai & Matrouh',
    feeEgp: 105,
    governorates: [
      'شمال سيناء',
      'جنوب سيناء',
      'مطروح',
      'North Sinai',
      'South Sinai',
      'Matrouh',
    ],
  },
];

export async function getOrCreateSettings(): Promise<ISettings> {
  let settings = await Settings.findOne({ key: 'olivia_global' });
  if (!settings) {
    settings = await Settings.create({
      key: 'olivia_global',
      shippingZones: DEFAULT_SHIPPING_ZONES,
    });
  } else if (!settings.shippingZones || settings.shippingZones.length === 0) {
    settings.shippingZones = DEFAULT_SHIPPING_ZONES;
    await settings.save();
  }
  return settings;
}

export function computeShippingFee(params: {
  governorate: string;
  currency: 'EGP' | 'USD';
  settings: ISettings;
}): number {
  const { governorate, currency, settings } = params;
  if (currency === 'USD') {
    return settings.intlShippingUsd ?? 28;
  }

  const normalized = governorate.trim().toLowerCase();
  const zone = settings.shippingZones.find((z) =>
    z.governorates.some((gov) => gov.toLowerCase() === normalized)
  );
  return zone ? zone.feeEgp : 75;
}

export interface PricedCartItem {
  product: IProduct;
  lineTotal: number;
}

export function isDiscountCurrentlyValid(discount: IDiscount, now: Date): boolean {
  if (!discount.isActive) return false;
  if (discount.startsAt && discount.startsAt > now) return false;
  if (discount.endsAt && discount.endsAt < now) return false;
  if (discount.usageLimit && discount.usedCount >= discount.usageLimit) return false;
  return true;
}

export function computeEligibleSubtotal(discount: IDiscount, items: PricedCartItem[]): number {
  if (discount.scope === 'storewide') {
    return items.reduce((sum, item) => sum + item.lineTotal, 0);
  }
  if (discount.scope === 'category') {
    const allowedIds = new Set(discount.targetCategoryIds.map((id) => id.toString()));
    return items
      .filter((item) => allowedIds.has(item.product.categoryId.toString()))
      .reduce((sum, item) => sum + item.lineTotal, 0);
  }
  if (discount.scope === 'product') {
    const allowedProdIds = new Set(discount.targetProductIds.map((id) => id.toString()));
    return items
      .filter((item) => allowedProdIds.has(item.product._id.toString()))
      .reduce((sum, item) => sum + item.lineTotal, 0);
  }
  return 0;
}

export function computeDiscountAmount(
  discount: IDiscount,
  eligibleSubtotal: number,
  currency: 'EGP' | 'USD'
): number {
  if (eligibleSubtotal <= 0) return 0;
  if (discount.type === 'percentage') {
    const pct = Math.min(100, Math.max(0, discount.percentageValue || 0));
    return Math.round(((eligibleSubtotal * pct) / 100) * 100) / 100;
  }
  const fixedVal = currency === 'EGP' ? discount.valueEgp || 0 : discount.valueUsd || 0;
  return Math.min(eligibleSubtotal, Math.max(0, fixedVal));
}

export async function evaluateCartDiscount(params: {
  items: PricedCartItem[];
  subtotal: number;
  currency: 'EGP' | 'USD';
  couponCode?: string;
}): Promise<{
  discountTotal: number;
  appliedDiscount: IDiscount | null;
  error?: string;
}> {
  const { items, subtotal, currency, couponCode } = params;
  const now = new Date();
  const normalizedCode = couponCode?.trim().toUpperCase();

  if (normalizedCode) {
    const coupon = await Discount.findOne({ code: normalizedCode });
    if (!coupon || !isDiscountCurrentlyValid(coupon, now)) {
      return { discountTotal: 0, appliedDiscount: null, error: 'INVALID_COUPON' };
    }

    const minReq = currency === 'EGP' ? coupon.minSubtotalEgp : coupon.minSubtotalUsd;
    if (subtotal < minReq) {
      return { discountTotal: 0, appliedDiscount: null, error: 'MIN_SUBTOTAL_NOT_MET' };
    }

    const eligible = computeEligibleSubtotal(coupon, items);
    const amount = computeDiscountAmount(coupon, eligible, currency);
    if (amount <= 0) {
      return { discountTotal: 0, appliedDiscount: null, error: 'COUPON_NOT_APPLICABLE' };
    }

    return { discountTotal: amount, appliedDiscount: coupon };
  }

  // Evaluate automatic (codeless) active discounts and pick the best one for the customer
  const autoDiscounts = await Discount.find({
    isActive: true,
    $or: [{ code: { $exists: false } }, { code: '' }, { code: null }],
  });

  let bestAmount = 0;
  let bestDiscount: IDiscount | null = null;

  for (const discount of autoDiscounts) {
    if (!isDiscountCurrentlyValid(discount, now)) continue;
    const minReq = currency === 'EGP' ? discount.minSubtotalEgp : discount.minSubtotalUsd;
    if (subtotal < minReq) continue;
    const eligible = computeEligibleSubtotal(discount, items);
    const amount = computeDiscountAmount(discount, eligible, currency);
    if (amount > bestAmount) {
      bestAmount = amount;
      bestDiscount = discount;
    }
  }

  return { discountTotal: bestAmount, appliedDiscount: bestDiscount };
}
