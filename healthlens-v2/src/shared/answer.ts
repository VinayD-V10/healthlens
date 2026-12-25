import type { SearchHit } from './smartSearch.ts';
import { findFirstAid } from './firstAid.ts';
import { firstAidFor } from './diseaseFirstAid.ts';

/** The parts of a guide that the library assistant quotes from. */
export interface AnswerDoc {
  slug: string;
  name: string;
  summary: string;
  introduction: string;
  causes: string[];
  preventionMethods: string[];
  treatmentOverview: string;
  whenToSeeDoctor: string;
  emergencySigns: string[];
}

const bullets = (items: string[]) => items.map((s) => `• ${s}`).join('\n');

/** Answers from the HealthLens library when no AI key is set or the AI is unavailable. It never diagnoses. */
export function answerFromHits(question: string, hits: SearchHit<AnswerDoc>[], symptomSlugs: string[]): string {
  const parts: string[] = [];
  const aid = findFirstAid(question, symptomSlugs);

  if (aid[0]?.id === 'mental-health') {
    return [
      'I’m really glad you wrote this. If you might act on these thoughts, or are in danger, please call **112** now, or **Tele-MANAS on 14416**. It is free and open day and night in India.',
      'Please tell someone you trust, and stay with another person if you can. You do not have to handle this alone.',
    ].join('\n\n');
  }
  if (aid.length) {
    const g = aid[0];
    parts.push(`⚠️ **This can be an emergency: ${g.title}.** If it is happening now, call 112 or 108.`);
    parts.push(g.steps.slice(0, 4).map((s, i) => `${i + 1}. ${s}`).join('\n'));
    parts.push('See all steps: /emergency');
  }

  const top = hits[0]?.item;
  const q = question.toLowerCase();
  const asksAboutSymptoms = symptomSlugs.length > 0 && !/what is|kya hai|meaning|mean\b/.test(q);

  if (!top) {
    if (!aid.length) parts.push('I could not match that to a guide. Try naming the main symptom, how long it has lasted, and the part of the body.');
  } else if (/first[- ]?aid|what (to|should i|do i|can i) do|kya kar|pratham/.test(q) && !aid.length) {
    const g = firstAidFor(top.slug)[0];
    parts.push(`**First aid: ${g.title}**`, g.steps.map((s, i) => `${i + 1}. ${s}`).join('\n'), `**Do not:**\n${bullets(g.avoid)}`, `Full guide: /diseases/${top.slug}`);
  } else if (/prevent|avoid|protect|reduce risk|bachav/.test(q)) {
    parts.push(`**Lowering your risk of ${top.name}**`, bullets(top.preventionMethods.slice(0, 5)), `Full guide: /diseases/${top.slug}`);
  } else if (/treat|cure|medicine|medication|manage|ilaj|dawa/.test(q)) {
    parts.push(`**Treatment of ${top.name}, in brief:** ${top.treatmentOverview}`, `**When to see a doctor:** ${top.whenToSeeDoctor}`, `Full guide: /diseases/${top.slug}`);
  } else if (/\bwhy\b|\bcauses?\b|reason|kyu/.test(q) && !asksAboutSymptoms) {
    parts.push(`**Common causes of ${top.name}**`, bullets(top.causes.slice(0, 4)), `Full guide: /diseases/${top.slug}`);
  } else if (asksAboutSymptoms) {
    parts.push('**Conditions that commonly include what you describe:**', hits.slice(0, 4).map((h) => `• ${h.item.name} — /diseases/${h.item.slug}`).join('\n'));
    parts.push(`**When to see a doctor (from the first guide):** ${top.whenToSeeDoctor}`, '**Get emergency help for:**', bullets(top.emergencySigns.slice(0, 4)));
  } else {
    parts.push(`**${top.name}** — ${top.summary}`, top.introduction, `**When to see a doctor:** ${top.whenToSeeDoctor}`, `Full guide: /diseases/${top.slug}`);
  }
  parts.push('_This is general education, not a diagnosis. Many conditions share symptoms, so please check with a doctor._');
  return parts.join('\n\n');
}
