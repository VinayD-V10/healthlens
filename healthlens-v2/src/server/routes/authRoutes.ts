import { Router } from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { desc, eq } from 'drizzle-orm';
import { rateLimit } from 'express-rate-limit';
import { z } from 'zod';
import { db, usingExternalPostgres } from '../../db/index.ts';
import {
  articles,
  bookmarks,
  categories,
  diseases,
  recentlyViewed,
  users,
} from '../../db/schema.ts';
import { ensureRoleId, getUserByEmail } from '../../db/users.ts';
import { AuthRequest, requireAuth, signAppToken } from '../middleware/auth.ts';

const router = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many sign-in attempts. Please wait a few minutes and try again.' },
});

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your full name (at least 2 characters).').max(80),
  email: z.string().trim().email('Please enter a valid email address.').max(120),
  password: z
    .string()
    .min(8, 'Please choose a password with at least 8 characters.')
    .max(100),
});

const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.'),
  password: z.string().min(1, 'Please enter your password.'),
});

const profileSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters.').max(80).optional(),
  analyticsConsent: z.boolean().optional(),
});

router.post('/register', authLimiter, async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Please enter your details.' });
  }

  try {
    const normalizedEmail = parsed.data.email.toLowerCase();
    const existing = await getUserByEmail(normalizedEmail);
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists. Please sign in instead.' });
    }

    // On your own computer the first account is the admin. On the public website nobody becomes admin by
    // signing up, because the email is not checked. See scripts/setup-db.ts.
    const isInitialAdmin = !usingExternalPostgres && (await db.select({ id: users.id }).from(users).limit(1)).length === 0;
    const assignedRole: 'admin' | 'user' = isInitialAdmin ? 'admin' : 'user';
    const roleId = await ensureRoleId(assignedRole);

    const passwordHash = await bcrypt.hash(parsed.data.password, 10);
    const uid = `local_${crypto.randomUUID()}`;

    const [created] = await db
      .insert(users)
      .values({
        uid,
        name: parsed.data.name,
        email: normalizedEmail,
        passwordHash,
        role: assignedRole,
        roleId,
        analyticsConsent: true,
      })
      .returning();

    const token = signAppToken({
      id: created.id,
      uid: created.uid,
      email: created.email,
      role: created.role,
    });

    return res.status(201).json({
      message: 'Your account has been created.',
      token,
      user: {
        id: created.id,
        uid: created.uid,
        name: created.name,
        email: created.email,
        role: created.role,
        avatarUrl: created.avatarUrl,
        analyticsConsent: created.analyticsConsent,
        createdAt: created.createdAt,
      },
    });
  } catch (error) {
    console.error('Registration error:', error);
    return res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
});

router.post('/login', authLimiter, async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Please enter your details.' });
  }

  try {
    const user = await getUserByEmail(parsed.data.email);
    if (!user || !user.passwordHash) {
      return res.status(401).json({ error: 'Incorrect email or password. Please try again.' });
    }

    const isValid = await bcrypt.compare(parsed.data.password, user.passwordHash);
    if (!isValid) {
      return res.status(401).json({ error: 'Incorrect email or password. Please try again.' });
    }

    const token = signAppToken({
      id: user.id,
      uid: user.uid,
      email: user.email,
      role: user.role,
    });

    return res.json({
      message: 'Welcome back to HealthLens.',
      token,
      user: {
        id: user.id,
        uid: user.uid,
        name: user.name,
        email: user.email,
        role: user.role,
        avatarUrl: user.avatarUrl,
        analyticsConsent: user.analyticsConsent,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
});

router.get('/me', requireAuth, async (req: AuthRequest, res) => {
  try {
    const dbUser = req.dbUser!;

    const savedDiseases = await db
      .select({
        bookmarkId: bookmarks.id,
        savedAt: bookmarks.createdAt,
        id: diseases.id,
        slug: diseases.slug,
        name: diseases.name,
        summary: diseases.summary,
        categoryName: categories.name,
      })
      .from(bookmarks)
      .innerJoin(diseases, eq(bookmarks.diseaseId, diseases.id))
      .leftJoin(categories, eq(diseases.categoryId, categories.id))
      .where(eq(bookmarks.userId, dbUser.id))
      .orderBy(desc(bookmarks.createdAt));

    const savedArticles = await db
      .select({
        bookmarkId: bookmarks.id,
        savedAt: bookmarks.createdAt,
        id: articles.id,
        slug: articles.slug,
        title: articles.title,
        summary: articles.summary,
        readTimeMinutes: articles.readTimeMinutes,
        sourceName: articles.sourceName,
      })
      .from(bookmarks)
      .innerJoin(articles, eq(bookmarks.articleId, articles.id))
      .where(eq(bookmarks.userId, dbUser.id))
      .orderBy(desc(bookmarks.createdAt));

    const recentDiseases = await db
      .select({
        viewedAt: recentlyViewed.viewedAt,
        id: diseases.id,
        slug: diseases.slug,
        name: diseases.name,
        summary: diseases.summary,
        categoryName: categories.name,
      })
      .from(recentlyViewed)
      .innerJoin(diseases, eq(recentlyViewed.diseaseId, diseases.id))
      .leftJoin(categories, eq(diseases.categoryId, categories.id))
      .where(eq(recentlyViewed.userId, dbUser.id))
      .orderBy(desc(recentlyViewed.viewedAt))
      .limit(10);

    return res.json({
      user: dbUser,
      savedDiseases,
      savedArticles,
      recentDiseases,
    });
  } catch (error) {
    console.error('Failed to load profile:', error);
    return res.status(500).json({ error: 'Unable to load your account right now.' });
  }
});

router.patch('/profile', requireAuth, async (req: AuthRequest, res) => {
  const parsed = profileSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid profile update.' });
  }

  try {
    const dbUser = req.dbUser!;
    const [updated] = await db
      .update(users)
      .set({
        ...(parsed.data.name ? { name: parsed.data.name } : {}),
        ...(typeof parsed.data.analyticsConsent === 'boolean'
          ? { analyticsConsent: parsed.data.analyticsConsent }
          : {}),
        updatedAt: new Date(),
      })
      .where(eq(users.id, dbUser.id))
      .returning();

    return res.json({
      message: 'Your profile has been updated.',
      user: {
        id: updated.id,
        uid: updated.uid,
        name: updated.name,
        email: updated.email,
        role: updated.role,
        avatarUrl: updated.avatarUrl,
        analyticsConsent: updated.analyticsConsent,
      },
    });
  } catch (error) {
    console.error('Profile update failed:', error);
    return res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
});

export default router;
