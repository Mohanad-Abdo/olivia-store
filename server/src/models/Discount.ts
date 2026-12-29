import mongoose, { Document, Schema } from 'mongoose';

export interface IDiscount extends Document {
  nameAr: string;
  nameEn: string;
  code?: string;
  type: 'percentage' | 'fixed';
  percentageValue?: number;
  valueEgp?: number;
  valueUsd?: number;
  scope: 'storewide' | 'category' | 'product';
  targetCategoryIds: mongoose.Types.ObjectId[];
  targetProductIds: mongoose.Types.ObjectId[];
  minSubtotalEgp: number;
  minSubtotalUsd: number;
  usageLimit?: number;
  usedCount: number;
  startsAt?: Date;
  endsAt?: Date;
  isActive: boolean;
  bannerTextAr: string;
  bannerTextEn: string;
  createdAt: Date;
  updatedAt: Date;
}

const discountSchema = new Schema<IDiscount>(
  {
    nameAr: { type: String, required: true, trim: true },
    nameEn: { type: String, required: true, trim: true },
    code: { type: String, trim: true, uppercase: true, sparse: true, unique: true },
    type: { type: String, enum: ['percentage', 'fixed'], required: true },
    percentageValue: { type: Number, min: 0, max: 100 },
    valueEgp: { type: Number, min: 0 },
    valueUsd: { type: Number, min: 0 },
    scope: { type: String, enum: ['storewide', 'category', 'product'], default: 'storewide' },
    targetCategoryIds: [{ type: Schema.Types.ObjectId, ref: 'Category' }],
    targetProductIds: [{ type: Schema.Types.ObjectId, ref: 'Product' }],
    minSubtotalEgp: { type: Number, default: 0, min: 0 },
    minSubtotalUsd: { type: Number, default: 0, min: 0 },
    usageLimit: { type: Number, min: 1 },
    usedCount: { type: Number, default: 0, min: 0 },
    startsAt: { type: Date },
    endsAt: { type: Date },
    isActive: { type: Boolean, default: true, index: true },
    bannerTextAr: { type: String, default: '' },
    bannerTextEn: { type: String, default: '' },
  },
  { timestamps: true }
);

export const Discount = mongoose.model<IDiscount>('Discount', discountSchema);
