import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown } from 'lucide-react';
import type { FirstAidGuide } from '../shared/firstAid.ts';
import { FirstAidSteps } from './FirstAidSteps';

/** First aid for one condition. The most important guide starts open. */
export function DiseaseFirstAid({ guides }: { guides: FirstAidGuide[] }) {
  const [open, setOpen] = useState<string | null>(guides[0]?.id ?? null);
  const first = guides[0]?.id;
  useEffect(() => setOpen(first ?? null), [first]);

  return (
    <div className="space-y-3">
      {guides.map((g) => {
        const isOpen = open === g.id;
        return (
          <div key={g.id} className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <h3>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={`aid-${g.id}`}
                onClick={() => setOpen(isOpen ? null : g.id)}
                className="w-full min-h-14 flex items-center justify-between gap-3 px-5 py-4 text-left font-display text-lg font-bold text-ink dark:text-white cursor-pointer"
              >
                {g.title}
                <ChevronDown className={`w-5 h-5 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
              </button>
            </h3>
            {isOpen && (
              <div id={`aid-${g.id}`} className="px-5 pb-5">
                <FirstAidSteps guide={g} />
              </div>
            )}
          </div>
        );
      })}
      <p className="text-sm text-slate-500 dark:text-slate-400">First aid helps until a doctor or ambulance takes over. It does not replace treatment.</p>
      <Link to="/emergency" className="inline-flex items-center gap-1.5 font-semibold text-teal-700 dark:text-teal-300 hover:underline underline-offset-4">
        All first-aid guides <ArrowRight className="w-4 h-4" />
      </Link>
    </div>
  );
}
