export type Language = 'ar' | 'en';
export type Currency = 'EGP' | 'USD';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'customer' | 'admin';
  defaultGovernorate?: string;
  defaultCity?: string;
  defaultStreet?: string;
  createdAt?: string;
}

export interface Category {
  _id: string;
  slug: string;
  nameAr: string;
  nameEn: string;
  descriptionAr: string;
  descriptionEn: string;
  icon: string;
  image?: string;
  sortOrder: number;
  isActive: boolean;
}

export interface ProductVariant {
  id: string;
  labelAr: string;
  labelEn: string;
  optionGroupAr?: string;
  optionGroupEn?: string;
  weightGrams?: number;
  priceEgp: number;
  priceUsd: number;
  compareAtEgp?: number;
  compareAtUsd?: number;
  stock: number;
  sku?: string;
}

export interface CustomFieldOption {
  valueAr: string;
  valueEn: string;
}

export interface ProductCustomField {
  id: string;
  labelAr: string;
  labelEn: string;
  type: 'text' | 'textarea' | 'select' | 'checkbox' | 'file';
  required: boolean;
  options?: CustomFieldOption[];
}

export interface Product {
  _id: string;
  slug: string;
  nameAr: string;
  nameEn: string;
  shortDescAr: string;
  shortDescEn: string;
  fullDescAr: string;
  fullDescEn: string;
  categoryId: string;
  categorySlug: string;
  extraCategorySlugs?: string[];
  images: string[];
  variants: ProductVariant[];
  minOrderGrams?: number;
  perGramNoteAr?: string;
  perGramNoteEn?: string;
  tastingNotesAr: string;
  tastingNotesEn: string;
  floralSourceAr: string;
  floralSourceEn: string;
  originAr: string;
  originEn: string;
  purityBadgeAr: string;
  purityBadgeEn: string;
  ingredientsAr: string;
  ingredientsEn: string;
  usageTipsAr: string;
  usageTipsEn: string;
  batchCertificate?: string;
  viscosityLevel: number;
  badges: string[];
  pairingSlugs: string[];
  customFields: ProductCustomField[];
  isFeatured: boolean;
  isActive: boolean;
  sortOrder: number;
}

export interface Discount {
  _id: string;
  nameAr: string;
  nameEn: string;
  code?: string;
  type: 'percentage' | 'fixed';
  percentageValue?: number;
  valueEgp?: number;
  valueUsd?: number;
  scope: 'storewide' | 'category' | 'product';
  targetCategoryIds: string[];
  targetProductIds: string[];
  minSubtotalEgp: number;
  minSubtotalUsd: number;
  usageLimit?: number;
  usedCount: number;
  startsAt?: string | null;
  endsAt?: string | null;
  isActive: boolean;
  bannerTextAr: string;
  bannerTextEn: string;
}

export interface PromoTickerItem {
  id: string;
  nameAr: string;
  nameEn: string;
  code: string | null;
  type: 'percentage' | 'fixed';
  percentageValue?: number;
  valueEgp?: number;
  valueUsd?: number;
  bannerTextAr: string;
  bannerTextEn: string;
}

export interface CartCustomFieldValue {
  fieldId: string;
  labelAr: string;
  labelEn: string;
  value: string;
  fileUrl?: string;
}

export interface CartItem {
  key: string;
  productId: string;
  slug: string;
  nameAr: string;
  nameEn: string;
  image: string;
  variantId: string;
  variantLabelAr: string;
  variantLabelEn: string;
  priceEgp: number;
  priceUsd: number;
  stock: number;
  quantity: number;
  customFieldValues: CartCustomFieldValue[];
}

export interface AddonsSelection {
  expressDelivery: boolean;
  luxuryGiftBox: boolean;
  oliveWoodDipper: boolean;
}

export type OrderStatus =
  | 'received'
  | 'approved'
  | 'preparing'
  | 'ready'
  | 'delivered'
  | 'cancelled';

export type PaymentMethod =
  | 'vodafone_cash'
  | 'ewallet'
  | 'instapay'
  | 'bank_transfer'
  | 'cod'
  | 'intl_bank_transfer';

export interface Order {
  _id: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: {
    governorate: string;
    city: string;
    street: string;
    apartment?: string;
    country: string;
    notes?: string;
  };
  currency: Currency;
  items: {
    productId: string;
    slug: string;
    nameAr: string;
    nameEn: string;
    image: string;
    variantId: string;
    variantLabelAr: string;
    variantLabelEn: string;
    quantity: number;
    unitPrice: number;
    lineTotal: number;
    customFieldValues: CartCustomFieldValue[];
  }[];
  addons: {
    expressDelivery: boolean;
    expressFee: number;
    luxuryGiftBox: boolean;
    luxuryGiftBoxFee: number;
    oliveWoodDipper: boolean;
    oliveWoodDipperFee: number;
  };
  isExpress: boolean;
  subtotal: number;
  discountTotal: number;
  discountCode?: string;
  discountDescription?: string;
  shippingFee: number;
  addonsTotal: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentProofUrl?: string;
  paymentReference?: string;
  status: OrderStatus;
  estimatedDelivery?: string;
  batchNote?: string;
  statusHistory: {
    status: OrderStatus;
    timestamp: string;
    note?: string;
  }[];
  createdAt: string;
}

export interface ShippingZone {
  id: string;
  nameAr: string;
  nameEn: string;
  feeEgp: number;
  governorates: string[];
}

export interface StoreSettings {
  brandNameAr: string;
  brandNameEn: string;
  taglineAr: string;
  taglineEn: string;
  supportEmail: string;
  whatsappNumber: string;
  facebookUrl: string;
  instagramUrl: string;
  tiktokUrl: string;
  egpPerUsd: number;
  addonsPricing: {
    expressEgp: number;
    expressUsd: number;
    giftBoxEgp: number;
    giftBoxUsd: number;
    dipperEgp: number;
    dipperUsd: number;
  };
  shippingZones: ShippingZone[];
  intlShippingUsd: number;
  payments: {
    vodafoneCash: {
      enabled: boolean;
      number: string;
      accountName: string;
      instructionsAr: string;
      instructionsEn: string;
    };
    ewallets: {
      enabled: boolean;
      number: string;
      accountName?: string;
      providerNoteAr: string;
      providerNoteEn: string;
      instructionsAr: string;
      instructionsEn: string;
    };
    instapay: {
      enabled: boolean;
      handle: string;
      link: string;
      accountName: string;
      instructionsAr: string;
      instructionsEn: string;
    };
    localBank: {
      enabled: boolean;
      bankNameAr: string;
      bankNameEn: string;
      accountName: string;
      accountNumber: string;
      iban: string;
      instructionsAr: string;
      instructionsEn: string;
    };
    cod: {
      enabled: boolean;
      instructionsAr: string;
      instructionsEn: string;
    };
    intlBank: {
      enabled: boolean;
      bankName: string;
      accountName: string;
      iban: string;
      swift: string;
      bankCountry?: string;
      accountCurrency?: string;
      instructionsAr: string;
      instructionsEn: string;
    };
  };
  whatsappTemplates?: {
    orderConfirmedAr: string;
    orderConfirmedEn: string;
    orderReadyAr: string;
    orderReadyEn: string;
    orderDeliveredAr: string;
    orderDeliveredEn: string;
    orderRejectedAr?: string;
    orderRejectedEn?: string;
  };
  telegram?: {
    enabled: boolean;
    botToken: string;
    chatId: string;
  };
}
