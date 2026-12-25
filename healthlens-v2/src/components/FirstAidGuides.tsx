import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronDown, PhoneCall, Search } from 'lucide-react';
import { FIRST_AID, findFirstAid } from '../shared/firstAid.ts';
import { SYMPTOM_PHRASES } from '../shared/symptomPhrases.ts';

/** Step-by-step first aid. The steps are part of the website itself, so they open without internet once it has loaded. */
export function FirstAidGuides() {
  const { hash } = useLocation();
  const [open, setOpen] = useState<string | null>(null);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    const id = hash.slice(1);
    if (!FIRST_AID.some((g) => g.id === id)) return;
    setFilter('');
    setOpen(id);
    const t = window.setTimeout(() => document.getElementById(id)?.scrollIntoView({ block: 'start' }), 60);
    return () => window.clearTimeout(t);
  }, [hash]);

  const shown = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (q.length < 2) return FIRST_AID;
    const slugs = Object.entries(SYMPTOM_PHRASES)
      .filter(([, phrases]) => phrases.some((p) => p.includes(q) || q.includes(p)))
      .map(([slug]) => slug);
    const smart = new Set(findFirstAid(q, slugs).map((g) => g.id));
    const found = FIRST_AID.filter((g) => smart.has(g.id) || `${g.title} ${g.spot}`.toLowerCase().includes(q));
    return found.length ? found : FIRST_AID;
  }, [filter]);

  return (
    <section aria-labelledby="first-aid-title">
      <h2 id="first-aid-title" className="font-display text-2xl sm:text-3xl font-bold text-ink dark:text-white">What to do until help arrives</h2>
      <p className="mt-2 text-slate-600 dark:text-slate-300 max-w-2xl">Call 112 or 108 first. Put the phone on speaker and follow the operator. Their advice comes before these steps.</p>
      <div className="relative mt-4 max-w-xl">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />
        <input
          type="search"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          aria-label="Find first-aid steps"
          placeholder="Find: snake bite, choking, behosh…"
          className="w-full h-12 pl-12 pr-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
        />
      </div>

      <div className="mt-5 grid md:grid-cols-2 gap-3 items-start">
        {shown.map((g) => {
          const isOpen = open === g.id;
          return (
            <article key={g.id} id={g.id} className="scroll-mt-28 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <h3>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`${g.id}-steps`}
                  onClick={() => setOpen(isOpen ? null : g.id)}
                  className="w-full min-h-14 flex items-center justify-between gap-3 px-5 py-4 text-left font-display text-lg font-bold text-ink dark:text-white cursor-pointer"
                >
                  {g.title}
                  <ChevronDown className={`w-5 h-5 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                </button>
              </h3>
              {isOpen && (
                <div id={`${g.id}-steps`} className="px-5 pb-5 space-y-4 text-slate-800 dark:text-slate-100">
                  <p className="text-slate-600 dark:text-slate-300">{g.spot}</p>
                  <a href={g.id === 'mental-health' ? 'tel:14416' : 'tel:112'} className="inline-flex items-center gap-2 h-12 px-5 rounded-xl bg-rose-700 text-white font-bold">
                    <PhoneCall className="w-5 h-5" /> Call {g.id === 'mental-health' ? '14416' : '112'}
                  </a>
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
                  {g.guide && (
                    <Link to={`/diseases/${g.guide}`} className="inline-block font-semibold text-teal-700 dark:text-teal-300 underline underline-offset-4">Read the full guide</Link>
                  )}
                </div>
              )}
            </article>
          );
        })}
      </div>
      <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
        Steps follow the AHA CPR (2025) and AHA/Red Cross First Aid (2024) guidelines, India’s Health Ministry snakebite guideline and WHO rabies advice. A first-aid course is the best way to prepare.
      </p>
    </section>
  );
}
