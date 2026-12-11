import { ilike, or } from 'drizzle-orm';
import { db } from '../../db/index.ts';
import { diseases, symptoms } from '../../db/schema.ts';

/**
 * A small, rule-based "library assistant" used when Gemini is not configured or unavailable.
 * It never diagnoses — it points people to the most relevant HealthLens guides and
 * always flags emergency warning signs first.
 */

const EMERGENCY_PATTERNS: Array<[RegExp, string]> = [
  [/chest (pain|pressure|tight)/i, 'chest pain or pressure'],
  [/(can'?t|cannot|trouble|difficult(y)?|hard to) breath/i, 'trouble breathing'],
  [/face (droop|drop)|slurred speech|arm weak|one side.*(weak|numb)/i, 'possible stroke signs'],
  [/suicid|kill myself|self[- ]?harm|end my life|want to die/i, 'thoughts of self-harm'],
  [/unconscious|faint(ed|ing)|passed out|seizure|fit\b/i, 'fainting or seizures'],
  [/heavy bleeding|bleeding (a lot|heavily)|vomit(ing)? blood|coughing (up )?blood/i, 'serious bleeding'],
  [/(swollen|swelling).*(lips|tongue|throat)|anaphyla/i, 'a severe allergic reaction'],
];

const STOP_WORDS = new Set(
  'a an and are as at be but by can do does for from have how i if in is it me my of on or should the this to what when where which who why will with you your about get got feel feeling having there their they them was were been am im its also any some more most very much just like know tell please help explain mean means'.split(' ')
);

function keywords(question: string): string[] {
  return Array.from(
    new Set(
      question
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, ' ')
        .split(/\s+/)
        .filter((w) => w.length > 2 && !STOP_WORDS.has(w))
    )
  ).slice(0, 8);
}

function parseList(raw: string): string[] {
  try {
    const v = JSON.parse(raw);
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

export async function answerFromLibrary(question: string): Promise<string> {
  const emergency = EMERGENCY_PATTERNS.find(([re]) => re.test(question));
  const parts: string[] = [];

  if (emergency) {
    parts.push(
      `⚠️ You mentioned ${emergency[1]}. If this is happening now, please call your local emergency number straight away (112 in India and Europe, 911 in the US, 999 in the UK) or go to the nearest emergency department.${
        emergency[1] === 'thoughts of self-harm'
          ? ' You can also contact a crisis helpline — in India, Tele-MANAS is available 24/7 at 14416.'
          : ''
      }`
    );
  }

  const words = keywords(question);
  if (words.length === 0) {
    parts.push('Could you tell me a bit more? For example: "What causes high blood pressure?" or "How can I prevent dengue?"');
    return parts.join('\n\n');
  }

  // Score diseases by keyword hits in name (weighted), summary and linked symptom names.
  const conds = words.flatMap((w) => [ilike(diseases.name, `%${w}%`), ilike(diseases.summary, `%${w}%`), ilike(diseases.introduction, `%${w}%`)]);
  const rows = await db.select().from(diseases).where(or(...conds)).limit(40);
  const symRows = await db
    .select({ name: symptoms.name, explanation: symptoms.simpleExplanation })
    .from(symptoms)
    .where(or(...words.map((w) => ilike(symptoms.name, `%${w}%`))))
    .limit(3);

  const scored = rows
    .map((d) => {
      const name = d.name.toLowerCase();
      const text = `${d.summary} ${d.introduction}`.toLowerCase();
      let score = 0;
      for (const w of words) {
        if (name.includes(w)) score += 5;
        if (text.includes(w)) score += 1;
      }
      return { d, score };
    })
    .sort((a, b) => b.score - a.score);

  const top = scored[0]?.d;
  const q = question.toLowerCase();

  if (top && scored[0].score >= 3) {
    parts.push(`**${top.name}** — ${top.summary}`);
    if (/prevent|avoid|stop|protect|reduce risk/.test(q)) {
      parts.push('**Ways to lower your risk:**\n' + parseList(top.preventionMethods).slice(0, 5).map((s) => `• ${s}`).join('\n'));
    } else if (/cause|why|reason/.test(q)) {
      parts.push('**Common causes:**\n' + parseList(top.causes).slice(0, 4).map((s) => `• ${s}`).join('\n'));
    } else if (/treat|cure|medicine|medication|manage/.test(q)) {
      parts.push(`**Treatment in brief:** ${top.treatmentOverview}`);
    } else if (/doctor|when should|serious|danger|emergency/.test(q)) {
      parts.push(`**When to see a doctor:** ${top.whenToSeeDoctor}`);
      parts.push('**Get emergency help for:**\n' + parseList(top.emergencySigns).map((s) => `• ${s}`).join('\n'));
    } else {
      parts.push(top.introduction);
      parts.push(`**When to see a doctor:** ${top.whenToSeeDoctor}`);
    }
    parts.push(`Read the full guide: /diseases/${top.slug}`);
    const others = scored.slice(1, 3).filter((s) => s.score >= 3).map((s) => s.d.name);
    if (others.length) parts.push(`Related guides: ${others.join(', ')}.`);
  } else if (symRows.length) {
    parts.push(
      symRows.map((s) => `**${s.name}:** ${s.explanation}`).join('\n\n') +
        '\n\nTry the Symptom Explorer (/symptoms) to see which conditions commonly include these symptoms.'
    );
  } else {
    parts.push(
      'I could not find a HealthLens guide that matches that question yet. Try searching the disease library (/search) or browsing categories (/categories).'
    );
  }

  parts.push('_This is general health education, not a diagnosis. A qualified healthcare professional can give advice for your situation._');
  return parts.join('\n\n');
}
