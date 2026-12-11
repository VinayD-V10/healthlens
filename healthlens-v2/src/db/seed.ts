import { sql } from 'drizzle-orm';
import { db } from './index.ts';
import {
  articles,
  categories,
  diseases,
  diseaseSymptoms,
  educationalResources,
  preventionTips,
  roles,
  symptoms,
} from './schema.ts';
import { SEED_CATEGORIES } from './seed-data/categories.ts';
import { SEED_SYMPTOMS } from './seed-data/symptoms.ts';
import { SEED_DISEASES } from './seed-data/diseases.ts';
import { SEED_ARTICLES, SEED_PREVENTION_TIPS, SEED_RESOURCES } from './seed-data/library.ts';

/**
 * Loads the HealthLens starter library the first time the database is empty.
 * Safe to call on every boot: it does nothing if categories already exist.
 */
export async function seedDatabase(force = false): Promise<void> {
  const [{ count }] = await db.select({ count: sql<number>`count(*)::int` }).from(categories);
  if (count > 0 && !force) return;

  console.log('[db] Loading HealthLens starter library…');

  await db
    .insert(roles)
    .values([
      { name: 'user', description: 'Standard HealthLens member with saved items and history.' },
      { name: 'admin', description: 'Full access to manage medical content, users, and analytics.' },
    ])
    .onConflictDoNothing();

  const catRows = await db
    .insert(categories)
    .values(SEED_CATEGORIES.map((c, i) => ({ ...c, displayOrder: i + 1 })))
    .onConflictDoNothing()
    .returning();
  const catBySlug = new Map(catRows.map((c) => [c.slug, c.id]));

  const symRows = await db.insert(symptoms).values(SEED_SYMPTOMS.map((s) => ({ ...s, isUrgentFlag: Boolean(s.isUrgentFlag) }))).onConflictDoNothing().returning();
  const symBySlug = new Map(symRows.map((s) => [s.slug, s.id]));

  for (const d of SEED_DISEASES) {
    const categoryId = catBySlug.get(d.category);
    if (!categoryId) throw new Error(`Seed: unknown category ${d.category} for ${d.slug}`);
    const [row] = await db
      .insert(diseases)
      .values({
        slug: d.slug,
        categoryId,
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
        isUrgentWarning: Boolean(d.isUrgentWarning),
        lastReviewedAt: '2026-12-01',
      })
      .onConflictDoNothing()
      .returning();
    if (!row) continue;

    const links = d.symptoms
      .map(([slug, frequency]) => {
        const symptomId = symBySlug.get(slug);
        if (!symptomId) throw new Error(`Seed: unknown symptom ${slug} for ${d.slug}`);
        return { diseaseId: row.id, symptomId, frequency };
      });
    if (links.length) await db.insert(diseaseSymptoms).values(links).onConflictDoNothing();
  }

  await db
    .insert(preventionTips)
    .values(SEED_PREVENTION_TIPS.map((t) => ({ ...t, actionSteps: JSON.stringify(t.actionSteps) })))
    .onConflictDoNothing();

  await db
    .insert(articles)
    .values(
      SEED_ARTICLES.map(({ category, ...a }) => ({
        ...a,
        categoryId: catBySlug.get(category) ?? null,
        authorName: 'HealthLens Editorial Team',
        sourceName: 'Reviewed against WHO & NHS guidance',
      }))
    )
    .onConflictDoNothing();

  await db.insert(educationalResources).values(SEED_RESOURCES);

  console.log(
    `[db] Starter library ready: ${SEED_CATEGORIES.length} categories, ${SEED_DISEASES.length} conditions, ${SEED_SYMPTOMS.length} symptoms, ${SEED_ARTICLES.length} articles.`
  );
}
