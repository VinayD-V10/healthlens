import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { adminAuth } from '../../lib/firebase-admin.ts';
import { getOrCreateFirebaseUser, getUserById } from '../../db/users.ts';
import { DATA_DIR, databaseUrl } from '../../db/index.ts';

// When JWT_SECRET is not set, generate one once and keep it in ./.data so that
// users stay signed in across server restarts.
function loadOrCreateFallbackSecret(): string {
  const file = path.join(DATA_DIR, 'jwt-secret');
  try {
    const existing = fs.readFileSync(file, 'utf8').trim();
    if (existing.length >= 32) return existing;
  } catch {
    // create below
  }
  const secret = crypto.randomBytes(32).toString('hex');
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(file, secret, { mode: 0o600 });
  } catch (err) {
    console.warn('Could not persist JWT secret; sessions will reset on restart.', err);
  }
  return secret;
}

// A hosted server has no lasting disk. There the secret is derived from the private database address,
// so every copy of the server agrees on it and it never leaves the host.
const FALLBACK_JWT_SECRET = databaseUrl
  ? crypto.createHmac('sha256', databaseUrl).update('healthlens-sign-in-v1').digest('hex')
  : loadOrCreateFallbackSecret();

export function getJwtSecret(): string {
  return process.env.JWT_SECRET?.trim() || FALLBACK_JWT_SECRET;
}

export interface AuthenticatedUser {
  id: number;
  uid: string;
  name: string;
  email: string;
  role: string;
  avatarUrl: string | null;
  analyticsConsent: boolean;
}

export interface AuthRequest extends Request {
  dbUser?: AuthenticatedUser;
}

interface HealthLensJwtPayload {
  sub: number;
  uid: string;
  email: string;
  role: string;
  iss: string;
}

export function signAppToken(user: { id: number; uid: string; email: string; role: string }): string {
  const payload: HealthLensJwtPayload = {
    sub: user.id,
    uid: user.uid,
    email: user.email,
    role: user.role,
    iss: 'healthlens-api',
  };
  return jwt.sign(payload, getJwtSecret(), { expiresIn: '7d' });
}

async function resolveUserFromToken(token: string): Promise<AuthenticatedUser | null> {
  // First try HealthLens JWT (for email/password accounts)
  try {
    const decoded = jwt.verify(token, getJwtSecret(), {
      issuer: 'healthlens-api',
    }) as unknown as HealthLensJwtPayload;
    if (decoded && typeof decoded.sub === 'number') {
      const user = await getUserById(decoded.sub);
      if (user) {
        return {
          id: user.id,
          uid: user.uid,
          name: user.name,
          email: user.email,
          role: user.role,
          avatarUrl: user.avatarUrl,
          analyticsConsent: user.analyticsConsent,
        };
      }
    }
  } catch {
    // Not a HealthLens JWT — fall through to Firebase ID Token verification
  }

  // Verify Firebase ID token via Firebase Admin SDK
  try {
    const decodedFirebase = await adminAuth.verifyIdToken(token);
    if (decodedFirebase?.uid && decodedFirebase?.email && decodedFirebase.email_verified) {
      const user = await getOrCreateFirebaseUser(
        decodedFirebase.uid,
        decodedFirebase.email,
        decodedFirebase.name,
        decodedFirebase.picture
      );
      return {
        id: user.id,
        uid: user.uid,
        name: user.name,
        email: user.email,
        role: user.role,
        avatarUrl: user.avatarUrl,
        analyticsConsent: user.analyticsConsent,
      };
    }
  } catch (err) {
    console.error('Token verification failed:', err);
  }

  return null;
}

export const optionalAuth = async (req: AuthRequest, _res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    if (token) {
      try {
        const user = await resolveUserFromToken(token);
        if (user) {
          req.dbUser = user;
        }
      } catch {
        // Continue as guest
      }
    }
  }
  next();
};

export const requireAuth = async (req: AuthRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Please sign in to continue.' });
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return res.status(401).json({ error: 'Please sign in to continue.' });
  }

  try {
    const user = await resolveUserFromToken(token);
    if (!user) {
      return res.status(401).json({ error: 'Your session has expired. Please sign in again.' });
    }
    req.dbUser = user;
    next();
  } catch (error) {
    console.error('Authentication error:', error);
    return res.status(401).json({ error: 'Unable to verify your session. Please sign in again.' });
  }
};

export const requireAdmin = (req: AuthRequest, res: Response, next: NextFunction) => {
  if (!req.dbUser) {
    return res.status(401).json({ error: 'Please sign in to continue.' });
  }
  if (req.dbUser.role !== 'admin') {
    return res.status(403).json({ error: 'Administrator access is required for this section.' });
  }
  next();
};
