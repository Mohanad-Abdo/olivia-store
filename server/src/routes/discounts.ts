import { Router } from 'express';
import { z } from 'zod';
import { Discount } from '../models/Discount.js';
import { Product } from '../models/Product.js';
import { requireAdmin } from '../middleware/auth.js';
import { evaluateCartDiscount } from '../services/pricingService.js';

const router = Router();

const discountSchema = z.object({
  nameAr: z.string().trim().min(2).max(150),
  nameEn: z.string().trim().min(2).max(150),
  code: z.string().trim().toUpperCase().optional(),
  type: z.enum(['percentage', 'fixed']),
  percentageValue: z.number().min(0).max(100).optional(),
  valueEgp: z.number().min(0).optional(),
  valueUsd: z.number().min(0).optional(),
  scope: z.enum(['storewide', 'category', 'product']).default('storewide'),
  targetCategoryIds: z.array(z.string()).optional().default([]),
  targetProductIds: z.array(z.string()).optional().default([]),
  minSubtotalEgp: z.number().min(0).optional().default(0),
  minSubtotalUsd: z.number().min(0).optional().default(0),
  usageLimit: z.number().int().min(1).optional(),
  startsAt: z.string().datetime().optional().nullable(),
  endsAt: z.string().datetime().optional().nullable(),
  isActive: z.boolean().optional().default(true),
  bannerTextAr: z.string().optional().default(''),
  bannerTextEn: z.string().optional().default(''),
});

router.get('/active-ticker', async (_req, res) => {
  const now = new Date();
  const discounts = await Discount.find({
    isActive: true,
    $and: [
      { $or: [{ startsAt: { $exists: false } }, { startsAt: null }, { startsAt: { $lte: now } }] },
      { $or: [{ endsAt: { $exists: false } }, { endsAt: null }, { endsAt: { $gte: now } }] },
    ],
  }).sort({ createdAt: -1 });

  const active = discounts.filter((d) => !d.usageLimit || d.usedCount < d.usageLimit);

  const items = active.map((d) => ({
    id: d._id.toString(),
    nameAr: d.nameAr,
    nameEn: d.nameEn,
    code: d.code || null,
    type: d.type,
    percentageValue: d.percentageValue,
    valueEgp: d.valueEgp,
    valueUsd: d.valueUsd,
    bannerTextAr: d.bannerTextAr,
    bannerTextEn: d.bannerTextEn,
  }));

  return res.json({ promos: items });
});

router.post('/validate', async (req, res) => {
  const schema = z.object({
    currency: z.enum(['EGP', 'USD']),
    couponCode: z.string().optional(),
    items: z.array(
      z.object({
        productId: z.string(),
        variantId: z.string(),
        quantity: z.number().int().min(1),
      })
    ),
  });

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid discount check request' });
  }

  const productIds = parsed.data.items.map((i) => i.productId);
  const products = await Product.find({ _id: { $in: productIds }, isActive: true });
  const productMap = new Map(products.map((p) => [p._id.toString(), p]));

  const pricedItems = [];
  let subtotal = 0;

  for (const item of parsed.data.items) {
    const product = productMap.get(item.productId);
    const variant = product?.variants.find((v) => v.id === item.variantId);
    if (!product || !variant) continue;
    const unitPrice = parsed.data.currency === 'USD' ? variant.priceUsd : variant.priceEgp;
    const lineTotal = Math.round(unitPrice * item.quantity * 100) / 100;
    subtotal += lineTotal;
    pricedItems.push({ product, lineTotal });
  }

  const evaluation = await evaluateCartDiscount({
    items: pricedItems,
    subtotal,
    currency: parsed.data.currency,
    couponCode: parsed.data.couponCode,
  });

  if (evaluation.error) {
    return res.status(400).json({ error: evaluation.error, discountTotal: 0 });
  }

  return res.json({
    discountTotal: evaluation.discountTotal,
    appliedDiscount: evaluation.appliedDiscount
      ? {
          id: evaluation.appliedDiscount._id.toString(),
          nameAr: evaluation.appliedDiscount.nameAr,
          nameEn: evaluation.appliedDiscount.nameEn,
          code: evaluation.appliedDiscount.code || null,
        }
      : null,
  });
});

router.get('/', requireAdmin, async (_req, res) => {
  const discounts = await Discount.find().sort({ createdAt: -1 });
  return res.json({ discounts });
});

router.post('/', requireAdmin, async (req, res) => {
  const parsed = discountSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid discount payload', details: parsed.error.flatten() });
  }

  const payload: Record<string, unknown> = {
    ...parsed.data,
    code: parsed.data.code ? parsed.data.code.trim().toUpperCase() : undefined,
    startsAt: parsed.data.startsAt ? new Date(parsed.data.startsAt) : undefined,
    endsAt: parsed.data.endsAt ? new Date(parsed.data.endsAt) : undefined,
  };
  if (!payload.code) delete payload.code;

  const discount = await Discount.create(payload);
  return res.status(201).json({ discount });
});

router.put('/:id', requireAdmin, async (req, res) => {
  const parsed = discountSchema.partial().safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid discount update' });
  }

  const update: Record<string, unknown> = { ...parsed.data };
  if ('code' in update) {
    if (typeof update.code === 'string' && update.code.trim()) {
      update.code = update.code.trim().toUpperCase();
    } else {
      update.code = undefined;
    }
  }
  if ('startsAt' in update) {
    update.startsAt = update.startsAt ? new Date(String(update.startsAt)) : undefined;
  }
  if ('endsAt' in update) {
    update.endsAt = update.endsAt ? new Date(String(update.endsAt)) : undefined;
  }

  const discount = await Discount.findByIdAndUpdate(req.params.id, update, { new: true });
  if (!discount) {
    return res.status(404).json({ error: 'Discount not found' });
  }
  return res.json({ discount });
});

router.delete('/:id', requireAdmin, async (req, res) => {
  const deleted = await Discount.findByIdAndDelete(req.params.id);
  if (!deleted) {
    return res.status(404).json({ error: 'Discount not found' });
  }
  return res.json({ ok: true });
});

export default router;
