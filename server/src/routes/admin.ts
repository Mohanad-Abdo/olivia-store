import { Router } from 'express';
import { z } from 'zod';
import { Discount } from '../models/Discount.js';
import { Order, OrderStatus } from '../models/Order.js';
import { Product } from '../models/Product.js';
import { User } from '../models/User.js';
import { requireAdmin } from '../middleware/auth.js';
import { deleteGridFSFile } from '../services/gridfs.js';
import { getOrCreateSettings } from '../services/pricingService.js';
import { sendTelegramMessage } from '../services/telegramService.js';

const router = Router();

router.use(requireAdmin);

router.get('/overview', async (_req, res) => {
  const [orders, products, activeDiscountsCount, customersCount] = await Promise.all([
    Order.find().sort({ createdAt: -1 }),
    Product.find({ isActive: true }),
    Discount.countDocuments({ isActive: true }),
    User.countDocuments({ role: 'customer' }),
  ]);

  const nonCancelled = orders.filter((o) => o.status !== 'cancelled');
  const revenueEgp = nonCancelled
    .filter((o) => o.currency === 'EGP')
    .reduce((sum, o) => sum + o.total, 0);
  const revenueUsd = nonCancelled
    .filter((o) => o.currency === 'USD')
    .reduce((sum, o) => sum + o.total, 0);

  const statusCounts: Record<OrderStatus, number> = {
    received: 0,
    approved: 0,
    preparing: 0,
    ready: 0,
    delivered: 0,
    cancelled: 0,
  };
  for (const order of orders) {
    statusCounts[order.status] = (statusCounts[order.status] || 0) + 1;
  }

  const expressPendingCount = orders.filter(
    (o) => o.isExpress && o.status !== 'delivered' && o.status !== 'cancelled'
  ).length;

  const lowStockWarnings = [];
  for (const product of products) {
    for (const variant of product.variants) {
      if (variant.stock <= 5) {
        lowStockWarnings.push({
          productId: product._id.toString(),
          slug: product.slug,
          nameAr: product.nameAr,
          nameEn: product.nameEn,
          variantLabelAr: variant.labelAr,
          variantLabelEn: variant.labelEn,
          stock: variant.stock,
        });
      }
    }
  }

  // Monthly performance summary (last 6 months)
  const monthlyMap = new Map<string, { month: string; orders: number; revenueEgp: number; revenueUsd: number }>();
  for (let i = 5; i >= 0; i -= 1) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    monthlyMap.set(key, { month: key, orders: 0, revenueEgp: 0, revenueUsd: 0 });
  }

  for (const order of nonCancelled) {
    const d = new Date(order.createdAt);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const entry = monthlyMap.get(key);
    if (entry) {
      entry.orders += 1;
      if (order.currency === 'EGP') entry.revenueEgp += order.total;
      else entry.revenueUsd += order.total;
    }
  }

  const discountedOrders = nonCancelled.filter((o) => (o.discountTotal || 0) > 0);
  const totalSavingsEgp = discountedOrders
    .filter((o) => o.currency === 'EGP')
    .reduce((sum, o) => sum + (o.discountTotal || 0), 0);
  const totalSavingsUsd = discountedOrders
    .filter((o) => o.currency === 'USD')
    .reduce((sum, o) => sum + (o.discountTotal || 0), 0);

  return res.json({
    overview: {
      totalOrders: orders.length,
      revenueEgp,
      revenueUsd,
      statusCounts,
      expressPendingCount,
      lowStockWarnings,
      activeDiscountsCount,
      customersCount,
      discountedOrdersCount: discountedOrders.length,
      totalSavingsEgp: Math.round(totalSavingsEgp * 100) / 100,
      totalSavingsUsd: Math.round(totalSavingsUsd * 100) / 100,
      monthlySummary: Array.from(monthlyMap.values()),
    },
  });
});

router.get('/orders', async (req, res) => {
  const filter: Record<string, unknown> = {};
  if (req.query.status && req.query.status !== 'all') {
    filter.status = String(req.query.status);
  }
  if (req.query.express === 'true') {
    filter.isExpress = true;
  }
  if (req.query.search) {
    const q = String(req.query.search).trim();
    const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [
      { orderNumber: regex },
      { customerName: regex },
      { customerPhone: regex },
      { customerEmail: regex },
    ];
  }

  // Express (6-12h) orders ALWAYS appear at the top of the table
  const orders = await Order.find(filter).sort({ isExpress: -1, createdAt: -1 });
  return res.json({ orders });
});

router.patch('/orders/:id', async (req, res) => {
  const schema = z.object({
    status: z.enum(['received', 'approved', 'preparing', 'ready', 'delivered', 'cancelled']).optional(),
    estimatedDelivery: z.string().max(150).optional(),
    batchNote: z.string().max(500).optional(),
    statusNote: z.string().max(300).optional(),
  });

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid order update payload' });
  }

  const order = await Order.findById(req.params.id);
  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }

  if (parsed.data.status && parsed.data.status !== order.status) {
    order.status = parsed.data.status;
    order.statusHistory.push({
      status: parsed.data.status,
      timestamp: new Date(),
      note: parsed.data.statusNote || undefined,
    });
  }

  if (parsed.data.estimatedDelivery !== undefined) {
    order.estimatedDelivery = parsed.data.estimatedDelivery;
  }
  if (parsed.data.batchNote !== undefined) {
    order.batchNote = parsed.data.batchNote;
  }

  await order.save();
  return res.json({ order });
});

router.delete('/orders/:id', async (req, res) => {
  const order = await Order.findByIdAndDelete(req.params.id);
  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }

  if (order.paymentProofUrl?.startsWith('/api/files/')) {
    const fileId = order.paymentProofUrl.replace('/api/files/', '');
    await deleteGridFSFile(fileId);
  }

  return res.json({ ok: true });
});

router.get('/customers', async (_req, res) => {
  const [customers, orders] = await Promise.all([
    User.find({ role: 'customer' }).sort({ createdAt: -1 }),
    Order.find({ status: { $ne: 'cancelled' } }),
  ]);

  const statsMap = new Map<
    string,
    { orderCount: number; totalSpentEgp: number; totalSpentUsd: number; lastOrderAt?: Date }
  >();

  for (const order of orders) {
    const uid = order.userId.toString();
    const current = statsMap.get(uid) || {
      orderCount: 0,
      totalSpentEgp: 0,
      totalSpentUsd: 0,
    };
    current.orderCount += 1;
    if (order.currency === 'EGP') current.totalSpentEgp += order.total;
    else current.totalSpentUsd += order.total;
    if (!current.lastOrderAt || order.createdAt > current.lastOrderAt) {
      current.lastOrderAt = order.createdAt;
    }
    statsMap.set(uid, current);
  }

  const result = customers.map((c) => {
    const stats = statsMap.get(c._id.toString()) || {
      orderCount: 0,
      totalSpentEgp: 0,
      totalSpentUsd: 0,
    };
    return {
      id: c._id.toString(),
      name: c.name,
      email: c.email,
      phone: c.phone || '',
      defaultGovernorate: c.defaultGovernorate || '',
      createdAt: c.createdAt,
      ...stats,
    };
  });

  return res.json({ customers: result });
});

router.delete('/customers/:id', async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    return res.status(404).json({ error: 'Customer not found' });
  }
  if (user.role === 'admin') {
    return res.status(403).json({ error: 'Cannot delete administrator account.' });
  }

  await User.findByIdAndDelete(req.params.id);
  return res.json({ ok: true });
});

router.get('/settings', async (_req, res) => {
  const settings = await getOrCreateSettings();
  return res.json({ settings });
});

router.put('/settings', async (req, res) => {
  const settings = await getOrCreateSettings();
  const allowedFields = [
    'brandNameAr',
    'brandNameEn',
    'taglineAr',
    'taglineEn',
    'supportEmail',
    'whatsappNumber',
    'facebookUrl',
    'instagramUrl',
    'tiktokUrl',
    'egpPerUsd',
    'addonsPricing',
    'shippingZones',
    'intlShippingUsd',
    'payments',
    'whatsappTemplates',
    'telegram',
  ] as const;

  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      (settings as unknown as Record<string, unknown>)[field] = req.body[field];
    }
  }

  await settings.save();
  return res.json({ settings });
});

router.post('/telegram/test', async (req, res) => {
  const settings = await getOrCreateSettings();
  const botToken = String(req.body?.botToken || settings.telegram.botToken || '');
  const chatId = String(req.body?.chatId || settings.telegram.chatId || '');

  const result = await sendTelegramMessage(
    botToken,
    chatId,
    '🍯 <b>Olivia Atelier — Telegram Connected</b>\nInstant new-order alerts are active for your store.'
  );

  if (!result.ok) {
    return res.status(400).json({ ok: false, error: result.error });
  }

  return res.json({ ok: true });
});

router.post('/telegram/detect-chat', async (req, res) => {
  const settings = await getOrCreateSettings();
  const botToken = String(req.body?.botToken || settings.telegram.botToken || '').trim();
  if (!botToken) {
    return res.status(400).json({ error: 'Please enter your Telegram Bot Token first.' });
  }

  try {
    const response = await fetch(`https://api.telegram.org/bot${botToken}/getUpdates`);
    const data = (await response.json()) as {
      ok?: boolean;
      description?: string;
      result?: { message?: { chat?: { id?: number | string } } }[];
    };
    if (!response.ok || !data.ok) {
      return res.status(400).json({ error: data.description || 'Failed to read Telegram updates' });
    }
    const updates = data.result || [];
    const latestChatId = [...updates]
      .reverse()
      .find((u) => u.message?.chat?.id !== undefined)?.message?.chat?.id;
    if (!latestChatId) {
      return res.status(404).json({
        error: 'No recent messages found. Open your bot in Telegram and send /start first.',
      });
    }
    return res.json({ chatId: String(latestChatId) });
  } catch (err) {
    return res.status(500).json({
      error: err instanceof Error ? err.message : 'Could not contact Telegram API',
    });
  }
});

export default router;
