import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpenText,
  Bot,
  CheckCircle2,
  Clock,
  Eye,
  HeartPulse,
  Leaf,
  Stethoscope,
  TriangleAlert,
} from 'lucide-react';
import { api } from '../services/api';
import type { Article, Category, Disease, PreventionTip } from '../types/health';
import { CategoryIcon } from '../components/CategoryIcon';
import { LiveSearch } from '../components/LiveSearch';
import { SafeImage } from '../components/SafeImage';

interface HomeData {
  categories: Category[];
  recentDiseases: Disease[];
  featuredArticles: Article[];
  preventionHighlights: PreventionTip[];
  counts: { diseaseCount: number; symptomCount: number; articleCount: number; categoryCount: number };
}

const TRY_SEARCHES = [
  { label: 'Dengue', q: 'dengue' },
  { label: 'High blood pressure', q: 'blood pressure' },
  { label: 'Fever', q: 'fever' },
  { label: 'Diabetes', q: 'diabetes' },
  { label: 'Migraine', q: 'migraine' },
];

const BE_FAST = [
  { letter: 'B', word: 'Balance', text: 'Sudden loss of balance or coordination' },
  { letter: 'E', word: 'Eyes', text: 'Sudden blurred, double or lost vision' },
  { letter: 'F', word: 'Face', text: 'One side of the face droops when smiling' },
  { letter: 'A', word: 'Arms', text: 'One arm drifts down or feels weak' },
  { letter: 'S', word: 'Speech', text: 'Slurred, strange or no speech' },
  { letter: 'T', word: 'Time', text: 'Call 112 now and note the time' },
];

const HERO_IMG = '/src/assets/images/hero_health_portal_1796463096094.jpg';

export function HomePage() {
  const [data, setData] = useState<HomeData | null>(null);
  const [allDiseases, setAllDiseases] = useState<Disease[]>([]);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([api.get<HomeData>('/home'), api.get<{ diseases: Disease[] }>('/diseases')])
      .then(([home, list]) => {
        if (!active) return;
        setData(home.data);
        setAllDiseases(list.data.diseases);
      })
      .catch(() => active && setError(true));
    return () => {
      active = false;
    };
  }, []);

  const byCategory = useMemo(() => {
    const map = new Map<number, Disease[]>();
    for (const d of allDiseases) {
      const arr = map.get(d.categoryId) ?? [];
      arr.push(d);
      map.set(d.categoryId, arr);
    }
    return map;
  }, [allDiseases]);

  const mostRead = allDiseases.slice(0, 5);
  const tip = data?.preventionHighlights?.[0];
  const [leadArticle, ...otherArticles] = data?.featuredArticles ?? [];

  return (
    <div>
      {/* ───────────── Hero ───────────── */}
      <section className="relative bg-ink text-white overflow-hidden focus-within:overflow-visible focus-within:z-20">
        <div className="absolute inset-0 grid-paper" aria-hidden="true" />
        <div className="relative container-page pt-14 pb-20 sm:pt-20 sm:pb-28 grid lg:grid-cols-[1.15fr_0.85fr] gap-12 items-center">
          <div className="max-w-2xl">
            <h1 className="font-display font-bold text-[2.6rem] leading-[1.02] sm:text-6xl lg:text-[4.4rem] tracking-[-0.03em] animate-rise">
              Health, explained plainly.
            </h1>
            <p className="mt-6 text-lg sm:text-xl text-white/75 leading-relaxed max-w-xl animate-rise [animation-delay:90ms]">
              Clear guides to {data?.counts.diseaseCount ?? 'common'} conditions — what causes them, what to watch
              for, and when to see a doctor. No jargon, no scare stories.
            </p>
            <div className="relative z-30 mt-9 animate-rise [animation-delay:180ms]">
              <LiveSearch variant="hero" />
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-2 text-sm animate-rise [animation-delay:260ms]">
              <span className="text-white/60 mr-1">Try</span>
              {TRY_SEARCHES.map((s) => (
                <Link
                  key={s.q}
                  to={`/search?q=${encodeURIComponent(s.q)}`}
                  className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white/90 transition-colors"
                >
                  {s.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="relative hidden lg:block animate-rise [animation-delay:200ms]">
            <div className="rounded-[2rem] overflow-hidden ring-1 ring-white/15 aspect-[4/5]">
              <SafeImage src={HERO_IMG} alt="A doctor talking with a patient in a bright clinic" className="w-full h-full object-cover" />
            </div>
            {tip && (
              <Link
                to="/prevention"
                className="absolute -left-6 -bottom-6 w-72 rounded-2xl bg-white text-ink p-5 shadow-2xl hover:-translate-y-0.5 transition-transform"
              >
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700">
                  <Leaf className="w-4 h-4" /> Today’s habit
                </span>
                <span className="block mt-1.5 font-display text-lg font-bold leading-snug">{tip.title}</span>
                <span className="block mt-1 text-sm text-slate-600 line-clamp-2">{tip.summary}</span>
              </Link>
            )}
          </div>
        </div>

        {/* The one animated moment: a heartbeat line drawing across the base of the hero */}
        <svg
          className="hidden sm:block absolute bottom-12 left-0 w-full h-16 text-turmeric/60"
          viewBox="0 0 1200 60"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M0 40 H470 l14 -4 l10 4 h22 l12 -30 l16 52 l12 -34 l9 12 h28 l12 -4 l10 4 H1200"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
            className="hl-ecg"
          />
        </svg>
        <style>{`
          .hl-ecg { stroke-dasharray: 1400; stroke-dashoffset: 1400; animation: hl-draw 2.2s 0.4s cubic-bezier(.6,.1,.2,1) forwards; }
          @keyframes hl-draw { to { stroke-dashoffset: 0; } }
          @media (prefers-reduced-motion: reduce) { .hl-ecg { stroke-dashoffset: 0; animation: none; } }
        `}</style>
      </section>

      {error && (
        <div className="container-page mt-8">
          <p className="rounded-xl border border-red-200 bg-red-50 text-red-800 px-4 py-3">
            The health library could not be loaded. Check your internet connection, then refresh the page.
          </p>
        </div>
      )}

      {/* ───────────── Three ways in ───────────── */}
      <section className="container-page -mt-10 relative z-10">
        <div className="grid md:grid-cols-3 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-[0_20px_60px_-30px_rgb(14_42_51/0.45)] divide-y md:divide-y-0 md:divide-x divide-slate-200 dark:divide-slate-800 overflow-hidden">
          {[
            { to: '/categories', icon: BookOpenText, title: 'I know the condition', text: 'Browse guides by body system, from asthma to typhoid.', tone: 'text-teal-700 bg-teal-50 dark:bg-teal-950/60 dark:text-teal-300' },
            { to: '/symptoms', icon: Stethoscope, title: 'I have symptoms', text: 'Pick what you feel and see which conditions commonly include them.', tone: 'text-ink bg-turmeric-soft dark:bg-amber-950/40 dark:text-turmeric' },
            { to: '/prevention', icon: HeartPulse, title: 'I want to stay well', text: 'Small daily habits for food, sleep, movement and hygiene.', tone: 'text-rose-700 bg-rose-50 dark:bg-rose-950/40 dark:text-rose-300' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.to} to={item.to} className="group flex gap-4 p-6 sm:p-7 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                <span className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${item.tone}`}>
                  <Icon className="w-6 h-6" />
                </span>
                <span>
                  <span className="flex items-center gap-2 font-display text-xl font-bold text-ink dark:text-white">
                    {item.title}
                    <ArrowRight className="w-5 h-5 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                  </span>
                  <span className="block mt-1 text-slate-600 dark:text-slate-300">{item.text}</span>
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* ───────────── Body systems ───────────── */}
      <section className="container-page mt-20">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-ink dark:text-white">Browse by body system</h2>
            <p className="mt-2 text-slate-600 dark:text-slate-300 max-w-xl">
              Every guide follows the same shape: what it is, causes, symptoms, prevention, treatment, and the warning signs
              that need urgent care.
            </p>
          </div>
          <Link to="/categories" className="font-semibold text-teal-700 dark:text-teal-300 hover:underline underline-offset-4">
            See all conditions
          </Link>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-px bg-slate-200 dark:bg-slate-800 rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800">
          {(data?.categories ?? Array.from({ length: 14 }, () => null)).map((cat, i) =>
            cat ? (
              <div key={cat.id} className="bg-white dark:bg-slate-900 p-6 flex flex-col">
                <Link to={`/categories/${cat.slug}`} className="group flex items-start gap-3">
                  <CategoryIcon iconName={cat.iconName} colorTheme={cat.colorTheme} size="lg" />
                  <span className="flex-1">
                    <span className="block font-display text-lg font-bold leading-tight text-ink dark:text-white group-hover:text-teal-700 dark:group-hover:text-teal-300">
                      {cat.name}
                    </span>
                    <span className="text-sm text-slate-500 dark:text-slate-400">
                      {cat.diseaseCount} {cat.diseaseCount === 1 ? 'guide' : 'guides'}
                    </span>
                  </span>
                </Link>
                <ul className="mt-4 space-y-1.5 text-[0.95rem]">
                  {(byCategory.get(cat.id) ?? []).slice(0, 3).map((d) => (
                    <li key={d.id}>
                      <Link
                        to={`/diseases/${d.slug}`}
                        className="text-slate-700 dark:text-slate-300 hover:text-teal-700 dark:hover:text-teal-300 hover:underline underline-offset-4 line-clamp-1"
                      >
                        {d.name.replace(/\s*\(.*\)$/, '')}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <div key={i} className="bg-white dark:bg-slate-900 p-6 h-48 animate-pulse" />
            )
          )}
        </div>
      </section>

      {/* ───────────── BE FAST ───────────── */}
      <section className="container-page mt-20">
        <div className="rounded-3xl bg-[#fff4f5] dark:bg-red-950/25 border border-red-200/70 dark:border-red-900/50 p-6 sm:p-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-xl">
              <p className="inline-flex items-center gap-2 text-alert font-semibold">
                <TriangleAlert className="w-5 h-5" /> Could it be a stroke?
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-ink dark:text-white">Remember BE FAST</h2>
              <p className="mt-2 text-slate-700 dark:text-slate-300">
                Stroke treatment works best in the first few hours. If you notice any of these, call emergency services
                straight away — do not wait to see if it passes.
              </p>
            </div>
            <a href="tel:112" className="inline-flex items-center gap-2 h-12 px-6 rounded-xl bg-alert text-white font-semibold hover:bg-red-700">
              Call 112
            </a>
          </div>
          <ol className="mt-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {BE_FAST.map((s) => (
              <li key={s.letter} className="rounded-2xl bg-white dark:bg-slate-900 p-4 border border-red-100 dark:border-red-900/40">
                <span className="font-display text-5xl font-extrabold text-alert leading-none">{s.letter}</span>
                <span className="block mt-2 font-semibold text-ink dark:text-white">{s.word}</span>
                <span className="block mt-0.5 text-sm text-slate-600 dark:text-slate-300">{s.text}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ───────────── Most read + today's habit ───────────── */}
      <section className="container-page mt-20 grid lg:grid-cols-[1.5fr_1fr] gap-8">
        <div>
          <div className="flex items-end justify-between gap-4 mb-5">
            <h2 className="font-display text-3xl font-bold text-ink dark:text-white">Start with these guides</h2>
            <Link to="/search" className="font-semibold text-teal-700 dark:text-teal-300 hover:underline underline-offset-4">
              Search all
            </Link>
          </div>
          <ul className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
            {mostRead.map((d) => (
              <li key={d.id}>
                <Link to={`/diseases/${d.slug}`} className="group flex items-center gap-4 p-5 hover:bg-slate-50 dark:hover:bg-slate-800/50 first:rounded-t-3xl last:rounded-b-3xl">
                  <CategoryIcon iconName={d.category?.iconName} colorTheme={d.category?.colorTheme} />
                  <span className="flex-1 min-w-0">
                    <span className="flex items-center gap-2">
                      <span className="font-display text-lg font-bold text-ink dark:text-white group-hover:text-teal-700 dark:group-hover:text-teal-300">
                        {d.name}
                      </span>
                      {d.isUrgentWarning && (
                        <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-red-50 text-alert dark:bg-red-950/50">Know the danger signs</span>
                      )}
                    </span>
                    <span className="block text-slate-600 dark:text-slate-400 line-clamp-1">{d.summary}</span>
                  </span>
                  <ArrowRight className="w-5 h-5 text-slate-300 group-hover:text-teal-600 shrink-0" />
                </Link>
              </li>
            ))}
            {mostRead.length === 0 && Array.from({ length: 5 }).map((_, i) => <li key={i} className="h-20 animate-pulse" />)}
          </ul>
        </div>

        {tip && (
          <div className="self-start rounded-3xl bg-turmeric-soft dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 overflow-hidden flex flex-col">
            {tip.imageUrl && (
              <SafeImage src={tip.imageUrl} alt={tip.title} className="w-full h-48 object-cover" />
            )}
            <div className="p-7 flex-1 flex flex-col">
              <p className="text-sm font-semibold text-amber-800 dark:text-turmeric">Today’s habit · {tip.topic}</p>
              <h3 className="mt-1 font-display text-2xl font-bold text-ink dark:text-white">{tip.title}</h3>
              <p className="mt-2 text-slate-700 dark:text-slate-300">{tip.summary}</p>
              <ul className="mt-4 space-y-2">
                {tip.actionSteps.slice(0, 4).map((s) => (
                  <li key={s} className="flex gap-2.5 text-slate-800 dark:text-slate-200">
                    <CheckCircle2 className="w-5 h-5 text-teal-700 dark:text-teal-400 shrink-0 mt-0.5" />
                    {s}
                  </li>
                ))}
              </ul>
              <Link to="/prevention" className="mt-6 font-semibold text-ink dark:text-white underline underline-offset-4 decoration-turmeric decoration-2">
                More everyday habits
              </Link>
            </div>
          </div>
        )}
      </section>

      {/* ───────────── Articles ───────────── */}
      {leadArticle && (
        <section className="container-page mt-20">
          <div className="flex items-end justify-between gap-4 mb-6">
            <h2 className="font-display text-3xl font-bold text-ink dark:text-white">Worth reading</h2>
            <Link to="/education" className="font-semibold text-teal-700 dark:text-teal-300 hover:underline underline-offset-4">
              All articles
            </Link>
          </div>
          <div className="grid lg:grid-cols-2 gap-6">
            <Link to={`/education?article=${leadArticle.slug}`} className="group relative rounded-3xl overflow-hidden min-h-[22rem] flex items-end bg-ink">
              <SafeImage src={leadArticle.imageUrl || HERO_IMG} alt="" className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:opacity-70 transition-opacity" />
              <div className="relative p-7 sm:p-9 bg-gradient-to-t from-ink via-ink/80 to-transparent w-full">
                <p className="text-sm text-turmeric font-semibold">{leadArticle.categoryName}</p>
                <h3 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-white leading-tight">{leadArticle.title}</h3>
                <p className="mt-2 text-white/80 max-w-lg">{leadArticle.summary}</p>
                <p className="mt-4 flex items-center gap-1.5 text-sm text-white/60">
                  <Clock className="w-4 h-4" /> {leadArticle.readTimeMinutes} min read
                </p>
              </div>
            </Link>
            <div className="grid gap-6">
              {otherArticles.map((a) => (
                <Link
                  key={a.id}
                  to={`/education?article=${a.slug}`}
                  className="group rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-7 hover:border-teal-300 dark:hover:border-teal-800 transition-colors"
                >
                  <p className="text-sm font-semibold text-teal-700 dark:text-teal-300">{a.categoryName}</p>
                  <h3 className="mt-1 font-display text-xl font-bold text-ink dark:text-white group-hover:underline underline-offset-4 decoration-2 decoration-turmeric">
                    {a.title}
                  </h3>
                  <p className="mt-1.5 text-slate-600 dark:text-slate-300">{a.summary}</p>
                  <p className="mt-3 flex items-center gap-1.5 text-sm text-slate-500">
                    <Clock className="w-4 h-4" /> {a.readTimeMinutes} min read
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ───────────── Assistant ───────────── */}
      <section className="container-page mt-20 mb-4">
        <div className="rounded-3xl bg-ink text-white grid lg:grid-cols-2 gap-10 p-8 sm:p-12 relative overflow-hidden">
          <div className="absolute inset-0 grid-paper opacity-60" aria-hidden="true" />
          <div className="relative">
            <span className="w-12 h-12 rounded-2xl bg-turmeric text-ink flex items-center justify-center">
              <Bot className="w-6 h-6" />
            </span>
            <h2 className="mt-5 font-display text-3xl sm:text-4xl font-bold">Got a question a guide doesn’t answer?</h2>
            <p className="mt-3 text-white/75 text-lg max-w-md">
              Ask the HealthLens assistant to explain a medical word, a test result term, or how to prevent something —
              in everyday language.
            </p>
            <Link to="/assistant" className="mt-7 inline-flex items-center gap-2 h-12 px-6 rounded-xl bg-white text-ink font-semibold hover:bg-turmeric transition-colors">
              Ask a question <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="relative space-y-3 self-center" aria-hidden="true">
            <div className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-teal-600 px-4 py-3">What does “HbA1c” mean on my report?</div>
            <div className="w-fit max-w-[90%] rounded-2xl rounded-bl-md bg-white/10 px-4 py-3 text-white/90 leading-relaxed">
              HbA1c shows your <strong>average blood sugar over the last 2–3 months</strong>. Below 5.7% is usual; 5.7–6.4%
              suggests prediabetes; 6.5% or above may mean diabetes. Your doctor will explain what your number means for you.
            </div>
            <div className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-teal-600 px-4 py-3">How can I bring it down?</div>
          </div>
        </div>
      </section>

      {data && (
        <section className="container-page mt-10">
          <p className="flex items-center justify-center gap-2 text-sm text-slate-500 dark:text-slate-400 text-center">
            <Eye className="w-4 h-4" /> {data.counts.diseaseCount} conditions · {data.counts.symptomCount} symptoms explained ·{' '}
            {data.counts.articleCount} articles. HealthLens is for education and does not replace a doctor.
          </p>
        </section>
      )}
    </div>
  );
}
