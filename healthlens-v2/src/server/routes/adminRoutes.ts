import { Router } from 'express';
import { desc, eq, gte, sql } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '../../db/index.ts';
import {
  articles,
  categories,
  diseases,
  diseaseSymptoms,
  educationalResources,
  feedbackMessages,
  searchLogs,
  symptoms,
  users,
} from '../../db/schema.ts';
import { ensureRoleId } from '../../db/users.ts';
import { AuthRequest, requireAdmin, requireAuth } from '../middleware/auth.ts';

const router = Router();

// Every admin route requires authenticated admin role
router.use(requireAuth, requireAdmin);

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function getDateCutoff(range: string): Date | null {
  const now = new Date();
  if (range === '7d') return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  if (range === '30d') return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  if (range === '90d') return new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
  return null;
}

// Analytics Dashboard (Real PostgreSQL Data — Zero PII)
router.get('/analytics', async (req, res) => {
  try {
    const range = typeof req.query.range === 'string' ? req.query.range : '30d';
    const cutoff = getDateCutoff(range);

    const [totals] = await db
      .select({
        totalUsers: sql<number>`(SELECT count(*)::int FROM users)`,
        totalDiseases: sql<number>`(SELECT count(*)::int FROM diseases)`,
        totalCategories: sql<number>`(SELECT count(*)::int FROM categories)`,
        totalArticles: sql<number>`(SELECT count(*)::int FROM articles)`,
        totalSymptoms: sql<number>`(SELECT count(*)::int FROM symptoms)`,
        totalSearches: sql<number>`(SELECT count(*)::int FROM search_logs)`,
        totalArticleViews: sql<number>`COALESCE((SELECT sum(view_count)::int FROM articles), 0)`,
        totalDiseaseViews: sql<number>`COALESCE((SELECT sum(view_count)::int FROM diseases), 0)`,
      })
      .from(categories)
      .limit(1);

    // Daily search activity within selected range
    const dailySearches = await db
      .select({
        day: sql<string>`to_char(date_trunc('day', ${searchLogs.createdAt}), 'YYYY-MM-DD')`,
        count: sql<number>`count(*)::int`,
      })
      .from(searchLogs)
      .where(cutoff ? gte(searchLogs.createdAt, cutoff) : undefined)
      .groupBy(sql`date_trunc('day', ${searchLogs.createdAt})`)
      .orderBy(sql`date_trunc('day', ${searchLogs.createdAt})`);

    // Monthly search activity
    const monthlySearches = await db
      .select({
        month: sql<string>`to_char(date_trunc('month', ${searchLogs.createdAt}), 'YYYY-MM')`,
        count: sql<number>`count(*)::int`,
      })
      .from(searchLogs)
      .groupBy(sql`date_trunc('month', ${searchLogs.createdAt})`)
      .orderBy(sql`date_trunc('month', ${searchLogs.createdAt})`);

    // Most searched diseases
    const topSearchedDiseases = await db
      .select({
        diseaseId: diseases.id,
        name: diseases.name,
        searchCount: sql<number>`count(${searchLogs.id})::int`,
        views: diseases.viewCount,
      })
      .from(searchLogs)
      .innerJoin(diseases, eq(searchLogs.diseaseId, diseases.id))
      .where(cutoff ? gte(searchLogs.createdAt, cutoff) : undefined)
      .groupBy(diseases.id, diseases.name, diseases.viewCount)
      .orderBy(desc(sql`count(${searchLogs.id})`), desc(diseases.viewCount))
      .limit(8);

    // Popular disease categories
    const popularCategories = await db
      .select({
        categoryId: categories.id,
        name: categories.name,
        searchCount: sql<number>`count(${searchLogs.id})::int`,
      })
      .from(categories)
      .leftJoin(
        searchLogs,
        cutoff
          ? sql`${searchLogs.categoryId} = ${categories.id} AND ${searchLogs.createdAt} >= ${cutoff}`
          : eq(searchLogs.categoryId, categories.id)
      )
      .groupBy(categories.id, categories.name)
      .orderBy(desc(sql`count(${searchLogs.id})`), categories.name);

    // User registrations by day
    const userRegistrations = await db
      .select({
        day: sql<string>`to_char(date_trunc('day', ${users.createdAt}), 'YYYY-MM-DD')`,
        count: sql<number>`count(*)::int`,
      })
      .from(users)
      .where(cutoff ? gte(users.createdAt, cutoff) : undefined)
      .groupBy(sql`date_trunc('day', ${users.createdAt})`)
      .orderBy(sql`date_trunc('day', ${users.createdAt})`);

    // Article activity (views per article)
    const articleActivity = await db
      .select({
        id: articles.id,
        title: articles.title,
        viewCount: articles.viewCount,
        publishedAt: articles.publishedAt,
      })
      .from(articles)
      .orderBy(desc(articles.viewCount))
      .limit(6);

    // Recent anonymous search & exploration activities
    const recentActivities = await db
      .select({
        id: searchLogs.id,
        query: searchLogs.query,
        source: searchLogs.source,
        resultCount: searchLogs.resultCount,
        createdAt: searchLogs.createdAt,
        categoryName: categories.name,
      })
      .from(searchLogs)
      .leftJoin(categories, eq(searchLogs.categoryId, categories.id))
      .orderBy(desc(searchLogs.createdAt))
      .limit(12);

    return res.json({
      range,
      summary: totals ?? {
        totalUsers: 0,
        totalDiseases: 0,
        totalCategories: 0,
        totalArticles: 0,
        totalSymptoms: 0,
        totalSearches: 0,
        totalArticleViews: 0,
        totalDiseaseViews: 0,
      },
      dailySearches,
      monthlySearches,
      topSearchedDiseases,
      popularCategories,
      userRegistrations,
      articleActivity,
      recentActivities,
    });
  } catch (error) {
    console.error('Admin analytics error:', error);
    return res.status(500).json({ error: 'Unable to load analytics data.' });
  }
});

// CSV Export of Privacy-Safe Analytics
router.get('/analytics/export', async (req, res) => {
  try {
    const range = typeof req.query.range === 'string' ? req.query.range : '30d';
    const cutoff = getDateCutoff(range);

    const rows = await db
      .select({
        day: sql<string>`to_char(date_trunc('day', ${searchLogs.createdAt}), 'YYYY-MM-DD')`,
        query: searchLogs.query,
        source: searchLogs.source,
        categoryName: categories.name,
        diseaseName: diseases.name,
        resultCount: searchLogs.resultCount,
      })
      .from(searchLogs)
      .leftJoin(categories, eq(searchLogs.categoryId, categories.id))
      .leftJoin(diseases, eq(searchLogs.diseaseId, diseases.id))
      .where(cutoff ? gte(searchLogs.createdAt, cutoff) : undefined)
      .orderBy(desc(searchLogs.createdAt))
      .limit(1000);

    const escapeCsv = (val: unknown) => {
      const str = String(val ?? '');
      // Prevent CSV formula injection
      const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
      return `"${safe.replace(/"/g, '""')}"`;
    };

    const header = ['Date', 'Search Term / Topic', 'Source', 'Category', 'Matched Condition', 'Results'];
    const lines = [
      header.join(','),
      ...rows.map((r) =>
        [
          escapeCsv(r.day),
          escapeCsv(r.query),
          escapeCsv(r.source),
          escapeCsv(r.categoryName || 'General'),
          escapeCsv(r.diseaseName || '—'),
          escapeCsv(r.resultCount),
        ].join(',')
      ),
    ];

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="healthlens-analytics-${range}.csv"`);
    return res.send(lines.join('\n'));
  } catch (error) {
    console.error('CSV export error:', error);
    return res.status(500).json({ error: 'Unable to export CSV report.' });
  }
});

// Manage Diseases
const diseaseInputSchema = z.object({
  name: z.string().trim().min(2).max(120),
  categoryId: z.number().int().positive(),
  summary: z.string().trim().min(10).max(400),
  introduction: z.string().trim().min(20).max(3000),
  causes: z.array(z.string().trim().min(2)).min(1),
  riskFactors: z.array(z.string().trim().min(2)).min(1),
  preventionMethods: z.array(z.string().trim().min(2)).min(1),
  treatmentOverview: z.string().trim().min(10).max(2000),
  whenToSeeDoctor: z.string().trim().min(10).max(1500),
  emergencySigns: z.array(z.string().trim().min(2)).default([]),
  sources: z
    .array(
      z.object({
        name: z.string().trim().min(2),
        url: z.string().trim().url(),
      })
    )
    .default([]),
  symptomIds: z.array(z.number().int().positive()).optional(),
  isUrgentWarning: z.boolean().optional(),
  lastReviewedAt: z.string().trim().optional(),
});

router.post('/diseases', async (req, res) => {
  const parsed = diseaseInputSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Please complete all required disease fields.' });
  }

  try {
    const d = parsed.data;
    const baseSlug = slugify(d.name);
    const slug = `${baseSlug}-${Date.now().toString().slice(-4)}`;

    const [created] = await db
      .insert(diseases)
      .values({
        slug,
        categoryId: d.categoryId,
        name: d.name,
        summary: d.summary,
        introduction: d.introduction,
        causes: JSON.stringify(d.causes),
        riskFactors: JSON.stringify(d.riskFactors),
        preventionMethods: JSON.stringify(d.preventionMethods),
        treatmentOverview: d.treatmentOverview,
        whenToSeeDoctor: d.whenToSeeDoctor,
        emergencySigns: JSON.stringify(d.emergencySigns),
        sources: JSON.stringify(d.sources),
        isUrgentWarning: d.isUrgentWarning ?? false,
        lastReviewedAt: d.lastReviewedAt || new Date().toISOString().slice(0, 10),
      })
      .returning();

    if (d.symptomIds && d.symptomIds.length > 0) {
      await db
        .insert(diseaseSymptoms)
        .values(
          d.symptomIds.map((symptomId) => ({
            diseaseId: created.id,
            symptomId,
            frequency: 'common',
          }))
        )
        .onConflictDoNothing();
    }

    return res.status(201).json({ message: 'Disease added successfully.', disease: created });
  } catch (error) {
    console.error('Add disease error:', error);
    return res.status(500).json({ error: 'Unable to save this disease.' });
  }
});

router.put('/diseases/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'Invalid disease ID.' });

  const parsed = diseaseInputSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid disease details.' });
  }

  try {
    const d = parsed.data;
    const [updated] = await db
      .update(diseases)
      .set({
        categoryId: d.categoryId,
        name: d.name,
        summary: d.summary,
        introduction: d.introduction,
        causes: JSON.stringify(d.causes),
        riskFactors: JSON.stringify(d.riskFactors),
        preventionMethods: JSON.stringify(d.preventionMethods),
        treatmentOverview: d.treatmentOverview,
        whenToSeeDoctor: d.whenToSeeDoctor,
        emergencySigns: JSON.stringify(d.emergencySigns),
        sources: JSON.stringify(d.sources),
        isUrgentWarning: d.isUrgentWarning ?? false,
        lastReviewedAt: d.lastReviewedAt || new Date().toISOString().slice(0, 10),
        updatedAt: new Date(),
      })
      .where(eq(diseases.id, id))
      .returning();

    if (!updated) return res.status(404).json({ error: 'Disease not found.' });

    if (d.symptomIds) {
      await db.delete(diseaseSymptoms).where(eq(diseaseSymptoms.diseaseId, id));
      if (d.symptomIds.length > 0) {
        await db
          .insert(diseaseSymptoms)
          .values(
            d.symptomIds.map((symptomId) => ({
              diseaseId: id,
              symptomId,
              frequency: 'common',
            }))
          )
          .onConflictDoNothing();
      }
    }

    return res.json({ message: 'Disease updated successfully.', disease: updated });
  } catch (error) {
    console.error('Update disease error:', error);
    return res.status(500).json({ error: 'Unable to update disease.' });
  }
});

router.delete('/diseases/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'Invalid disease ID.' });
  try {
    await db.delete(diseases).where(eq(diseases.id, id));
    return res.json({ message: 'Disease removed.' });
  } catch (error) {
    console.error('Delete disease error:', error);
    return res.status(500).json({ error: 'Unable to delete disease.' });
  }
});

// Manage Categories
const categoryInputSchema = z.object({
  name: z.string().trim().min(2).max(100),
  description: z.string().trim().min(10).max(400),
  iconName: z.string().trim().default('Activity'),
  colorTheme: z.string().trim().default('teal'),
});

router.post('/categories', async (req, res) => {
  const parsed = categoryInputSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Please complete category name and description.' });

  try {
    const slug = `${slugify(parsed.data.name)}-${Date.now().toString().slice(-3)}`;
    const [created] = await db
      .insert(categories)
      .values({
        slug,
        name: parsed.data.name,
        description: parsed.data.description,
        iconName: parsed.data.iconName,
        colorTheme: parsed.data.colorTheme,
      })
      .returning();
    return res.status(201).json({ message: 'Category created.', category: created });
  } catch (error) {
    console.error('Create category error:', error);
    return res.status(500).json({ error: 'Unable to create category.' });
  }
});

router.delete('/categories/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'Invalid category ID.' });
  try {
    await db.delete(categories).where(eq(categories.id, id));
    return res.json({ message: 'Category removed.' });
  } catch (error) {
    console.error('Delete category error:', error);
    return res.status(500).json({ error: 'Unable to delete category.' });
  }
});

// Manage Symptoms
const symptomInputSchema = z.object({
  name: z.string().trim().min(2).max(100),
  bodySystem: z.string().trim().min(2).max(50),
  simpleExplanation: z.string().trim().min(5).max(300),
  isUrgentFlag: z.boolean().default(false),
});

router.post('/symptoms', async (req, res) => {
  const parsed = symptomInputSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Please fill in all symptom details.' });
  try {
    const slug = `${slugify(parsed.data.name)}-${Date.now().toString().slice(-3)}`;
    const [created] = await db
      .insert(symptoms)
      .values({
        slug,
        name: parsed.data.name,
        bodySystem: parsed.data.bodySystem,
        simpleExplanation: parsed.data.simpleExplanation,
        isUrgentFlag: parsed.data.isUrgentFlag,
      })
      .returning();
    return res.status(201).json({ message: 'Symptom added.', symptom: created });
  } catch (error) {
    console.error('Create symptom error:', error);
    return res.status(500).json({ error: 'Unable to add symptom.' });
  }
});

router.delete('/symptoms/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'Invalid symptom ID.' });
  try {
    await db.delete(symptoms).where(eq(symptoms.id, id));
    return res.json({ message: 'Symptom deleted.' });
  } catch (error) {
    console.error('Delete symptom error:', error);
    return res.status(500).json({ error: 'Unable to delete symptom.' });
  }
});

// Manage Articles
const articleInputSchema = z.object({
  title: z.string().trim().min(5).max(160),
  categoryId: z.number().int().positive().nullable().optional(),
  summary: z.string().trim().min(10).max(400),
  content: z.string().trim().min(30).max(8000),
  authorName: z.string().trim().min(2).max(80),
  sourceName: z.string().trim().min(2).max(100),
  readTimeMinutes: z.number().int().min(1).max(30).default(4),
  isFeatured: z.boolean().default(false),
});

router.post('/articles', async (req, res) => {
  const parsed = articleInputSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Please complete all article fields.' });
  try {
    const slug = `${slugify(parsed.data.title)}-${Date.now().toString().slice(-4)}`;
    const [created] = await db
      .insert(articles)
      .values({
        slug,
        categoryId: parsed.data.categoryId ?? null,
        title: parsed.data.title,
        summary: parsed.data.summary,
        content: parsed.data.content,
        authorName: parsed.data.authorName,
        sourceName: parsed.data.sourceName,
        readTimeMinutes: parsed.data.readTimeMinutes,
        isFeatured: parsed.data.isFeatured,
        publishedAt: new Date().toISOString().slice(0, 10),
      })
      .returning();
    return res.status(201).json({ message: 'Article published.', article: created });
  } catch (error) {
    console.error('Create article error:', error);
    return res.status(500).json({ error: 'Unable to publish article.' });
  }
});

router.delete('/articles/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'Invalid article ID.' });
  try {
    await db.delete(articles).where(eq(articles.id, id));
    return res.json({ message: 'Article removed.' });
  } catch (error) {
    console.error('Delete article error:', error);
    return res.status(500).json({ error: 'Unable to delete article.' });
  }
});

// Manage Educational Resources
const resourceInputSchema = z.object({
  type: z.enum(['guide', 'video', 'faq', 'organization']),
  categoryName: z.string().trim().min(2).max(80),
  title: z.string().trim().min(3).max(160),
  description: z.string().trim().min(5).max(400),
  content: z.string().trim().min(10).max(4000),
  externalUrl: z.string().trim().url().nullable().optional().or(z.literal('')),
  durationLabel: z.string().trim().max(40).nullable().optional(),
  sourceOrg: z.string().trim().min(2).max(100),
});

router.post('/resources', async (req, res) => {
  const parsed = resourceInputSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Please fill in all resource fields.' });
  try {
    const [created] = await db
      .insert(educationalResources)
      .values({
        type: parsed.data.type,
        categoryName: parsed.data.categoryName,
        title: parsed.data.title,
        description: parsed.data.description,
        content: parsed.data.content,
        externalUrl: parsed.data.externalUrl || null,
        durationLabel: parsed.data.durationLabel || null,
        sourceOrg: parsed.data.sourceOrg,
      })
      .returning();
    return res.status(201).json({ message: 'Educational resource added.', resource: created });
  } catch (error) {
    console.error('Create resource error:', error);
    return res.status(500).json({ error: 'Unable to add educational resource.' });
  }
});

router.delete('/resources/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'Invalid resource ID.' });
  try {
    await db.delete(educationalResources).where(eq(educationalResources.id, id));
    return res.json({ message: 'Resource deleted.' });
  } catch (error) {
    console.error('Delete resource error:', error);
    return res.status(500).json({ error: 'Unable to delete resource.' });
  }
});

// Manage Users
router.get('/users', async (_req, res) => {
  try {
    const rows = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        role: users.role,
        createdAt: users.createdAt,
      })
      .from(users)
      .orderBy(desc(users.createdAt));

    return res.json({ users: rows });
  } catch (error) {
    console.error('List users error:', error);
    return res.status(500).json({ error: 'Unable to load user directory.' });
  }
});

router.patch('/users/:id/role', async (req: AuthRequest, res) => {
  const id = Number(req.params.id);
  const role = req.body?.role;
  if (!Number.isInteger(id) || id <= 0 || (role !== 'user' && role !== 'admin')) {
    return res.status(400).json({ error: 'Invalid user role update.' });
  }
  if (id === req.dbUser?.id && role !== 'admin') {
    return res.status(400).json({ error: 'You cannot remove your own administrator access.' });
  }

  try {
    const roleId = await ensureRoleId(role);
    const [updated] = await db
      .update(users)
      .set({ role, roleId, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning({
        id: users.id,
        name: users.name,
        email: users.email,
        role: users.role,
      });

    if (!updated) return res.status(404).json({ error: 'User not found.' });
    return res.json({ message: 'User role updated.', user: updated });
  } catch (error) {
    console.error('Update user role error:', error);
    return res.status(500).json({ error: 'Unable to update user role.' });
  }
});

// Feedback & Contact inbox
router.get('/feedback', async (_req, res) => {
  try {
    const rows = await db
      .select()
      .from(feedbackMessages)
      .orderBy(desc(feedbackMessages.createdAt))
      .limit(50);
    return res.json({ messages: rows });
  } catch (error) {
    console.error('Feedback inbox error:', error);
    return res.status(500).json({ error: 'Unable to load feedback messages.' });
  }
});

export default router;
