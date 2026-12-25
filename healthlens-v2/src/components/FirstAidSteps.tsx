import { PhoneCall } from 'lucide-react';
import type { FirstAidGuide } from '../shared/firstAid.ts';

/** The steps of one first-aid guide. Used on the condition pages and the Emergency page. */
export function FirstAidSteps({ guide: g }: { guide: FirstAidGuide }) {
  const number = g.id === 'mental-health' ? '14416' : '112';
  return (
    <div className="space-y-4 text-slate-800 dark:text-slate-100">
      <p className="text-slate-600 dark:text-slate-300">
        <span className="font-semibold">When: </span>
        {g.spot}
      </p>
      {!g.calm && (
        <a href={`tel:${number}`} className="inline-flex items-center gap-2 h-12 px-5 rounded-xl bg-rose-700 text-white font-bold">
          <PhoneCall className="w-5 h-5" /> Call {number}
        </a>
      )}
      <ol className="space-y-3">
        {g.steps.map((s, i) => (
          <li key={s} className="flex gap-3 leading-relaxed">
            <span className="w-7 h-7 rounded-full bg-ink text-white dark:bg-teal-700 text-sm font-bold flex items-center justify-center shrink-0">{i + 1}</span>
            <span>{s}</span>
          </li>
        ))}
      </ol>
      <div className="rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-950 dark:text-rose-100 p-4">
        <p className="font-bold">{g.id === 'cpr' ? 'Remember' : 'Do not'}</p>
        <ul className="mt-2 space-y-1.5 list-disc pl-5 leading-relaxed">
          {g.avoid.map((a) => <li key={a}>{a}</li>)}
        </ul>
      </div>
    </div>
  );
}
