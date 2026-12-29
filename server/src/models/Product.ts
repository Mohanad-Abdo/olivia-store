import mongoose, { Document, Schema } from 'mongoose';

export interface IProductVariant {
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

export interface ICustomFieldOption {
  valueAr: string;
  valueEn: string;
}

export interface IProductCustomField {
  id: string;
  labelAr: string;
  labelEn: string;
  type: 'text' | 'textarea' | 'select' | 'checkbox' | 'file';
  required: boolean;
  options?: ICustomFieldOption[];
}

export type ProductBadge =
  | 'best_seller'
  | 'raw_unfiltered'
  | 'new_harvest'
  | 'rare_reserve'
  | 'cold_pressed'
  | 'artisanal_roasted';

export interface IProduct extends Document {
  slug: string;
  nameAr: string;
  nameEn: string;
  shortDescAr: string;
  shortDescEn: string;
  fullDescAr: string;
  fullDescEn: string;
  categoryId: mongoose.Types.ObjectId;
  categorySlug: string;
  extraCategorySlugs: string[];
  images: string[];
  variants: IProductVariant[];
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
  badges: ProductBadge[];
  pairingSlugs: string[];
  customFields: IProductCustomField[];
  isFeatured: boolean;
  isActive: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const variantSchema = new Schema<IProductVariant>(
  {
    id: { type: String, required: true },
    labelAr: { type: String, required: true },
    labelEn: { type: String, required: true },
    optionGroupAr: { type: String },
    optionGroupEn: { type: String },
    weightGrams: { type: Number },
    priceEgp: { type: Number, required: true, min: 0 },
    priceUsd: { type: Number, required: true, min: 0 },
    compareAtEgp: { type: Number, min: 0 },
    compareAtUsd: { type: Number, min: 0 },
    stock: { type: Number, required: true, default: 25, min: 0 },
    sku: { type: String },
  },
  { _id: false }
);

const customFieldSchema = new Schema<IProductCustomField>(
  {
    id: { type: String, required: true },
    labelAr: { type: String, required: true },
    labelEn: { type: String, required: true },
    type: { type: String, enum: ['text', 'textarea', 'select', 'checkbox', 'file'], required: true },
    required: { type: Boolean, default: false },
    options: [
      {
        valueAr: { type: String, required: true },
        valueEn: { type: String, required: true },
        _id: false,
      },
    ],
  },
  { _id: false }
);

const productSchema = new Schema<IProduct>(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    nameAr: { type: String, required: true, trim: true },
    nameEn: { type: String, required: true, trim: true },
    shortDescAr: { type: String, default: '' },
    shortDescEn: { type: String, default: '' },
    fullDescAr: { type: String, default: '' },
    fullDescEn: { type: String, default: '' },
    categoryId: { type: Schema.Types.ObjectId, ref: 'Category', required: true, index: true },
    categorySlug: { type: String, required: true, index: true },
    extraCategorySlugs: [{ type: String }],
    images: [{ type: String }],
    variants: { type: [variantSchema], required: true, validate: (v: IProductVariant[]) => v.length > 0 },
    minOrderGrams: { type: Number },
    perGramNoteAr: { type: String },
    perGramNoteEn: { type: String },
    tastingNotesAr: { type: String, default: '' },
    tastingNotesEn: { type: String, default: '' },
    floralSourceAr: { type: String, default: '' },
    floralSourceEn: { type: String, default: '' },
    originAr: { type: String, default: '' },
    originEn: { type: String, default: '' },
    purityBadgeAr: { type: String, default: 'نقاء مختبري 100%' },
    purityBadgeEn: { type: String, default: '100% Lab-Tested Pure' },
    ingredientsAr: { type: String, default: '' },
    ingredientsEn: { type: String, default: '' },
    usageTipsAr: { type: String, default: '' },
    usageTipsEn: { type: String, default: '' },
    batchCertificate: { type: String, default: '' },
    viscosityLevel: { type: Number, min: 1, max: 5, default: 4 },
    badges: [{ type: String }],
    pairingSlugs: [{ type: String }],
    customFields: { type: [customFieldSchema], default: [] },
    isFeatured: { type: Boolean, default: false, index: true },
    isActive: { type: Boolean, default: true, index: true },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const Product = mongoose.model<IProduct>('Product', productSchema);
