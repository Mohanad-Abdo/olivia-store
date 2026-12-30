import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { IUser, User } from '../models/User.js';

export const AUTH_COOKIE_NAME = 'olivia_token';

export interface AuthenticatedRequest extends Request {
  user?: IUser;
}

interface TokenPayload {
  userId: string;
  role: 'customer' | 'admin';
  tokenVersion?: number;
}

export function signAuthToken(user: IUser, rememberMe = true): string {
  return jwt.sign(
    {
      userId: user._id.toString(),
      role: user.role,
      tokenVersion: user.tokenVersion ?? 0,
    } as TokenPayload,
    env.jwtSecret,
    { expiresIn: rememberMe ? '30d' : '24h' }
  );
}

export function setAuthCookie(res: Response, token: string, rememberMe = true): void {
  res.cookie(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.nodeEnv === 'production',
    path: '/',
    maxAge: rememberMe ? 30 * 24 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000,
  });
}

export function clearAuthCookie(res: Response): void {
  res.clearCookie(AUTH_COOKIE_NAME, { path: '/' });
}

export async function optionalAuth(req: AuthenticatedRequest, _res: Response, next: NextFunction) {
  try {
    const cookieToken = req.cookies?.[AUTH_COOKIE_NAME];
    const header = req.headers.authorization;
    const bearerToken = header?.startsWith('Bearer ') ? header.slice(7) : undefined;
    const token = cookieToken || bearerToken;

    if (!token) {
      return next();
    }

    const decoded = jwt.verify(token, env.jwtSecret) as TokenPayload;
    const user = await User.findById(decoded.userId);
    if (user && (decoded.tokenVersion ?? 0) === (user.tokenVersion ?? 0)) {
      req.user = user;
    }
  } catch {
    // Ignore invalid/expired optional tokens
  }
  next();
}

export async function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const cookieToken = req.cookies?.[AUTH_COOKIE_NAME];
    const header = req.headers.authorization;
    const bearerToken = header?.startsWith('Bearer ') ? header.slice(7) : undefined;
    const token = cookieToken || bearerToken;

    if (!token) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const decoded = jwt.verify(token, env.jwtSecret) as TokenPayload;
    const user = await User.findById(decoded.userId);
    if (!user || (decoded.tokenVersion ?? 0) !== (user.tokenVersion ?? 0)) {
      return res.status(401).json({ error: 'Account session expired or revoked' });
    }

    req.user = user;
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired session' });
  }
}

export async function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  await requireAuth(req, res, () => {
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Administrator access required' });
    }
    next();
  });
}
