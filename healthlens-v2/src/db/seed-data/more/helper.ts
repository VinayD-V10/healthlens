import type { SeedDisease, SymptomLink } from '../diseases.ts';

/**
 * Short record used by the extended library. List fields are separated with ";".
 * Symptoms are slugs separated with spaces; "?" marks an occasional one and "!" a severe one.
 */
export interface Rec {
  slug: string;
  name: string;
  /** Other names, everyday words and Hinglish. Used by search only. */
  aka: string;
  sum: string;
  about: string;
  why: string;
  risk: string;
  avoid: string;
  care: string;
  see: string;
  sos: string;
  sym: string;
  urgent?: boolean;
}

export type ExtendedDisease = SeedDisease & { aka: string };

const list = (v: string) => v.split(';').map((x) => x.trim()).filter(Boolean);

function link(token: string): SymptomLink {
  if (token.endsWith('?')) return [token.slice(0, -1), 'occasional'];
  if (token.endsWith('!')) return [token.slice(0, -1), 'severe'];
  return [token, 'common'];
}

export function build(category: string, records: Rec[]): ExtendedDisease[] {
  return records.map((r) => {
    const plain = r.name.replace(/\s*\(.*?\)\s*/g, ' ').trim();
    return {
      slug: r.slug,
      category,
      name: r.name,
      summary: r.sum,
      introduction: r.about,
      causes: list(r.why),
      riskFactors: list(r.risk),
      preventionMethods: list(r.avoid),
      treatmentOverview: r.care,
      whenToSeeDoctor: r.see,
      emergencySigns: list(r.sos),
      // Look-up links, so they keep working when the page addresses change.
      sources: [
        { name: `Look up on MedlinePlus (US NIH): ${plain}`, url: `https://vsearch.nlm.nih.gov/vivisimo/cgi-bin/query-meta?v%3Aproject=medlineplus&query=${encodeURIComponent(plain)}` },
        { name: `Look up on NHS (UK): ${plain}`, url: `https://www.nhs.uk/search/results?q=${encodeURIComponent(plain)}` },
      ],
      isUrgentWarning: Boolean(r.urgent),
      symptoms: r.sym.split(/\s+/).filter(Boolean).map(link),
      aka: r.aka,
    };
  });
}
