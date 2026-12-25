import { eq } from 'drizzle-orm';
import { db } from '../../db/index.ts';
import { categories, diseases, diseaseSymptoms, symptoms } from '../../db/schema.ts';
import { AKA_BY_SLUG, COMMON_SLUGS } from '../../shared/library.ts';
import { buildIndex, smartSearch, type SearchIndex } from '../../shared/smartSearch.ts';

function parseList(raw: string): string[] {
  try {
    const v = JSON.parse(raw);
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

async function loadEntries() {
  const rows = await db
    .select({
      disease: diseases,
      category: { id: categories.id, name: categories.name, slug: categories.slug, iconName: categories.iconName, colorTheme: categories.colorTheme },
    })
    .from(diseases)
    .innerJoin(categories, eq(diseases.categoryId, categories.id));
  const links = await db
    .select({ diseaseId: diseaseSymptoms.diseaseId, slug: symptoms.slug, name: symptoms.name, frequency: diseaseSymptoms.frequency })
    .from(diseaseSymptoms)
    .innerJoin(symptoms, eq(diseaseSymptoms.symptomId, symptoms.id));
  const byDisease = new Map<number, { slug: string; name: string; frequency: string }[]>();
  for (const { diseaseId, ...s } of links) {
    const list = byDisease.get(diseaseId) ?? [];
    list.push(s);
    byDisease.set(diseaseId, list);
  }
  return rows.map((r) => ({
    ...r,
    doc: {
      slug: r.disease.slug,
      name: r.disease.name,
      aka: AKA_BY_SLUG[r.disease.slug] ?? '',
      summary: r.disease.summary,
      introduction: r.disease.introduction,
      causes: parseList(r.disease.causes),
      preventionMethods: parseList(r.disease.preventionMethods),
      treatmentOverview: r.disease.treatmentOverview,
      whenToSeeDoctor: r.disease.whenToSeeDoctor,
      emergencySigns: parseList(r.disease.emergencySigns),
      symptoms: byDisease.get(r.disease.id) ?? [],
      common: COMMON_SLUGS.has(r.disease.slug),
    },
  }));
}

type Entry = Awaited<ReturnType<typeof loadEntries>>[number];
let cache: { at: number; index: SearchIndex<Entry> } | null = null;

/** Smart search over the live database. The index refreshes every 30 seconds, so admin edits appear quickly. */
export async function findDiseases(query: string, extraTerms: string[] = []) {
  if (!cache || Date.now() - cache.at > 30_000) {
    cache = { at: Date.now(), index: buildIndex(await loadEntries(), (e) => e.doc) };
  }
  return smartSearch(cache.index, query, extraTerms);
}
