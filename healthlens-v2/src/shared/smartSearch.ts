/**
 * HealthLens smart search. Pure TypeScript: the browser and the server both use it.
 *
 * It understands whole sentences ("I keep sneezing and my eyes itch"), everyday words,
 * Hinglish ("pet dard", "saans phoolna"), and spelling mistakes ("diabetis").
 */
import { SYMPTOM_PHRASES } from './symptomPhrases.ts';

export interface SearchDoc {
  slug: string;
  name: string;
  aka: string;
  summary: string;
  introduction: string;
  causes: string[];
  symptoms: { slug: string; name: string; frequency?: string }[];
  /** Everyday conditions are shown a little higher than rare ones. */
  common?: boolean;
}

export interface SearchHit<T> {
  item: T;
  score: number;
  matchedSymptoms: string[];
}

export interface QueryInfo {
  tokens: string[];
  /** Words not already explained by a symptom. */
  rest: string[];
  symptomSlugs: string[];
  corrections: [from: string, to: string][];
}

const STOP = new Set(
  ('a an and are as at be been but by can could do does did for from get getting got had has have having he her hers him his how i if in into is it its just keep keeps know like lot me mine more most much my myself of off on one or our really she should since so some someone something that the their them then there these they this those to too very was we were what when where which who why will with would you your yours ' +
    'want wants need going go goes went come comes after before when while turn turning long life thing things mother father wife husband son daughter brother sister friend bed eat eating stairs flight morning evening afternoon ' +
    'please help tell feel feeling feels felt suffering suffer problem problems issue disease condition illness symptom symptoms cause causes treatment cure day days week weeks month time today yesterday always often sometimes also am bit kind sort ' +
    'mujhe mera meri mere hai hain ho raha rahi rahe hota hoti ka ki ke ko se mein me aur kya bahut bohot zyada wala wali hua hui gaya gayi kuch din')
    .split(/\s+/)
);

/** Small words that people drop or spell differently; ignored when matching phrases. */
const FILLER = new Set('a an the my in of is me mein main mai ka ki ke ko se hai ho hota and aur'.split(' '));

const NEGATIONS = new Set(['no', 'not', 'without', 'never', 'nahi', 'bina']);

export function stem(word: string): string {
  let w = word;
  if (!/^[a-z0-9]+$/.test(w) || w.length < 4) return w;
  if (w.endsWith('iness')) w = w.slice(0, -5);
  else if (w.endsWith('ness')) w = w.slice(0, -4);
  if (w.endsWith('ies') && w.length > 4) w = w.slice(0, -3);
  else if (w.endsWith('ing') && w.length > 5) w = w.slice(0, -3);
  else if (w.endsWith('ed') && w.length > 4) w = w.slice(0, -2);
  else if (w.endsWith('es') && w.length > 4) w = w.slice(0, -2);
  else if (w.endsWith('s') && !w.endsWith('ss') && w.length > 3) w = w.slice(0, -1);
  if ((w.endsWith('e') || w.endsWith('y')) && w.length > 3) w = w.slice(0, -1);
  if (w.length > 3 && w[w.length - 1] === w[w.length - 2]) w = w.slice(0, -1);
  // British and American spellings meet in the middle.
  return w.replace(/^oe/, 'e').replace(/aem/g, 'em').replace(/oea/g, 'ea').replace(/orrh/g, 'or').replace(/our$/, 'or');
}

export function words(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

const stems = (text: string) => words(text).map(stem);

/** Edit distance that counts a swapped pair of letters as one mistake. Stops early above `max`. */
function distance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev2: number[] = [];
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let best = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, prev2[j - 2] + 1);
      cur[j] = v;
      best = Math.min(best, v);
    }
    if (best > max) return max + 1;
    prev2 = prev;
    prev = cur;
  }
  return prev[b.length];
}

const PHRASES = Object.entries(SYMPTOM_PHRASES)
  .flatMap(([slug, phrases]) => phrases.map((p) => ({ slug, tokens: words(p).filter((w) => !FILLER.has(w)).map(stem) })))
  .sort((a, b) => b.tokens.length - a.tokens.length);

interface IndexedDoc<T> {
  item: T;
  common: boolean;
  name: Set<string>;
  aliases: string[][];
  aka: Set<string>;
  summary: Set<string>;
  body: Set<string>;
  symptoms: Map<string, { name: string; weight: number }>;
}

export interface SearchIndex<T> {
  docs: IndexedDoc<T>[];
  /** Words worth correcting a typo towards. */
  vocab: Map<string, number>;
  df: Map<string, number>;
  symptomDf: Map<string, number>;
}

const FREQ: Record<string, number> = { common: 10, severe: 7, occasional: 4.5 };

export function buildIndex<T>(items: T[], toDoc: (item: T) => SearchDoc): SearchIndex<T> {
  const df = new Map<string, number>();
  const symptomDf = new Map<string, number>();
  const vocab = new Map<string, number>();
  const learn = (w: string, n = 1) => w.length > 2 && vocab.set(w, (vocab.get(w) ?? 0) + n);

  const docs = items.map((item) => {
    const d = toDoc(item);
    const names = [d.name.replace(/\(.*?\)/g, ' '), ...Array.from(d.name.matchAll(/\((.*?)\)/g), (m) => m[1])];
    const akas = d.aka.split(',').map((a) => a.trim()).filter(Boolean);
    const name = new Set(stems(d.name));
    const aka = new Set(akas.flatMap(stems));
    const summary = new Set(stems(d.summary));
    const body = new Set(stems(`${d.introduction} ${d.causes.join(' ')}`));
    const symptoms = new Map(
      // Guides list their most typical symptoms first, so those count for more.
      d.symptoms.map((s, i) => [s.slug, { name: s.name, weight: (FREQ[s.frequency ?? 'common'] ?? 6) * (i === 0 ? 1.4 : i === 1 ? 1.15 : 1) }])
    );
    for (const w of new Set([...name, ...aka, ...summary, ...body])) df.set(w, (df.get(w) ?? 0) + 1);
    for (const w of [...name, ...aka]) learn(w, 3);
    for (const w of [...summary, ...body]) learn(w);
    for (const slug of symptoms.keys()) symptomDf.set(slug, (symptomDf.get(slug) ?? 0) + 1);
    return { item, common: Boolean(d.common), name, aka, aliases: [...names, ...akas].map(stems).filter((a) => a.length), summary, body, symptoms };
  });
  for (const p of PHRASES) for (const w of p.tokens) learn(w, 3);
  return { docs, vocab, df, symptomDf };
}

/** Turns free text into corrected words plus the symptoms it describes. */
export function understand<T>(index: SearchIndex<T>, query: string): QueryInfo {
  const corrections: [string, string][] = [];
  const raw = words(query).filter((w) => !FILLER.has(w)).slice(0, 60);
  const tokens = raw.map((word) => {
    const s = stem(word);
    if (STOP.has(word) || NEGATIONS.has(word) || index.vocab.has(s) || s.length < 4 || /\d/.test(s)) return s;
    const max = s.length >= 7 ? 2 : 1;
    let best = '';
    let bestD = max + 1;
    let bestN = 0;
    for (const [v, n] of index.vocab) {
      // A typo in the first letter is rare, so this avoids wild guesses.
      // Only names, other names and symptom words are worth guessing, and short words need care.
      if (n < 3 || v.length < 5 || v[0] !== s[0]) continue;
      const dist = distance(s, v, max);
      if (dist < bestD || (dist === bestD && dist <= max && n > bestN)) {
        best = v;
        bestD = dist;
        bestN = n;
      }
    }
    if (best && bestD <= max) {
      corrections.push([word, best]);
      return best;
    }
    return s;
  });

  // Longest phrases first, and each word is used once: "chest pain" wins over plain "pain".
  const used = new Array(tokens.length).fill(false);
  const symptomSlugs: string[] = [];
  const negated = new Set<number>();
  for (const { slug, tokens: phrase } of PHRASES) {
    const at: number[] = [];
    for (const p of phrase) {
      const i = tokens.findIndex((t, k) => t === p && !used[k] && !at.includes(k));
      if (i < 0) break;
      at.push(i);
    }
    if (at.length !== phrase.length) continue;
    // Words of one phrase should sit near each other.
    if (Math.max(...at) - Math.min(...at) > phrase.length + 3) continue;
    const first = Math.min(...at);
    const before = raw[first - 1];
    const isNegated = Boolean(before && NEGATIONS.has(before) && !phrase.some((p) => NEGATIONS.has(p)));
    at.forEach((i) => {
      used[i] = true;
      if (isNegated) negated.add(i);
    });
    if (!isNegated && !symptomSlugs.includes(slug)) symptomSlugs.push(slug);
  }

  const content = tokens.filter((t, i) => !negated.has(i) && !STOP.has(raw[i]) && !NEGATIONS.has(raw[i]) && t.length > 1);
  const rest = tokens.filter((t, i) => !used[i] && content.includes(t));
  return { tokens: Array.from(new Set(content)), rest: Array.from(new Set(rest)), symptomSlugs, corrections };
}

export function smartSearch<T>(index: SearchIndex<T>, query: string, extraTerms: string[] = []): { hits: SearchHit<T>[]; info: QueryInfo } {
  const info = understand(index, query);
  for (const term of extraTerms) {
    const more = understand(index, term);
    for (const s of more.symptomSlugs) if (!info.symptomSlugs.includes(s)) info.symptomSlugs.push(s);
    for (const t of more.tokens) if (!info.tokens.includes(t)) info.tokens.push(t);
    for (const t of more.rest) if (!info.rest.includes(t)) info.rest.push(t);
  }
  const total = Math.max(index.docs.length, 1);
  const idf = (w: string) => Math.log(1 + total / (index.df.get(w) ?? total)) / Math.log(1 + total);
  const symIdf = (s: string) => Math.log(1 + total / (index.symptomDf.get(s) ?? total)) / Math.log(1 + total);
  const wanted = new Set(info.tokens);

  const hits: SearchHit<T>[] = [];
  for (const doc of index.docs) {
    let score = 0;
    const matchedSymptoms: string[] = [];

    // 1. The query names this condition.
    let alias = 0;
    for (const a of doc.aliases) {
      const meaningful = a.filter((w) => !STOP.has(w));
      if (!meaningful.length || !meaningful.every((w) => wanted.has(w))) continue;
      const share = meaningful.length / Math.max(wanted.size, 1);
      const rarity = Math.max(...meaningful.map(idf));
      alias = Math.max(alias, 10 + 22 * share * Math.max(rarity, 0.4) + 4 * Math.min(meaningful.length, 3));
    }
    score += alias;

    // 2. The query describes its symptoms.
    for (const slug of info.symptomSlugs) {
      const s = doc.symptoms.get(slug);
      if (!s) continue;
      matchedSymptoms.push(s.name);
      score += s.weight * (0.5 + symIdf(slug));
    }
    if (info.symptomSlugs.length > 1) score *= 0.55 + 0.45 * (matchedSymptoms.length / info.symptomSlugs.length) + (alias ? 0.3 : 0);

    // 3. Words shared with the guide.
    for (const w of info.rest) {
      const r = idf(w);
      if (doc.name.has(w)) score += 6 * r;
      else if (doc.aka.has(w)) score += 4 * r;
      else if (doc.summary.has(w)) score += 2.2 * r;
      else if (doc.body.has(w)) score += 1 * r;
    }
    if (score <= 0) continue;
    if (doc.common) score *= 1.2;
    hits.push({ item: doc.item, score, matchedSymptoms });
  }

  hits.sort((a, b) => b.score - a.score);
  const top = hits[0]?.score ?? 0;
  // A condition named after the symptom scores very high; still show the others that cause that symptom.
  const symptomTop = Math.max(0, ...hits.filter((h) => h.matchedSymptoms.length).map((h) => h.score).slice(1));
  const keep = (h: SearchHit<T>) => h.score >= Math.max(1.2, top * 0.3) || (h.matchedSymptoms.length > 0 && h.score >= symptomTop * 0.4);
  return { hits: hits.filter(keep).slice(0, 40), info };
}
