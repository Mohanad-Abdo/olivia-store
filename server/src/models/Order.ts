import mongoose, { Document, Schema } from 'mongoose';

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

export interface IOrderCustomFieldValue {
  fieldId: string;
  labelAr: string;
  labelEn: string;
  value: string;
  fileUrl?: string;
}

export interface IOrderItem {
  productId: mongoose.Types.ObjectId;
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
  customFieldValues: IOrderCustomFieldValue[];
}

export interface IOrder extends Document {
  orderNumber: string;
  userId: mongoose.Types.ObjectId;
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
  currency: 'EGP' | 'USD';
  items: IOrderItem[];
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
    timestamp: Date;
    note?: string;
  }[];
  createdAt: Date;
  updatedAt: Date;
}

const orderItemSchema = new Schema<IOrderItem>(
  {
    productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    slug: { type: String, required: true },
    nameAr: { type: String, required: true },
    nameEn: { type: String, required: true },
    image: { type: String, default: '' },
    variantId: { type: String, required: true },
    variantLabelAr: { type: String, required: true },
    variantLabelEn: { type: String, required: true },
    quantity: { type: Number, required: true, min: 1 },
    unitPrice: { type: Number, required: true, min: 0 },
    lineTotal: { type: Number, required: true, min: 0 },
    customFieldValues: [
      {
        fieldId: String,
        labelAr: String,
        labelEn: String,
        value: String,
        fileUrl: String,
        _id: false,
      },
    ],
  },
  { _id: false }
);

const orderSchema = new Schema<IOrder>(
  {
    orderNumber: { type: String, required: true, unique: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    customerName: { type: String, required: true, trim: true },
    customerEmail: { type: String, required: true, trim: true },
    customerPhone: { type: String, required: true, trim: true },
    shippingAddress: {
      governorate: { type: String, required: true },
      city: { type: String, default: '' },
      street: { type: String, required: true },
      apartment: { type: String, default: '' },
      country: { type: String, default: 'Egypt' },
      notes: { type: String, default: '' },
    },
    currency: { type: String, enum: ['EGP', 'USD'], required: true },
    items: { type: [orderItemSchema], required: true },
    addons: {
      expressDelivery: { type: Boolean, default: false },
      expressFee: { type: Number, default: 0 },
      luxuryGiftBox: { type: Boolean, default: false },
      luxuryGiftBoxFee: { type: Number, default: 0 },
      oliveWoodDipper: { type: Boolean, default: false },
      oliveWoodDipperFee: { type: Number, default: 0 },
    },
    isExpress: { type: Boolean, default: false, index: true },
    subtotal: { type: Number, required: true, min: 0 },
    discountTotal: { type: Number, default: 0, min: 0 },
    discountCode: { type: String },
    discountDescription: { type: String },
    shippingFee: { type: Number, required: true, min: 0 },
    addonsTotal: { type: Number, default: 0, min: 0 },
    total: { type: Number, required: true, min: 0 },
    paymentMethod: {
      type: String,
      enum: ['vodafone_cash', 'ewallet', 'instapay', 'bank_transfer', 'cod', 'intl_bank_transfer'],
      required: true,
    },
    paymentProofUrl: { type: String, default: '' },
    paymentReference: { type: String, default: '' },
    status: {
      type: String,
      enum: ['received', 'approved', 'preparing', 'ready', 'delivered', 'cancelled'],
      default: 'received',
      index: true,
    },
    estimatedDelivery: { type: String, default: '' },
    batchNote: { type: String, default: '' },
    statusHistory: [
      {
        status: { type: String, required: true },
        timestamp: { type: Date, default: Date.now },
        note: { type: String },
        _id: false,
      },
    ],
  },
  { timestamps: true }
);

export const Order = mongoose.model<IOrder>('Order', orderSchema);
