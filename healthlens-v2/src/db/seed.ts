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
import { ALL_CATEGORIES as SEED_CATEGORIES, ALL_DISEASES as SEED_DISEASES, ALL_SYMPTOMS as SEED_SYMPTOMS, LIBRARY_VERSION } from '../shared/library.ts';
import { SEED_ARTICLES, SEED_PREVENTION_TIPS, SEED_RESOURCES } from './seed-data/library.ts';

/**
 * Loads the HealthLens library into an empty database, and adds new guides once when
 * LIBRARY_VERSION goes up. It never overwrites or deletes anything edited in the admin dashboard.
 */
export async function seedDatabase(force = false): Promise<void> {
  const [{ count }] = await db.select({ count: sql<number>`count(*)::int` }).from(categories);
  await db.execute(sql`create table if not exists library_meta (id integer primary key, version integer not null)`);
  const meta = (await db.execute(sql`select version from library_meta where id = 1`)) as unknown as { rows: Array<{ version: number }> };
  const isNew = count === 0;
  if (!isNew && !force && (meta.rows[0]?.version ?? 1) >= LIBRARY_VERSION) return;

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
  if (!isNew) catRows.splice(0, catRows.length, ...(await db.select().from(categories)));
  const catBySlug = new Map(catRows.map((c) => [c.slug, c.id]));

  const symRows = await db.insert(symptoms).values(SEED_SYMPTOMS.map((s) => ({ ...s, isUrgentFlag: Boolean(s.isUrgentFlag) }))).onConflictDoNothing().returning();
  if (!isNew) symRows.splice(0, symRows.length, ...(await db.select().from(symptoms)));
  const symBySlug = new Map(symRows.map((s) => [s.slug, s.id]));

  for (const d of SEED_DISEASES) {
    const categoryId = catBySlug.get(d.category);
    if (!categoryId) {
      if (!isNew) continue; // an admin removed this category
      throw new Error(`Seed: unknown category ${d.category} for ${d.slug}`);
    }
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
        lastReviewedAt: d.updatedAt,
      })
      .onConflictDoNothing()
      .returning();
    if (!row) continue;

    const links = d.symptoms
      .map(([slug, frequency]) => {
        const symptomId = symBySlug.get(slug);
        if (!symptomId) {
          if (!isNew) return null;
          throw new Error(`Seed: unknown symptom ${slug} for ${d.slug}`);
        }
        return { diseaseId: row.id, symptomId, frequency };
      })
      .filter((l) => l !== null);
    if (links.length) await db.insert(diseaseSymptoms).values(links).onConflictDoNothing();
  }

  await db.execute(sql`insert into library_meta (id, version) values (1, ${LIBRARY_VERSION}) on conflict (id) do update set version = excluded.version`);
  if (!isNew) {
    console.log('[db] Added new guides to the existing library.');
    return;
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
        sourceName: 'Based on public WHO and NHS guidance',
      }))
    )
    .onConflictDoNothing();

  await db.insert(educationalResources).values(SEED_RESOURCES);

  console.log(
    `[db] Starter library ready: ${SEED_CATEGORIES.length} categories, ${SEED_DISEASES.length} conditions, ${SEED_SYMPTOMS.length} symptoms, ${SEED_ARTICLES.length} articles.`
  );
}
