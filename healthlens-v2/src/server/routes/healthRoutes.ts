import { Router } from 'express';
import { and, desc, eq, ilike, inArray, or, sql } from 'drizzle-orm';
import { rateLimit } from 'express-rate-limit';
import { z } from 'zod';
import { db } from '../../db/index.ts';
import {
  articles,
  categories,
  diseases,
  diseaseSymptoms,
  educationalResources,
  feedbackMessages,
  preventionTips,
  recentlyViewed,
  searchLogs,
  symptoms,
} from '../../db/schema.ts';
import { AuthRequest, optionalAuth } from '../middleware/auth.ts';
import { askHealthAssistant } from '../services/geminiService.ts';

const router = Router();

const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Please wait a moment before asking another question.' },
});

const feedbackLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many messages sent recently. Please try again later.' },
});

function safeParseJsonArray<T>(raw: string, fallback: T[] = []): T[] {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function serializeDisease(
  d: typeof diseases.$inferSelect,
  category?: { id: number; name: string; slug: string; iconName: string; colorTheme: string } | null
) {
  return {
    id: d.id,
    slug: d.slug,
    categoryId: d.categoryId,
    category: category ?? null,
    name: d.name,
    summary: d.summary,
    introduction: d.introduction,
    causes: safeParseJsonArray<string>(d.causes),
    riskFactors: safeParseJsonArray<string>(d.riskFactors),
    preventionMethods: safeParseJsonArray<string>(d.preventionMethods),
    treatmentOverview: d.treatmentOverview,
    whenToSeeDoctor: d.whenToSeeDoctor,
    emergencySigns: safeParseJsonArray<string>(d.emergencySigns),
    sources: safeParseJsonArray<{ name: string; url: string }>(d.sources),
    isUrgentWarning: d.isUrgentWarning,
    viewCount: d.viewCount,
    lastReviewedAt: d.lastReviewedAt,
    createdAt: d.createdAt,
  };
}

// Home Dashboard aggregate endpoint
router.get('/home', async (_req, res) => {
  try {
    const allCategories = await db
      .select({
        id: categories.id,
        slug: categories.slug,
        name: categories.name,
        description: categories.description,
        iconName: categories.iconName,
        colorTheme: categories.colorTheme,
        displayOrder: categories.displayOrder,
        diseaseCount: sql<number>`count(${diseases.id})::int`,
      })
      .from(categories)
      .leftJoin(diseases, eq(diseases.categoryId, categories.id))
      .groupBy(categories.id)
      .orderBy(categories.displayOrder, categories.name);

    const recentDiseasesRows = await db
      .select({
        disease: diseases,
        category: {
          id: categories.id,
          name: categories.name,
          slug: categories.slug,
          iconName: categories.iconName,
          colorTheme: categories.colorTheme,
        },
      })
      .from(diseases)
      .innerJoin(categories, eq(diseases.categoryId, categories.id))
      .orderBy(desc(diseases.createdAt), desc(diseases.id))
      .limit(6);

    const featuredArticles = await db
      .select({
        id: articles.id,
        slug: articles.slug,
        title: articles.title,
        summary: articles.summary,
        authorName: articles.authorName,
        sourceName: articles.sourceName,
        readTimeMinutes: articles.readTimeMinutes,
        imageUrl: articles.imageUrl,
        publishedAt: articles.publishedAt,
        categoryName: categories.name,
      })
      .from(articles)
      .leftJoin(categories, eq(articles.categoryId, categories.id))
      .orderBy(desc(articles.isFeatured), desc(articles.viewCount))
      .limit(3);

    const tips = await db
      .select()
      .from(preventionTips)
      .orderBy(desc(preventionTips.isDailyHighlight), preventionTips.id)
      .limit(4);

    const [totals] = await db
      .select({
        diseaseCount: sql<number>`(SELECT count(*)::int FROM diseases)`,
        symptomCount: sql<number>`(SELECT count(*)::int FROM symptoms)`,
        articleCount: sql<number>`(SELECT count(*)::int FROM articles)`,
        categoryCount: sql<number>`(SELECT count(*)::int FROM categories)`,
      })
      .from(categories)
      .limit(1);

    return res.json({
      categories: allCategories,
      recentDiseases: recentDiseasesRows.map((r) => serializeDisease(r.disease, r.category)),
      featuredArticles,
      preventionHighlights: tips.map((t) => ({
        ...t,
        actionSteps: safeParseJsonArray<string>(t.actionSteps),
      })),
      counts: totals ?? { diseaseCount: 0, symptomCount: 0, articleCount: 0, categoryCount: 0 },
    });
  } catch (error) {
    console.error('Failed to load home dashboard:', error);
    return res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
});

// Categories list
router.get('/categories', async (_req, res) => {
  try {
    const rows = await db
      .select({
        id: categories.id,
        slug: categories.slug,
        name: categories.name,
        description: categories.description,
        iconName: categories.iconName,
        colorTheme: categories.colorTheme,
        displayOrder: categories.displayOrder,
        diseaseCount: sql<number>`count(${diseases.id})::int`,
      })
      .from(categories)
      .leftJoin(diseases, eq(diseases.categoryId, categories.id))
      .groupBy(categories.id)
      .orderBy(categories.displayOrder, categories.name);

    return res.json({ categories: rows });
  } catch (error) {
    console.error('Failed to fetch categories:', error);
    return res.status(500).json({ error: 'Unable to load disease categories.' });
  }
});

// Single category with its diseases
router.get('/categories/:slug', async (req, res) => {
  try {
    const [cat] = await db
      .select()
      .from(categories)
      .where(eq(categories.slug, req.params.slug))
      .limit(1);

    if (!cat) {
      return res.status(404).json({ error: 'Category not found.' });
    }

    const catDiseases = await db
      .select()
      .from(diseases)
      .where(eq(diseases.categoryId, cat.id))
      .orderBy(desc(diseases.viewCount), diseases.name);

    return res.json({
      category: cat,
      diseases: catDiseases.map((d) =>
        serializeDisease(d, {
          id: cat.id,
          name: cat.name,
          slug: cat.slug,
          iconName: cat.iconName,
          colorTheme: cat.colorTheme,
        })
      ),
    });
  } catch (error) {
    console.error('Failed to fetch category detail:', error);
    return res.status(500).json({ error: 'Unable to load category details.' });
  }
});

// Disease search & listing
router.get('/diseases', optionalAuth, async (req: AuthRequest, res) => {
  try {
    const rawQuery = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    const categorySlug = typeof req.query.category === 'string' ? req.query.category.trim() : '';
    const shouldLog = req.query.log === 'true';

    let categoryFilterId: number | null = null;
    if (categorySlug && categorySlug !== 'all') {
      const [cat] = await db
        .select({ id: categories.id })
        .from(categories)
        .where(eq(categories.slug, categorySlug))
        .limit(1);
      if (cat) categoryFilterId = cat.id;
    }

    // Match diseases by name, summary, intro, causes, or linked symptom name
    let matchingIdsFromSymptoms: number[] = [];
    if (rawQuery) {
      const symMatches = await db
        .select({ diseaseId: diseaseSymptoms.diseaseId })
        .from(diseaseSymptoms)
        .innerJoin(symptoms, eq(diseaseSymptoms.symptomId, symptoms.id))
        .where(ilike(symptoms.name, `%${rawQuery}%`));
      matchingIdsFromSymptoms = symMatches.map((m) => m.diseaseId);
    }

    const conditions = [];
    if (categoryFilterId !== null) {
      conditions.push(eq(diseases.categoryId, categoryFilterId));
    }
    if (rawQuery) {
      const pattern = `%${rawQuery}%`;
      const textOr = or(
        ilike(diseases.name, pattern),
        ilike(diseases.summary, pattern),
        ilike(diseases.introduction, pattern),
        ilike(diseases.causes, pattern),
        matchingIdsFromSymptoms.length > 0 ? inArray(diseases.id, matchingIdsFromSymptoms) : sql`false`
      );
      conditions.push(textOr);
    }

    const rows = await db
      .select({
        disease: diseases,
        category: {
          id: categories.id,
          name: categories.name,
          slug: categories.slug,
          iconName: categories.iconName,
          colorTheme: categories.colorTheme,
        },
      })
      .from(diseases)
      .innerJoin(categories, eq(diseases.categoryId, categories.id))
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(diseases.viewCount), diseases.name);

    // Log privacy-anonymous search query when user performs an intentional search
    const canLogAnalytics = req.dbUser ? req.dbUser.analyticsConsent : true;
    if (shouldLog && rawQuery.length >= 2 && canLogAnalytics) {
      try {
        await db.insert(searchLogs).values({
          query: rawQuery.slice(0, 100).toLowerCase(),
          categoryId: categoryFilterId ?? rows[0]?.category.id ?? null,
          diseaseId: rows[0]?.disease.id ?? null,
          resultCount: rows.length,
          source: 'search',
        });
      } catch (logErr) {
        console.error('Non-fatal search log error:', logErr);
      }
    }

    return res.json({
      diseases: rows.map((r) => serializeDisease(r.disease, r.category)),
      total: rows.length,
    });
  } catch (error) {
    console.error('Disease search failed:', error);
    return res.status(500).json({ error: 'Unable to search diseases right now.' });
  }
});

// Compare 2-3 diseases side-by-side
router.get('/diseases/compare', async (req, res) => {
  try {
    const rawSlugs = typeof req.query.slugs === 'string' ? req.query.slugs : '';
    const slugList = rawSlugs
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 3);

    if (slugList.length === 0) {
      return res.json({ diseases: [] });
    }

    const rows = await db
      .select({
        disease: diseases,
        category: {
          id: categories.id,
          name: categories.name,
          slug: categories.slug,
          iconName: categories.iconName,
          colorTheme: categories.colorTheme,
        },
      })
      .from(diseases)
      .innerJoin(categories, eq(diseases.categoryId, categories.id))
      .where(inArray(diseases.slug, slugList));

    const diseaseIds = rows.map((r) => r.disease.id);
    const symRows =
      diseaseIds.length > 0
        ? await db
            .select({
              diseaseId: diseaseSymptoms.diseaseId,
              frequency: diseaseSymptoms.frequency,
              symptomId: symptoms.id,
              name: symptoms.name,
              isUrgentFlag: symptoms.isUrgentFlag,
            })
            .from(diseaseSymptoms)
            .innerJoin(symptoms, eq(diseaseSymptoms.symptomId, symptoms.id))
            .where(inArray(diseaseSymptoms.diseaseId, diseaseIds))
        : [];

    const result = rows.map((r) => ({
      ...serializeDisease(r.disease, r.category),
      symptoms: symRows
        .filter((s) => s.diseaseId === r.disease.id)
        .map((s) => ({
          id: s.symptomId,
          name: s.name,
          frequency: s.frequency,
          isUrgentFlag: s.isUrgentFlag,
        })),
    }));

    return res.json({ diseases: result });
  } catch (error) {
    console.error('Compare diseases failed:', error);
    return res.status(500).json({ error: 'Unable to compare conditions right now.' });
  }
});

// Single disease full information page
router.get('/diseases/:slug', optionalAuth, async (req: AuthRequest, res) => {
  try {
    const slug = req.params.slug;
    const [row] = await db
      .select({
        disease: diseases,
        category: {
          id: categories.id,
          name: categories.name,
          slug: categories.slug,
          iconName: categories.iconName,
          colorTheme: categories.colorTheme,
        },
      })
      .from(diseases)
      .innerJoin(categories, eq(diseases.categoryId, categories.id))
      .where(eq(diseases.slug, slug))
      .limit(1);

    if (!row) {
      return res.status(404).json({ error: 'No disease found with that name.' });
    }

    const symRows = await db
      .select({
        id: symptoms.id,
        slug: symptoms.slug,
        name: symptoms.name,
        bodySystem: symptoms.bodySystem,
        simpleExplanation: symptoms.simpleExplanation,
        isUrgentFlag: symptoms.isUrgentFlag,
        frequency: diseaseSymptoms.frequency,
      })
      .from(diseaseSymptoms)
      .innerJoin(symptoms, eq(diseaseSymptoms.symptomId, symptoms.id))
      .where(eq(diseaseSymptoms.diseaseId, row.disease.id));

    const relatedRows = await db
      .select()
      .from(diseases)
      .where(and(eq(diseases.categoryId, row.disease.categoryId), sql`${diseases.id} != ${row.disease.id}`))
      .limit(3);

    // Increment view count & log anonymous view asynchronously (best-effort)
    try {
      await db
        .update(diseases)
        .set({ viewCount: sql`${diseases.viewCount} + 1` })
        .where(eq(diseases.id, row.disease.id));

      const canLogAnalytics = req.dbUser ? req.dbUser.analyticsConsent : true;
      if (canLogAnalytics) {
        await db.insert(searchLogs).values({
          query: row.disease.name.toLowerCase(),
          categoryId: row.category.id,
          diseaseId: row.disease.id,
          resultCount: 1,
          source: 'disease_view',
        });
      }

      if (req.dbUser) {
        await db
          .insert(recentlyViewed)
          .values({
            userId: req.dbUser.id,
            diseaseId: row.disease.id,
            viewedAt: new Date(),
          })
          .onConflictDoUpdate({
            target: [recentlyViewed.userId, recentlyViewed.diseaseId],
            set: { viewedAt: new Date() },
          });
      }
    } catch (trackErr) {
      console.error('Non-fatal tracking error:', trackErr);
    }

    return res.json({
      disease: {
        ...serializeDisease(row.disease, row.category),
        symptoms: symRows,
      },
      relatedDiseases: relatedRows.map((d) => serializeDisease(d, row.category)),
    });
  } catch (error) {
    console.error('Disease detail error:', error);
    return res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
});

// All symptoms list
router.get('/symptoms', async (_req, res) => {
  try {
    const rows = await db.select().from(symptoms).orderBy(symptoms.bodySystem, symptoms.name);
    return res.json({ symptoms: rows });
  } catch (error) {
    console.error('Symptoms list error:', error);
    return res.status(500).json({ error: 'Unable to load symptoms.' });
  }
});

// Educational Symptom Explorer
const exploreSchema = z.object({
  symptomIds: z.array(z.number().int().positive()).min(1, 'Please select at least one symptom.').max(12),
});

router.post('/symptoms/explore', optionalAuth, async (req: AuthRequest, res) => {
  const parsed = exploreSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Please select at least one symptom.' });
  }

  try {
    const selectedIds = parsed.data.symptomIds;

    const selectedSymptoms = await db
      .select()
      .from(symptoms)
      .where(inArray(symptoms.id, selectedIds));

    const urgentSymptoms = selectedSymptoms.filter((s) => s.isUrgentFlag);

    const links = await db
      .select({
        diseaseId: diseaseSymptoms.diseaseId,
        symptomId: diseaseSymptoms.symptomId,
        symptomName: symptoms.name,
        frequency: diseaseSymptoms.frequency,
      })
      .from(diseaseSymptoms)
      .innerJoin(symptoms, eq(diseaseSymptoms.symptomId, symptoms.id))
      .where(inArray(diseaseSymptoms.symptomId, selectedIds));

    const matchMap = new Map<number, { matchedSymptomNames: string[]; matchCount: number }>();
    for (const link of links) {
      const entry = matchMap.get(link.diseaseId) || { matchedSymptomNames: [], matchCount: 0 };
      if (!entry.matchedSymptomNames.includes(link.symptomName)) {
        entry.matchedSymptomNames.push(link.symptomName);
        entry.matchCount += 1;
      }
      matchMap.set(link.diseaseId, entry);
    }

    const matchedDiseaseIds = Array.from(matchMap.keys());
    let conditionsList: Array<ReturnType<typeof serializeDisease> & { matchedSymptoms: string[]; matchCount: number }> = [];

    if (matchedDiseaseIds.length > 0) {
      const rows = await db
        .select({
          disease: diseases,
          category: {
            id: categories.id,
            name: categories.name,
            slug: categories.slug,
            iconName: categories.iconName,
            colorTheme: categories.colorTheme,
          },
        })
        .from(diseases)
        .innerJoin(categories, eq(diseases.categoryId, categories.id))
        .where(inArray(diseases.id, matchedDiseaseIds));

      conditionsList = rows
        .map((r) => {
          const m = matchMap.get(r.disease.id)!;
          return {
            ...serializeDisease(r.disease, r.category),
            matchedSymptoms: m.matchedSymptomNames,
            matchCount: m.matchCount,
          };
        })
        .sort((a, b) => b.matchCount - a.matchCount || a.name.localeCompare(b.name));
    }

    // Privacy-anonymous aggregate logging
    const canLogAnalytics = req.dbUser ? req.dbUser.analyticsConsent : true;
    if (canLogAnalytics && selectedSymptoms.length > 0) {
      try {
        await db.insert(searchLogs).values({
          query: selectedSymptoms.map((s) => s.name).join(', ').slice(0, 120).toLowerCase(),
          categoryId: conditionsList[0]?.categoryId ?? null,
          diseaseId: conditionsList[0]?.id ?? null,
          resultCount: conditionsList.length,
          source: 'symptom_explorer',
        });
      } catch (logErr) {
        console.error('Non-fatal symptom log error:', logErr);
      }
    }

    return res.json({
      selectedSymptoms,
      hasUrgentSymptoms: urgentSymptoms.length > 0,
      urgentSymptoms,
      educationalConditions: conditionsList,
      disclaimer:
        'This explorer provides general health education only. It is not a medical diagnosis. Many everyday conditions share similar symptoms—please consult a qualified healthcare professional for personal guidance.',
    });
  } catch (error) {
    console.error('Symptom explorer error:', error);
    return res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
});

// Prevention & Health Tips
router.get('/prevention', async (req, res) => {
  try {
    const topic = typeof req.query.topic === 'string' ? req.query.topic.trim() : '';
    const rows = await db
      .select()
      .from(preventionTips)
      .where(topic && topic !== 'All' ? eq(preventionTips.topic, topic) : undefined)
      .orderBy(desc(preventionTips.isDailyHighlight), preventionTips.id);

    return res.json({
      tips: rows.map((t) => ({
        ...t,
        actionSteps: safeParseJsonArray<string>(t.actionSteps),
      })),
    });
  } catch (error) {
    console.error('Prevention tips error:', error);
    return res.status(500).json({ error: 'Unable to load prevention guides.' });
  }
});

// Health Education Articles
router.get('/articles', async (req, res) => {
  try {
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    const categorySlug = typeof req.query.category === 'string' ? req.query.category.trim() : '';

    let categoryFilterId: number | null = null;
    if (categorySlug && categorySlug !== 'all') {
      const [cat] = await db
        .select({ id: categories.id })
        .from(categories)
        .where(eq(categories.slug, categorySlug))
        .limit(1);
      if (cat) categoryFilterId = cat.id;
    }

    const conds = [];
    if (categoryFilterId !== null) {
      conds.push(eq(articles.categoryId, categoryFilterId));
    }
    if (q) {
      const pattern = `%${q}%`;
      conds.push(or(ilike(articles.title, pattern), ilike(articles.summary, pattern), ilike(articles.content, pattern)));
    }

    const rows = await db
      .select({
        id: articles.id,
        slug: articles.slug,
        categoryId: articles.categoryId,
        categoryName: categories.name,
        categorySlug: categories.slug,
        title: articles.title,
        summary: articles.summary,
        content: articles.content,
        authorName: articles.authorName,
        sourceName: articles.sourceName,
        readTimeMinutes: articles.readTimeMinutes,
        imageUrl: articles.imageUrl,
        isFeatured: articles.isFeatured,
        viewCount: articles.viewCount,
        publishedAt: articles.publishedAt,
      })
      .from(articles)
      .leftJoin(categories, eq(articles.categoryId, categories.id))
      .where(conds.length > 0 ? and(...conds) : undefined)
      .orderBy(desc(articles.isFeatured), desc(articles.publishedAt));

    return res.json({ articles: rows });
  } catch (error) {
    console.error('Articles error:', error);
    return res.status(500).json({ error: 'Unable to load health articles.' });
  }
});

router.get('/articles/:slug', async (req, res) => {
  try {
    const [row] = await db
      .select({
        id: articles.id,
        slug: articles.slug,
        categoryId: articles.categoryId,
        categoryName: categories.name,
        categorySlug: categories.slug,
        title: articles.title,
        summary: articles.summary,
        content: articles.content,
        authorName: articles.authorName,
        sourceName: articles.sourceName,
        readTimeMinutes: articles.readTimeMinutes,
        imageUrl: articles.imageUrl,
        isFeatured: articles.isFeatured,
        viewCount: articles.viewCount,
        publishedAt: articles.publishedAt,
      })
      .from(articles)
      .leftJoin(categories, eq(articles.categoryId, categories.id))
      .where(eq(articles.slug, req.params.slug))
      .limit(1);

    if (!row) {
      return res.status(404).json({ error: 'Article not found.' });
    }

    try {
      await db
        .update(articles)
        .set({ viewCount: sql`${articles.viewCount} + 1` })
        .where(eq(articles.id, row.id));
    } catch {
      // Non-fatal
    }

    return res.json({ article: row });
  } catch (error) {
    console.error('Single article error:', error);
    return res.status(500).json({ error: 'Unable to open this article.' });
  }
});

// Educational Resources (Guides, Videos, FAQs, Organizations)
router.get('/resources', async (req, res) => {
  try {
    const type = typeof req.query.type === 'string' ? req.query.type.trim() : '';
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';

    const conds = [];
    if (type && type !== 'all') {
      conds.push(eq(educationalResources.type, type));
    }
    if (q) {
      const pattern = `%${q}%`;
      conds.push(
        or(
          ilike(educationalResources.title, pattern),
          ilike(educationalResources.description, pattern),
          ilike(educationalResources.content, pattern)
        )
      );
    }

    const rows = await db
      .select()
      .from(educationalResources)
      .where(conds.length > 0 ? and(...conds) : undefined)
      .orderBy(educationalResources.type, educationalResources.id);

    return res.json({ resources: rows });
  } catch (error) {
    console.error('Resources error:', error);
    return res.status(500).json({ error: 'Unable to load educational resources.' });
  }
});

// Feedback & Contact submission
const feedbackSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name.').max(80),
  email: z.string().trim().email('Please enter a valid email address.').max(120),
  subject: z.string().trim().min(2, 'Please enter a short subject.').max(120),
  message: z.string().trim().min(10, 'Please share a few more details (at least 10 characters).').max(2000),
  type: z.enum(['feedback', 'contact']).default('feedback'),
  rating: z.number().int().min(1).max(5).nullable().optional(),
});

router.post('/feedback', feedbackLimiter, async (req, res) => {
  const parsed = feedbackSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Please enter your details.' });
  }

  try {
    await db.insert(feedbackMessages).values({
      name: parsed.data.name,
      email: parsed.data.email,
      subject: parsed.data.subject,
      message: parsed.data.message,
      type: parsed.data.type,
      rating: parsed.data.rating ?? null,
    });

    return res.status(201).json({
      message:
        parsed.data.type === 'contact'
          ? 'Thank you for contacting HealthLens. We have received your message.'
          : 'Thank you for your feedback. It helps us make HealthLens clearer for everyone.',
    });
  } catch (error) {
    console.error('Feedback error:', error);
    return res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
});

// HealthLens AI Assistant (Server-side Gemini API)
const assistantSchema = z.object({
  question: z.string().trim().min(2, 'Please enter a health education question.').max(600),
  contextTitle: z.string().trim().max(120).optional(),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string().max(1200),
      })
    )
    .max(8)
    .optional(),
});

router.post('/assistant/ask', aiLimiter, async (req, res) => {
  const parsed = assistantSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Please enter your question.' });
  }

  try {
    const result = await askHealthAssistant(
      parsed.data.question,
      parsed.data.history ?? [],
      parsed.data.contextTitle
    );

    if (!result.available) {
      return res.status(503).json({
        available: false,
        reply: result.reply,
      });
    }

    return res.json({
      available: true,
      mode: result.mode,
      reply: result.reply,
    });
  } catch (error) {
    console.error('HealthLens AI Assistant error:', error);
    return res.status(502).json({
      available: false,
      error: 'The HealthLens AI Assistant is temporarily unavailable. Please try again shortly or browse our disease guides.',
    });
  }
});

export default router;
