import { Router } from 'express';
import { and, desc, eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '../../db/index.ts';
import { articles, bookmarks, categories, diseases, recentlyViewed } from '../../db/schema.ts';
import { AuthRequest, requireAuth } from '../middleware/auth.ts';

const router = Router();

const bookmarkSchema = z.object({
  itemType: z.enum(['disease', 'article']),
  itemId: z.number().int().positive(),
});

router.get('/bookmarks', requireAuth, async (req: AuthRequest, res) => {
  try {
    const userId = req.dbUser!.id;
    const rows = await db
      .select()
      .from(bookmarks)
      .where(eq(bookmarks.userId, userId))
      .orderBy(desc(bookmarks.createdAt));

    return res.json({ bookmarks: rows });
  } catch (error) {
    console.error('Failed to fetch bookmarks:', error);
    return res.status(500).json({ error: 'Unable to load saved items.' });
  }
});

router.post('/bookmarks/toggle', requireAuth, async (req: AuthRequest, res) => {
  const parsed = bookmarkSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid item selected for saving.' });
  }

  try {
    const userId = req.dbUser!.id;
    const { itemType, itemId } = parsed.data;

    const existing = await db
      .select()
      .from(bookmarks)
      .where(
        and(
          eq(bookmarks.userId, userId),
          eq(bookmarks.itemType, itemType),
          itemType === 'disease' ? eq(bookmarks.diseaseId, itemId) : eq(bookmarks.articleId, itemId)
        )
      )
      .limit(1);

    if (existing[0]) {
      await db.delete(bookmarks).where(eq(bookmarks.id, existing[0].id));
      return res.json({ saved: false, message: 'Removed from your saved list.' });
    }

    await db.insert(bookmarks).values({
      userId,
      itemType,
      diseaseId: itemType === 'disease' ? itemId : null,
      articleId: itemType === 'article' ? itemId : null,
    });

    return res.status(201).json({ saved: true, message: 'Saved to your HealthLens account.' });
  } catch (error) {
    console.error('Failed to toggle bookmark:', error);
    return res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
});

router.delete('/bookmarks/:id', requireAuth, async (req: AuthRequest, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid saved item.' });
  }

  try {
    await db
      .delete(bookmarks)
      .where(and(eq(bookmarks.id, id), eq(bookmarks.userId, req.dbUser!.id)));
    return res.json({ message: 'Removed from saved items.' });
  } catch (error) {
    console.error('Failed to delete bookmark:', error);
    return res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
});

router.get('/recent', requireAuth, async (req: AuthRequest, res) => {
  try {
    const recent = await db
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
      .where(eq(recentlyViewed.userId, req.dbUser!.id))
      .orderBy(desc(recentlyViewed.viewedAt))
      .limit(12);

    return res.json({ recentDiseases: recent });
  } catch (error) {
    console.error('Failed to fetch recent history:', error);
    return res.status(500).json({ error: 'Unable to load recently viewed items.' });
  }
});

export default router;
