import { Router } from 'express';
import { z } from 'zod';
import { Category } from '../models/Category.js';
import { IProduct, Product } from '../models/Product.js';
import { AuthenticatedRequest, optionalAuth, requireAdmin } from '../middleware/auth.js';

const router = Router();

const variantSchema = z.object({
  id: z.string().min(1),
  labelAr: z.string().min(1),
  labelEn: z.string().min(1),
  optionGroupAr: z.string().optional(),
  optionGroupEn: z.string().optional(),
  weightGrams: z.number().optional(),
  priceEgp: z.number().min(0),
  priceUsd: z.number().min(0),
  compareAtEgp: z.number().min(0).optional(),
  compareAtUsd: z.number().min(0).optional(),
  stock: z.number().int().min(0),
  sku: z.string().optional(),
});

const customFieldSchema = z.object({
  id: z.string().min(1),
  labelAr: z.string().min(1),
  labelEn: z.string().min(1),
  type: z.enum(['text', 'textarea', 'select', 'checkbox', 'file']),
  required: z.boolean().default(false),
  options: z
    .array(
      z.object({
        valueAr: z.string().min(1),
        valueEn: z.string().min(1),
      })
    )
    .optional(),
});

const productBodySchema = z.object({
  slug: z.string().trim().min(2).max(120).toLowerCase(),
  nameAr: z.string().trim().min(2).max(180),
  nameEn: z.string().trim().min(2).max(180),
  shortDescAr: z.string().optional().default(''),
  shortDescEn: z.string().optional().default(''),
  fullDescAr: z.string().optional().default(''),
  fullDescEn: z.string().optional().default(''),
  categoryId: z.string().min(1),
  extraCategorySlugs: z.array(z.string()).optional().default([]),
  images: z.array(z.string()).optional().default([]),
  variants: z.array(variantSchema).min(1),
  minOrderGrams: z.number().optional(),
  perGramNoteAr: z.string().optional(),
  perGramNoteEn: z.string().optional(),
  tastingNotesAr: z.string().optional().default(''),
  tastingNotesEn: z.string().optional().default(''),
  floralSourceAr: z.string().optional().default(''),
  floralSourceEn: z.string().optional().default(''),
  originAr: z.string().optional().default(''),
  originEn: z.string().optional().default(''),
  purityBadgeAr: z.string().optional().default('نقاء مختبري 100%'),
  purityBadgeEn: z.string().optional().default('100% Lab-Tested Pure'),
  ingredientsAr: z.string().optional().default(''),
  ingredientsEn: z.string().optional().default(''),
  usageTipsAr: z.string().optional().default(''),
  usageTipsEn: z.string().optional().default(''),
  batchCertificate: z.string().optional().default(''),
  viscosityLevel: z.number().int().min(1).max(5).optional().default(4),
  badges: z.array(z.string()).optional().default([]),
  pairingSlugs: z.array(z.string()).optional().default([]),
  customFields: z.array(customFieldSchema).optional().default([]),
  isFeatured: z.boolean().optional().default(false),
  isActive: z.boolean().optional().default(true),
  sortOrder: z.number().optional().default(0),
});

router.get('/', optionalAuth, async (req: AuthenticatedRequest, res) => {
  const includeInactive = req.query.all === 'true' && req.user?.role === 'admin';
  const query: Record<string, unknown> = includeInactive ? {} : { isActive: true };

  if (req.query.category && req.query.category !== 'all') {
    const catSlug = String(req.query.category).toLowerCase();
    query.$or = [{ categorySlug: catSlug }, { extraCategorySlugs: catSlug }];
  }

  if (req.query.badge) {
    query.badges = String(req.query.badge);
  }

  if (req.query.featured === 'true') {
    query.isFeatured = true;
  }

  if (req.query.search) {
    const q = String(req.query.search).trim();
    const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    query.$and = [
      ...(Array.isArray(query.$and) ? query.$and : []),
      {
        $or: [
          { nameAr: regex },
          { nameEn: regex },
          { shortDescAr: regex },
          { shortDescEn: regex },
          { originAr: regex },
          { originEn: regex },
          { tastingNotesAr: regex },
          { tastingNotesEn: regex },
        ],
      },
    ];
  }

  let products = await Product.find(query).sort({ sortOrder: 1, createdAt: -1 });

  if (req.query.inStock === 'true') {
    products = products.filter((p) => p.variants.some((v) => v.stock > 0));
  }

  const sortMode = String(req.query.sort || 'featured');
  const currency = req.query.currency === 'USD' ? 'USD' : 'EGP';
  if (sortMode === 'price_asc') {
    products.sort((a, b) => {
      const minA = Math.min(...a.variants.map((v) => (currency === 'USD' ? v.priceUsd : v.priceEgp)));
      const minB = Math.min(...b.variants.map((v) => (currency === 'USD' ? v.priceUsd : v.priceEgp)));
      return minA - minB;
    });
  } else if (sortMode === 'price_desc') {
    products.sort((a, b) => {
      const minA = Math.min(...a.variants.map((v) => (currency === 'USD' ? v.priceUsd : v.priceEgp)));
      const minB = Math.min(...b.variants.map((v) => (currency === 'USD' ? v.priceUsd : v.priceEgp)));
      return minB - minA;
    });
  }

  return res.json({ products });
});

router.get('/:slug', async (req, res) => {
  const product = await Product.findOne({ slug: req.params.slug.toLowerCase(), isActive: true });
  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }

  let pairings: IProduct[] = [];
  if (product.pairingSlugs.length > 0) {
    pairings = await Product.find({
      slug: { $in: product.pairingSlugs },
      isActive: true,
    }).limit(4);
  }
  if (pairings.length === 0) {
    pairings = await Product.find({
      _id: { $ne: product._id },
      categorySlug: product.categorySlug,
      isActive: true,
    }).limit(3);
  }

  return res.json({ product, pairings });
});

router.post('/', requireAdmin, async (req, res) => {
  const parsed = productBodySchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid product payload', details: parsed.error.flatten() });
  }

  const category = await Category.findById(parsed.data.categoryId);
  if (!category) {
    return res.status(404).json({ error: 'Selected category does not exist.' });
  }

  const duplicate = await Product.findOne({ slug: parsed.data.slug });
  if (duplicate) {
    return res.status(409).json({ error: 'Product slug already exists.' });
  }

  const product = await Product.create({
    ...parsed.data,
    categorySlug: category.slug,
  });

  return res.status(201).json({ product });
});

router.put('/:id', requireAdmin, async (req, res) => {
  const parsed = productBodySchema.partial().safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid product update payload', details: parsed.error.flatten() });
  }

  const updateData: Record<string, unknown> = { ...parsed.data };
  if (parsed.data.categoryId) {
    const category = await Category.findById(parsed.data.categoryId);
    if (!category) {
      return res.status(404).json({ error: 'Category not found' });
    }
    updateData.categorySlug = category.slug;
  }

  const product = await Product.findByIdAndUpdate(req.params.id, updateData, { new: true });
  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }
  return res.json({ product });
});

router.delete('/:id', requireAdmin, async (req, res) => {
  const deleted = await Product.findByIdAndDelete(req.params.id);
  if (!deleted) {
    return res.status(404).json({ error: 'Product not found' });
  }
  return res.json({ ok: true });
});

export default router;
