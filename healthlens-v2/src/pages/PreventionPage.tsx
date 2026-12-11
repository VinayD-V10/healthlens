import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, ShieldPlus } from 'lucide-react';
import { api } from '../services/api';
import type { PreventionTip } from '../types/health';
import { SafeImage } from '../components/SafeImage';
import { MedicalDisclaimer } from '../components/MedicalDisclaimer';

const TOPICS = [
  'All',
  'Healthy Eating',
  'Daily Exercise',
  'Personal Hygiene',
  'Proper Sleep',
  'Vaccination Awareness',
  'Disease Prevention',
  'Seasonal Health',
  'Healthy Lifestyle',
];

export function PreventionPage() {
  const [tips, setTips] = useState<PreventionTip[]>([]);
  const [activeTopic, setActiveTopic] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});

  useEffect(() => {
    api
      .get<{ tips: PreventionTip[] }>('/prevention')
      .then((res) => setTips(res.data.tips))
      .catch(() => setError('Unable to load prevention guides right now.'))
      .finally(() => setLoading(false));
  }, []);

  const filteredTips = useMemo(() => {
    if (activeTopic === 'All') return tips;
    return tips.filter((t) => t.topic === activeTopic);
  }, [tips, activeTopic]);

  const toggleStep = (key: string) => {
    setCheckedSteps((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-ink dark:text-white">
          Prevention and Health Tips
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-3xl">
          Practical everyday habits for healthy eating, daily movement, hygiene, sleep, routine
          vaccinations, and seasonal care—written in simple, clear steps.
        </p>
      </div>

      {/* Topic Filter Bar */}
      <div className="flex flex-wrap gap-1.5">
        {TOPICS.map((topic) => (
          <button
            key={topic}
            type="button"
            onClick={() => setActiveTopic(topic)}
            className={`px-3.5 py-2 rounded-xl text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              activeTopic === topic
                ? 'bg-teal-600 text-white'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-teal-400'
            }`}
          >
            {topic}
          </button>
        ))}
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 text-sm text-rose-700 dark:text-rose-300">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-80 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 animate-pulse"
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredTips.map((tip) => (
            <article
              key={tip.id}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col"
            >
              {tip.imageUrl && (
                <div className="aspect-16/10 bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <SafeImage
                    src={tip.imageUrl}
                    alt={tip.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-medium text-teal-700 dark:text-teal-400">
                      {tip.topic}
                    </span>
                    <span>{tip.seasonTag}</span>
                  </div>
                  <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                    {tip.title}
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {tip.details}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <ShieldPlus className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                    <span>Daily Action Checklist (tap to track today)</span>
                  </p>
                  <ul className="space-y-2">
                    {tip.actionSteps.map((step, idx) => {
                      const key = `${tip.id}-${idx}`;
                      const done = Boolean(checkedSteps[key]);
                      return (
                        <li key={key}>
                          <button
                            type="button"
                            onClick={() => toggleStep(key)}
                            className="w-full text-left flex items-start gap-2.5 text-sm py-1 group cursor-pointer"
                          >
                            <CheckCircle2
                              className={`w-4 h-4 shrink-0 mt-0.5 transition-colors ${
                                done
                                  ? 'text-teal-600 dark:text-teal-400'
                                  : 'text-slate-300 dark:text-slate-600 group-hover:text-teal-500'
                              }`}
                            />
                            <span
                              className={
                                done
                                  ? 'line-through text-slate-400 dark:text-slate-500'
                                  : 'text-slate-700 dark:text-slate-200'
                              }
                            >
                              {step}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <MedicalDisclaimer />
    </div>
  );
}
