import { findDiseases } from './librarySearch.ts';
import { answerFromHits } from '../../shared/answer.ts';

/** Answers from the HealthLens library when Gemini is not configured or unavailable. */
export async function answerFromLibrary(question: string): Promise<string> {
  const { hits, info } = await findDiseases(question);
  return answerFromHits(
    question,
    hits.map((h) => ({ ...h, item: h.item.doc })),
    info.symptomSlugs
  );
}
