import { useState } from 'react';
import { CheckCircle2, HelpCircle, RotateCcw, XCircle } from 'lucide-react';
import { MedicalDisclaimer } from '../components/MedicalDisclaimer';

interface QuizQuestion {
  id: number;
  topic: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    topic: 'Heart Health',
    question: 'Why is high blood pressure often called a "silent" condition?',
    options: [
      'It only affects people during sleep',
      'Most people feel no clear symptoms for years without checking it',
      'It makes your heartbeat completely silent',
      'It only happens after age 75',
    ],
    correctIndex: 1,
    explanation:
      'High blood pressure rarely causes obvious warning signs early on. Routine blood pressure checks are the best way to catch it early and protect your heart and brain.',
  },
  {
    id: 2,
    topic: 'Emergency Awareness',
    question: 'In the stroke memory tool F.A.S.T., what does the "S" stand for?',
    options: [
      'Sleepiness',
      'Sudden stomach ache',
      'Speech difficulty (slurred or confused words)',
      'Sore throat',
    ],
    correctIndex: 2,
    explanation:
      'F.A.S.T. stands for Face drooping, Arm weakness, Speech difficulty, and Time to call emergency services immediately.',
  },
  {
    id: 3,
    topic: 'Personal Hygiene',
    question: 'How long should you scrub your hands with soap and water to effectively remove germs?',
    options: ['At least 5 seconds', 'At least 20 seconds', 'Only after touching soil', '2 minutes'],
    correctIndex: 1,
    explanation:
      'Washing hands thoroughly with soap and clean water for at least 20 seconds breaks down viruses and washes away everyday bacteria.',
  },
  {
    id: 4,
    topic: 'Nutrition',
    question: 'Which nutrient helps your body absorb iron much better from plant foods like lentils and spinach?',
    options: ['Vitamin C (such as lemon, orange, or bell peppers)', 'Extra table salt', 'Strong black tea during the meal', 'Refined white sugar'],
    correctIndex: 0,
    explanation:
      'Vitamin C pairs with plant-based iron to make it much easier for your digestive tract to absorb, while tea and coffee taken during meals can slow absorption.',
  },
  {
    id: 5,
    topic: 'Infectious Prevention',
    question: 'What is one of the most effective weekly habits to prevent dengue mosquitoes around your home?',
    options: [
      'Keeping windows closed permanently',
      'Emptying and scrubbing standing water in plant trays and open containers',
      'Taking antibiotics during rainy season',
      'Avoiding outdoor daylight completely',
    ],
    correctIndex: 1,
    explanation:
      'Aedes mosquitoes breed in small pools of clean standing water around homes. Tipping out and scrubbing containers weekly breaks their breeding cycle.',
  },
  {
    id: 6,
    topic: 'Metabolic Health',
    question: 'Which simple habit after a main meal helps muscles naturally use blood sugar more smoothly?',
    options: [
      'Lying down immediately',
      'A relaxed 10- to 15-minute walk',
      'Drinking a sweet soda',
      'Skipping water for 3 hours',
    ],
    correctIndex: 1,
    explanation:
      'Gentle walking after meals activates leg muscles to draw glucose from the bloodstream naturally, helping keep blood sugar steady.',
  },
];

export function QuizPage() {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const currentQ = QUIZ_QUESTIONS[currentIdx];

  const handleSelect = (idx: number) => {
    if (selectedOption !== null) return;
    setSelectedOption(idx);
    if (idx === currentQ.correctIndex) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNext = () => {
    if (currentIdx + 1 >= QUIZ_QUESTIONS.length) {
      setFinished(true);
    } else {
      setCurrentIdx((prev) => prev + 1);
      setSelectedOption(null);
    }
  };

  const handleRestart = () => {
    setCurrentIdx(0);
    setSelectedOption(null);
    setScore(0);
    setFinished(false);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="space-y-2">
        <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-ink dark:text-white">
          Health Awareness Quiz
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
          Test your everyday prevention and health awareness knowledge with instant plain-English
          explanations.
        </p>
      </div>

      {finished ? (
        <div className="p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center space-y-5">
          <div className="w-14 h-14 rounded-2xl bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 mx-auto flex items-center justify-center">
            <CheckCircle2 className="w-7 h-7" />
          </div>
          <div>
            <p className="text-xs font-semibold text-teal-700 dark:text-teal-400">
              Quiz Complete
            </p>
            <h2 className="font-display text-3xl font-bold text-slate-900 dark:text-white mt-1 tabular-nums">
              {score} / {QUIZ_QUESTIONS.length} Correct
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto">
              {score === QUIZ_QUESTIONS.length
                ? 'Excellent work—you have strong everyday health awareness habits.'
                : 'Great effort. Reviewing prevention tips and disease guides helps keep these life-saving habits fresh.'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleRestart}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Take Quiz Again</span>
          </button>
        </div>
      ) : (
        <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-6">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="font-medium text-teal-700 dark:text-teal-400">{currentQ.topic}</span>
            <span className="font-mono tabular-nums">
              Question {currentIdx + 1} of {QUIZ_QUESTIONS.length}
            </span>
          </div>

          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white leading-snug">
            {currentQ.question}
          </h2>

          <div className="space-y-2.5">
            {currentQ.options.map((opt, idx) => {
              const isChosen = selectedOption === idx;
              const isCorrect = idx === currentQ.correctIndex;
              let styleClass =
                'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 hover:border-teal-400 text-slate-800 dark:text-slate-100';
              if (selectedOption !== null) {
                if (isCorrect) {
                  styleClass =
                    'bg-teal-50 dark:bg-teal-950/50 border-teal-500 text-teal-900 dark:text-teal-200';
                } else if (isChosen && !isCorrect) {
                  styleClass =
                    'bg-rose-50 dark:bg-rose-950/40 border-rose-400 text-rose-900 dark:text-rose-200';
                } else {
                  styleClass =
                    'bg-slate-50/50 dark:bg-slate-800/30 border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-500';
                }
              }

              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSelect(idx)}
                  disabled={selectedOption !== null}
                  className={`w-full text-left p-4 rounded-xl border text-sm font-medium transition-colors flex items-center justify-between gap-3 cursor-pointer disabled:cursor-default ${styleClass}`}
                >
                  <span>{opt}</span>
                  {selectedOption !== null && isCorrect && (
                    <CheckCircle2 className="w-5 h-5 text-teal-600 dark:text-teal-400 shrink-0" />
                  )}
                  {selectedOption !== null && isChosen && !isCorrect && (
                    <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {selectedOption !== null && (
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-3">
              <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed flex items-start gap-2.5">
                <HelpCircle className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
                <span>{currentQ.explanation}</span>
              </p>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleNext}
                  className="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold cursor-pointer"
                >
                  {currentIdx + 1 >= QUIZ_QUESTIONS.length ? 'See Results' : 'Next Question'}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      <MedicalDisclaimer />
    </div>
  );
}
