import { Link } from 'react-router-dom';
import { ArrowRight, PhoneCall } from 'lucide-react';
import type { FirstAidGuide } from '../shared/firstAid.ts';

/** Shown above search results when the words may describe an emergency. */
export function EmergencyBanner({ guides }: { guides: FirstAidGuide[] }) {
  if (!guides.length) return null;
  const crisis = guides[0].id === 'mental-health';
  const number = crisis ? '14416' : '112';
  return (
    <section role="alert" className="rounded-2xl bg-rose-700 text-white p-5 sm:p-6 space-y-4">
      <div>
        <h2 className="font-display text-xl sm:text-2xl font-bold">
          {crisis ? 'You don’t have to face this alone' : 'This could be an emergency'}
        </h2>
        <p className="mt-1.5 leading-relaxed">
          {crisis
            ? 'If you might act on these thoughts, talk to someone now. Tele-MANAS is free, day and night. If you are in danger, call 112.'
            : 'If it is happening now or is severe, call for help first. Then follow the first-aid steps while you wait.'}
        </p>
      </div>
      <div className="flex flex-wrap gap-2.5">
        <a href={`tel:${number}`} className="inline-flex items-center gap-2 h-12 px-5 rounded-xl bg-white text-rose-800 font-bold">
          <PhoneCall className="w-5 h-5" /> Call {number}
        </a>
        {guides.map((g) => (
          <Link key={g.id} to={`/emergency#${g.id}`} className="inline-flex items-center gap-2 h-12 px-4 rounded-xl border border-white/60 font-semibold hover:bg-white/10">
            {crisis ? 'What to do now' : g.title} <ArrowRight className="w-4 h-4" />
          </Link>
        ))}
      </div>
    </section>
  );
}
