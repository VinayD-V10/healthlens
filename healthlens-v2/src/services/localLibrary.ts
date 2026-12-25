/**
 * The full HealthLens library, bundled with the website.
 * It answers the same requests as the server, so search, guides and first aid work
 * on a static host such as Vercel, and offline.
 */
import type { Article, Category, Disease, EducationalResource, PreventionTip, Symptom } from '../types/health';
import { SEED_ARTICLES, SEED_PREVENTION_TIPS, SEED_RESOURCES } from '../db/seed-data/library.ts';
import { AKA_BY_SLUG, ALL_CATEGORIES, ALL_DISEASES, ALL_SYMPTOMS, COMMON_SLUGS } from '../shared/library.ts';
import { buildIndex, smartSearch, type SearchIndex } from '../shared/smartSearch.ts';
import { answerFromHits } from '../shared/answer.ts';

const categories: Category[] = ALL_CATEGORIES.map((c, i) => ({
  ...c,
  id: i + 1,
  displayOrder: i + 1,
  diseaseCount: ALL_DISEASES.filter((d) => d.category === c.slug).length,
}));
const catBySlug = new Map(categories.map((c) => [c.slug, c]));

const symptoms: Symptom[] = ALL_SYMPTOMS.map((s, i) => ({ ...s, id: i + 1, isUrgentFlag: Boolean(s.isUrgentFlag) }));
const symBySlug = new Map(symptoms.map((s) => [s.slug, s]));

const diseases: Disease[] = ALL_DISEASES.map((d, i) => {
  const cat = catBySlug.get(d.category)!;
  return {
    id: i + 1,
    slug: d.slug,
    categoryId: cat.id,
    category: { id: cat.id, name: cat.name, slug: cat.slug, iconName: cat.iconName, colorTheme: cat.colorTheme },
    name: d.name,
    summary: d.summary,
    introduction: d.introduction,
    causes: d.causes,
    riskFactors: d.riskFactors,
    preventionMethods: d.preventionMethods,
    treatmentOverview: d.treatmentOverview,
    whenToSeeDoctor: d.whenToSeeDoctor,
    emergencySigns: d.emergencySigns,
    sources: d.sources,
    isUrgentWarning: Boolean(d.isUrgentWarning),
    viewCount: 0,
    lastReviewedAt: d.updatedAt,
    symptoms: d.symptoms.map(([slug, frequency]) => ({ ...symBySlug.get(slug)!, frequency })),
  };
});

const tips: PreventionTip[] = SEED_PREVENTION_TIPS.map((t, i) => ({ ...t, id: i + 1 }) as PreventionTip);
const articles: Article[] = SEED_ARTICLES.map(({ category, ...a }, i) => {
  const cat = catBySlug.get(category);
  return {
    ...a,
    id: i + 1,
    categoryId: cat?.id ?? null,
    categoryName: cat?.name ?? null,
    categorySlug: cat?.slug ?? null,
    authorName: 'HealthLens Editorial Team',
    sourceName: 'Based on public WHO and NHS guidance',
    publishedAt: '2026-12-01',
  } as Article;
});
const resources: EducationalResource[] = SEED_RESOURCES.map((r, i) => ({ ...r, id: i + 1 }) as EducationalResource);

let index: SearchIndex<Disease> | null = null;
const getIndex = () =>
  (index ??= buildIndex(diseases, (d) => ({
    slug: d.slug,
    name: d.name,
    aka: AKA_BY_SLUG[d.slug] ?? '',
    summary: d.summary,
    introduction: d.introduction,
    causes: d.causes,
    symptoms: d.symptoms ?? [],
    common: COMMON_SLUGS.has(d.slug),
  })));

function search(q: string, category: string, extra: string[]) {
  const { hits, info } = smartSearch(getIndex(), q, extra);
  const found = hits
    .filter((h) => !category || category === 'all' || h.item.category?.slug === category)
    .map((h) => ({ ...h.item, matchedSymptoms: h.matchedSymptoms }));
  return { diseases: found, total: found.length, understood: { symptomSlugs: info.symptomSlugs, corrections: info.corrections } };
}

export interface LocalReply {
  status: number;
  data: unknown;
}
const ok = (data: unknown): LocalReply => ({ status: 200, data });
const missing: LocalReply = { status: 404, data: { error: 'The requested information could not be found.' } };

/** Answers a library request, or returns null if it needs the server (accounts, feedback, admin). */
export function answerLocally(method: string, path: string, params: Record<string, unknown> = {}, body: Record<string, unknown> = {}): LocalReply | null {
  const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
  if (method === 'post') {
    if (path === '/symptoms/explore') {
      const ids = (body.symptomIds as number[]) ?? [];
      const selected = symptoms.filter((s) => ids.includes(s.id));
      const urgent = selected.filter((s) => s.isUrgentFlag);
      const conditions = diseases
        .map((d) => {
          const matched = (d.symptoms ?? []).filter((s) => ids.includes(s.id));
          return { ...d, matchedSymptoms: matched.map((s) => s.name), matchCount: matched.length };
        })
        .filter((d) => d.matchCount > 0)
        .sort((a, b) => b.matchCount - a.matchCount || Number(COMMON_SLUGS.has(b.slug)) - Number(COMMON_SLUGS.has(a.slug)) || a.name.localeCompare(b.name))
        .slice(0, 24);
      return ok({
        selectedSymptoms: selected,
        hasUrgentSymptoms: urgent.length > 0,
        urgentSymptoms: urgent,
        educationalConditions: conditions,
        disclaimer: 'This explorer gives general health education only. It is not a diagnosis. Many conditions share symptoms, so please see a qualified doctor.',
      });
    }
    if (path === '/assistant/ask') {
      const question = str(body.question);
      const { hits, info } = smartSearch(getIndex(), question);
      return ok({ available: true, mode: 'library', reply: answerFromHits(question, hits, info.symptomSlugs) });
    }
    return null;
  }
  if (method !== 'get') return null;

  if (path === '/home') {
    return ok({
      categories,
      recentDiseases: diseases.slice(0, 6),
      featuredArticles: [...articles].sort((a, b) => Number(b.isFeatured ?? 0) - Number(a.isFeatured ?? 0)).slice(0, 3),
      preventionHighlights: [...tips].sort((a, b) => Number(b.isDailyHighlight) - Number(a.isDailyHighlight)).slice(0, 4),
      counts: { diseaseCount: diseases.length, symptomCount: symptoms.length, articleCount: articles.length, categoryCount: categories.length },
    });
  }
  if (path === '/categories') return ok({ categories });
  if (path === '/symptoms') return ok({ symptoms: [...symptoms].sort((a, b) => a.bodySystem.localeCompare(b.bodySystem) || a.name.localeCompare(b.name)) });
  if (path === '/prevention') return ok({ tips });
  if (path === '/articles') return ok({ articles });
  if (path === '/resources') return ok({ resources });
  if (path === '/diseases') {
    const q = str(params.q);
    const cat = str(params.category);
    if (q) return ok(search(q, cat, str(params.also).split('|').filter(Boolean)));
    const list = cat && cat !== 'all' ? diseases.filter((d) => d.category?.slug === cat) : diseases;
    return ok({ diseases: list, total: list.length });
  }
  if (path === '/diseases/compare') {
    const slugs = str(params.slugs).split(',').map((s) => s.trim()).filter(Boolean).slice(0, 3);
    return ok({ diseases: slugs.map((s) => diseases.find((d) => d.slug === s)).filter(Boolean) });
  }
  const [, section, slug] = path.split('/');
  if (section === 'diseases' && slug) {
    const disease = diseases.find((d) => d.slug === slug);
    if (!disease) return missing;
    return ok({ disease, relatedDiseases: diseases.filter((d) => d.categoryId === disease.categoryId && d.id !== disease.id).slice(0, 3) });
  }
  if (section === 'categories' && slug) {
    const category = catBySlug.get(slug);
    return category ? ok({ category, diseases: diseases.filter((d) => d.categoryId === category.id) }) : missing;
  }
  if (section === 'articles' && slug) {
    const article = articles.find((a) => a.slug === slug);
    return article ? ok({ article }) : missing;
  }
  return null;
}
