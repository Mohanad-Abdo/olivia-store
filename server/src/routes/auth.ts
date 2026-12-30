import { Router } from 'express';
import bcrypt from 'bcryptjs';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { User } from '../models/User.js';
import {
  AuthenticatedRequest,
  clearAuthCookie,
  optionalAuth,
  requireAuth,
  setAuthCookie,
  signAuthToken,
} from '../middleware/auth.js';

const router = Router();

// Gentle abuse-prevention rate limit (NO 15-minute customer lockout)
const authLimiter = rateLimit({
  windowMs: 3 * 60 * 1000,
  max: 45,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, please wait a moment and try again.' },
});

const registerSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().toLowerCase(),
  phone: z.string().trim().min(6).max(25),
  password: z.string().min(6).max(128),
  rememberMe: z.boolean().optional(),
});

const loginSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
  password: z.string().min(1),
  rememberMe: z.boolean().optional(),
});

function serializeUser(user: NonNullable<AuthenticatedRequest['user']>) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    phone: user.phone || '',
    role: user.role,
    defaultGovernorate: user.defaultGovernorate || '',
    defaultCity: user.defaultCity || '',
    defaultStreet: user.defaultStreet || '',
    createdAt: user.createdAt,
  };
}

router.post('/register', authLimiter, async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    const field = first?.path.join('.') || 'field';
    const messages: Record<string, string> = {
      name: 'Please enter your name (at least 2 characters).',
      email: 'Please enter a valid email address.',
      phone: 'Please enter a valid phone number (at least 6 digits).',
      password: 'Password must be at least 6 characters.',
    };
    return res.status(400).json({ error: messages[field] || 'Please provide valid registration details.' });
  }

  const { name, email, phone, password, rememberMe = true } = parsed.data;
  const existing = await User.findOne({ email });
  if (existing) {
    return res.status(409).json({ error: 'An account with this email already exists.' });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({
    name,
    email,
    phone,
    passwordHash,
    role: 'customer',
  });

  const token = signAuthToken(user, rememberMe);
  setAuthCookie(res, token, rememberMe);
  return res.status(201).json({ user: serializeUser(user) });
});

router.post('/login', authLimiter, async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const { email, password, rememberMe = true } = parsed.data;
  const user = await User.findOne({ email }).select('+passwordHash');
  if (!user) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  const token = signAuthToken(user, rememberMe);
  setAuthCookie(res, token, rememberMe);
  return res.json({ user: serializeUser(user) });
});

router.post('/admin-login', authLimiter, async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const { email, password, rememberMe = true } = parsed.data;
  const user = await User.findOne({ email }).select('+passwordHash');
  if (!user || user.role !== 'admin') {
    return res.status(401).json({ error: 'Invalid administrator credentials.' });
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    return res.status(401).json({ error: 'Invalid administrator credentials.' });
  }

  const token = signAuthToken(user, rememberMe);
  setAuthCookie(res, token, rememberMe);
  return res.json({ user: serializeUser(user) });
});

router.post('/logout', (_req, res) => {
  clearAuthCookie(res);
  return res.json({ ok: true });
});

router.get('/me', optionalAuth, (req: AuthenticatedRequest, res) => {
  if (!req.user) {
    return res.json({ user: null });
  }
  return res.json({ user: serializeUser(req.user) });
});

router.put('/profile', requireAuth, async (req: AuthenticatedRequest, res) => {
  const schema = z.object({
    name: z.string().trim().min(2).max(100).optional(),
    phone: z.string().trim().min(6).max(25).optional(),
    defaultGovernorate: z.string().trim().max(80).optional(),
    defaultCity: z.string().trim().max(80).optional(),
    defaultStreet: z.string().trim().max(250).optional(),
  });

  const parsed = schema.safeParse(req.body);
  if (!parsed.success || !req.user) {
    return res.status(400).json({ error: 'Invalid profile fields.' });
  }

  Object.assign(req.user, parsed.data);
  await req.user.save();
  return res.json({ user: serializeUser(req.user) });
});

router.post('/change-password', requireAuth, async (req: AuthenticatedRequest, res) => {
  const schema = z.object({
    currentPassword: z.string().min(1),
    newPassword: z.string().min(8).max(128),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success || !req.user) {
    return res.status(400).json({ error: 'New password must be at least 8 characters.' });
  }

  const user = await User.findById(req.user._id).select('+passwordHash');
  if (!user) {
    return res.status(404).json({ error: 'Account not found.' });
  }

  const valid = await bcrypt.compare(parsed.data.currentPassword, user.passwordHash);
  if (!valid) {
    return res.status(401).json({ error: 'Current password is incorrect.' });
  }

  user.passwordHash = await bcrypt.hash(parsed.data.newPassword, 10);
  user.tokenVersion = (user.tokenVersion ?? 0) + 1;
  await user.save();

  const token = signAuthToken(user, true);
  setAuthCookie(res, token, true);
  return res.json({ ok: true });
});

router.post('/revoke-sessions', requireAuth, async (req: AuthenticatedRequest, res) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required.' });
  }
  req.user.tokenVersion = (req.user.tokenVersion ?? 0) + 1;
  await req.user.save();
  clearAuthCookie(res);
  return res.json({ ok: true });
});

export default router;
