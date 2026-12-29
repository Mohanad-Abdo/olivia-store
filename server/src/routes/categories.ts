import { Router } from 'express';
import { z } from 'zod';
import { Category } from '../models/Category.js';
import { Product } from '../models/Product.js';
import { optionalAuth, requireAdmin, AuthenticatedRequest } from '../middleware/auth.js';

const router = Router();

const categoryBodySchema = z.object({
  slug: z.string().trim().min(2).max(80).toLowerCase(),
  nameAr: z.string().trim().min(2).max(120),
  nameEn: z.string().trim().min(2).max(120),
  descriptionAr: z.string().optional().default(''),
  descriptionEn: z.string().optional().default(''),
  icon: z.string().optional().default('Sparkles'),
  image: z.string().optional().default(''),
  sortOrder: z.number().optional().default(0),
  isActive: z.boolean().optional().default(true),
});

router.get('/', optionalAuth, async (req: AuthenticatedRequest, res) => {
  const includeInactive = req.query.all === 'true' && req.user?.role === 'admin';
  const filter = includeInactive ? {} : { isActive: true };
  const categories = await Category.find(filter).sort({ sortOrder: 1, createdAt: 1 });
  return res.json({ categories });
});

router.post('/', requireAdmin, async (req, res) => {
  const parsed = categoryBodySchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid category payload', details: parsed.error.flatten() });
  }

  const existing = await Category.findOne({ slug: parsed.data.slug });
  if (existing) {
    return res.status(409).json({ error: 'Category slug already exists.' });
  }

  const category = await Category.create(parsed.data);
  return res.status(201).json({ category });
});

router.put('/:id', requireAdmin, async (req, res) => {
  const parsed = categoryBodySchema.partial().safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid category update payload' });
  }

  const category = await Category.findByIdAndUpdate(req.params.id, parsed.data, { new: true });
  if (!category) {
    return res.status(404).json({ error: 'Category not found' });
  }

  if (parsed.data.slug) {
    await Product.updateMany({ categoryId: category._id }, { categorySlug: parsed.data.slug });
  }

  return res.json({ category });
});

router.delete('/:id', requireAdmin, async (req, res) => {
  const linkedProducts = await Product.countDocuments({ categoryId: req.params.id });
  if (linkedProducts > 0) {
    return res.status(409).json({
      error: 'Cannot delete a category that still contains products. Reassign or remove products first.',
    });
  }

  const deleted = await Category.findByIdAndDelete(req.params.id);
  if (!deleted) {
    return res.status(404).json({ error: 'Category not found' });
  }
  return res.json({ ok: true });
});

export default router;
