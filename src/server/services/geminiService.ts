import { GoogleGenAI } from '@google/genai';

const SYSTEM_INSTRUCTION = `You are HealthLens AI Assistant, a calm, friendly, plain-English health education guide inside the HealthLens portal.

Core rules you MUST always follow:
1. Educational only: Explain common health terms, describe general disease prevention habits, help readers understand educational articles, and clarify what symptoms generally mean in everyday language.
2. NEVER diagnose: Never tell a user they have or probably have a specific disease. Never give diagnostic probabilities.
3. NEVER prescribe: Never recommend prescription dosages, change prescribed medications, or tell someone to stop taking a medication.
4. Emergency safety: If the user mentions severe chest pain, trouble breathing, sudden face drooping or weakness on one side, heavy uncontrolled bleeding, severe allergic swelling, fainting, or thoughts of self-harm, immediately and clearly advise calling local emergency services right away.
5. Simple English: Keep explanations warm, structured, and easy for everyone to understand. Whenever you use a medical term, explain it in plain words right next to it.
6. Concise formatting: Use short paragraphs and clear bullet points (under 220 words unless asked for more detail).
7. End with a gentle reminder when discussing health conditions that a qualified healthcare professional can provide personalized advice.`;

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

export interface AssistantMessage {
  role: 'user' | 'assistant';
  content: string;
}

export async function askHealthAssistant(
  question: string,
  history: AssistantMessage[] = [],
  contextTitle?: string
): Promise<{ reply: string; available: boolean }> {
  const ai = getGeminiClient();
  if (!ai) {
    return {
      available: false,
      reply:
        'HealthLens AI Assistant is currently resting because the AI service is not configured yet. You can continue exploring all disease guides, symptom tools, and prevention articles across HealthLens.',
    };
  }

  const trimmedHistory = history.slice(-6);
  const conversationText = trimmedHistory
    .map((m) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content}`)
    .join('\n\n');

  const promptParts: string[] = [];
  if (contextTitle) {
    promptParts.push(`Context: The user is currently reading "${contextTitle}" on HealthLens.`);
  }
  if (conversationText) {
    promptParts.push(`Recent conversation:\n${conversationText}`);
  }
  promptParts.push(`User's current question: ${question}`);

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: promptParts.join('\n\n'),
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
    },
  });

  const text = response.text?.trim();
  if (!text) {
    throw new Error('Empty response from HealthLens AI Assistant.');
  }

  return {
    available: true,
    reply: text,
  };
}
