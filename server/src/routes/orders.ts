import { Router } from 'express';
import crypto from 'crypto';
import { z } from 'zod';
import { Discount } from '../models/Discount.js';
import { Order } from '../models/Order.js';
import { Product } from '../models/Product.js';
import { AuthenticatedRequest, requireAuth } from '../middleware/auth.js';
import {
  computeShippingFee,
  evaluateCartDiscount,
  getOrCreateSettings,
} from '../services/pricingService.js';
import { sendTelegramOrderAlert } from '../services/telegramService.js';

const router = Router();

const createOrderSchema = z.object({
  currency: z.enum(['EGP', 'USD']),
  customerName: z.string().trim().min(2).max(120),
  customerPhone: z.string().trim().min(6).max(30),
  shippingAddress: z.object({
    governorate: z.string().trim().min(1).max(100),
    city: z.string().trim().max(100).optional().default(''),
    street: z.string().trim().min(2).max(250),
    apartment: z.string().trim().max(80).optional().default(''),
    country: z.string().trim().max(80).optional().default('Egypt'),
    notes: z.string().trim().max(400).optional().default(''),
  }),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        variantId: z.string().min(1),
        quantity: z.number().int().min(1).max(100),
        customFieldValues: z
          .array(
            z.object({
              fieldId: z.string(),
              labelAr: z.string(),
              labelEn: z.string(),
              value: z.string(),
              fileUrl: z.string().nullable().optional(),
            })
          )
          .optional()
          .default([]),
      })
    )
    .min(1),
  addons: z
    .object({
      expressDelivery: z.boolean().default(false),
      luxuryGiftBox: z.boolean().default(false),
      oliveWoodDipper: z.boolean().default(false),
    })
    .default({
      expressDelivery: false,
      luxuryGiftBox: false,
      oliveWoodDipper: false,
    }),
  couponCode: z.string().trim().optional(),
  paymentMethod: z.enum([
    'vodafone_cash',
    'ewallet',
    'instapay',
    'bank_transfer',
    'cod',
    'intl_bank_transfer',
  ]),
  paymentProofUrl: z.string().optional().default(''),
  paymentReference: z.string().trim().max(120).optional().default(''),
});

router.post('/', requireAuth, async (req: AuthenticatedRequest, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

  const parsed = createOrderSchema.safeParse(req.body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    const field = firstIssue?.path.join('.') || 'order';
    const fieldMessages: Record<string, string> = {
      customerName: 'Please enter your full name (at least 2 characters).',
      customerPhone: 'Please enter a valid phone number (at least 6 digits).',
      'shippingAddress.governorate': 'Please select a governorate.',
      'shippingAddress.street': 'Please enter your street address (at least 2 characters).',
    };
    const errorMsg =
      fieldMessages[field] ||
      `Invalid order details (${field}: ${firstIssue?.message || 'invalid value'})`;
    return res.status(400).json({ error: errorMsg, details: parsed.error.flatten() });
  }

  const data = parsed.data;
  const settings = await getOrCreateSettings();

  // Currency-aware payment validation
  if (data.currency === 'USD') {
    if (data.paymentMethod !== 'intl_bank_transfer') {
      return res.status(400).json({
        error: 'USD orders accept International Bank Transfer (IBAN / SWIFT) only.',
      });
    }
    if (!data.paymentProofUrl) {
      return res.status(400).json({
        error: 'Please upload your SWIFT/wire transfer receipt screenshot.',
      });
    }
  } else {
    if (data.paymentMethod === 'intl_bank_transfer') {
      return res.status(400).json({
        error: 'International transfer is only available for USD orders.',
      });
    }
    const enabledMap: Record<string, boolean> = {
      vodafone_cash: settings.payments.vodafoneCash.enabled,
      ewallet: settings.payments.ewallets.enabled,
      instapay: settings.payments.instapay.enabled,
      bank_transfer: settings.payments.localBank.enabled,
      cod: settings.payments.cod.enabled,
    };
    if (!enabledMap[data.paymentMethod]) {
      return res.status(400).json({ error: 'Selected payment method is currently disabled.' });
    }
    if (data.paymentMethod !== 'cod' && !data.paymentProofUrl) {
      return res.status(400).json({
        error: 'Please upload your transfer receipt screenshot to complete checkout.',
      });
    }
  }

  const productIds = data.items.map((item) => item.productId);
  const products = await Product.find({ _id: { $in: productIds }, isActive: true });
  const productMap = new Map(products.map((p) => [p._id.toString(), p]));

  const orderItems = [];
  const pricedForDiscount = [];
  let subtotal = 0;

  for (const reqItem of data.items) {
    const product = productMap.get(reqItem.productId);
    if (!product) {
      return res.status(400).json({ error: 'One or more products are unavailable.' });
    }
    const variant = product.variants.find((v) => v.id === reqItem.variantId);
    if (!variant) {
      return res.status(400).json({ error: `Variant unavailable for ${product.nameEn}` });
    }
    if (variant.stock < reqItem.quantity) {
      return res.status(409).json({
        error: `Insufficient stock for ${product.nameEn} (${variant.labelEn}). Available: ${variant.stock}`,
      });
    }

    const unitPrice = data.currency === 'USD' ? variant.priceUsd : variant.priceEgp;
    const lineTotal = Math.round(unitPrice * reqItem.quantity * 100) / 100;
    subtotal += lineTotal;

    orderItems.push({
      productId: product._id,
      slug: product.slug,
      nameAr: product.nameAr,
      nameEn: product.nameEn,
      image: product.images[0] || '',
      variantId: variant.id,
      variantLabelAr: variant.labelAr,
      variantLabelEn: variant.labelEn,
      quantity: reqItem.quantity,
      unitPrice,
      lineTotal,
      customFieldValues: reqItem.customFieldValues,
    });
    pricedForDiscount.push({ product, lineTotal });
  }

  subtotal = Math.round(subtotal * 100) / 100;

  const discountResult = await evaluateCartDiscount({
    items: pricedForDiscount,
    subtotal,
    currency: data.currency,
    couponCode: data.couponCode,
  });

  if (discountResult.error && data.couponCode) {
    return res.status(400).json({ error: discountResult.error });
  }

  const expressFee = data.addons.expressDelivery
    ? data.currency === 'USD'
      ? settings.addonsPricing.expressUsd
      : settings.addonsPricing.expressEgp
    : 0;
  const giftBoxFee = data.addons.luxuryGiftBox
    ? data.currency === 'USD'
      ? settings.addonsPricing.giftBoxUsd
      : settings.addonsPricing.giftBoxEgp
    : 0;
  const dipperFee = data.addons.oliveWoodDipper
    ? data.currency === 'USD'
      ? settings.addonsPricing.dipperUsd
      : settings.addonsPricing.dipperEgp
    : 0;
  const addonsTotal = Math.round((expressFee + giftBoxFee + dipperFee) * 100) / 100;
  const shippingFee = computeShippingFee({
    governorate: data.shippingAddress.governorate,
    currency: data.currency,
    settings,
  });

  const total = Math.max(
    0,
    Math.round((subtotal - discountResult.discountTotal + addonsTotal + shippingFee) * 100) / 100
  );

  // Decrement stock
  for (const reqItem of data.items) {
    const product = productMap.get(reqItem.productId)!;
    const variant = product.variants.find((v) => v.id === reqItem.variantId)!;
    variant.stock = Math.max(0, variant.stock - reqItem.quantity);
    await product.save();
  }

  if (discountResult.appliedDiscount) {
    await Discount.findByIdAndUpdate(discountResult.appliedDiscount._id, {
      $inc: { usedCount: 1 },
    });
  }

  const orderCount = await Order.countDocuments();
  const randSuffix = crypto.randomBytes(2).toString('hex').toUpperCase();
  const orderNumber = `OLV-${new Date().getFullYear()}-${String(1001 + orderCount)}-${randSuffix}`;

  const order = await Order.create({
    orderNumber,
    userId: req.user._id,
    customerName: data.customerName,
    customerEmail: req.user.email,
    customerPhone: data.customerPhone,
    shippingAddress: data.shippingAddress,
    currency: data.currency,
    items: orderItems,
    addons: {
      expressDelivery: data.addons.expressDelivery,
      expressFee,
      luxuryGiftBox: data.addons.luxuryGiftBox,
      luxuryGiftBoxFee: giftBoxFee,
      oliveWoodDipper: data.addons.oliveWoodDipper,
      oliveWoodDipperFee: dipperFee,
    },
    isExpress: data.addons.expressDelivery,
    subtotal,
    discountTotal: discountResult.discountTotal,
    discountCode: discountResult.appliedDiscount?.code || undefined,
    discountDescription: discountResult.appliedDiscount?.nameEn || undefined,
    shippingFee,
    addonsTotal,
    total,
    paymentMethod: data.paymentMethod,
    paymentProofUrl: data.paymentProofUrl,
    paymentReference: data.paymentReference,
    status: 'received',
    estimatedDelivery: data.addons.expressDelivery ? '6 – 12 Hours (Express)' : '2 – 4 Business Days',
    statusHistory: [{ status: 'received', timestamp: new Date(), note: 'Order placed' }],
  });

  // Save default shipping details to customer profile for faster future checkouts
  req.user.phone = data.customerPhone;
  req.user.defaultGovernorate = data.shippingAddress.governorate;
  req.user.defaultCity = data.shippingAddress.city;
  req.user.defaultStreet = data.shippingAddress.street;
  await req.user.save();

  // Fire Telegram notification asynchronously
  sendTelegramOrderAlert(order, settings).catch(() => {});

  return res.status(201).json({ order });
  } catch (err) {
    next(err);
  }
});

// Strict Ownership Isolation: returns ONLY orders owned by the logged-in user
router.get('/my', requireAuth, async (req: AuthenticatedRequest, res) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  const orders = await Order.find({ userId: req.user._id }).sort({ createdAt: -1 });
  return res.json({ orders });
});

router.get('/my/:orderNumber', requireAuth, async (req: AuthenticatedRequest, res) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  const order = await Order.findOne({
    orderNumber: req.params.orderNumber,
    userId: req.user._id,
  });
  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }
  return res.json({ order });
});

export default router;
