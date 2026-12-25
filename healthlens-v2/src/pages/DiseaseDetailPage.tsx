import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import {
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Bot,
  CheckCircle2,
  ChevronRight,
  ExternalLink,
  GitCompareArrows,
  Pause,
  Share2,
  Stethoscope,
  TriangleAlert,
  Volume2,
} from 'lucide-react';
import { api } from '../services/api';
import type { Disease, Symptom } from '../types/health';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { CategoryIcon } from '../components/CategoryIcon';
import { MedicalDisclaimer } from '../components/MedicalDisclaimer';
import { DiseaseFirstAid } from '../components/DiseaseFirstAid';
import { firstAidFor } from '../shared/diseaseFirstAid.ts';

const SECTIONS = [
  { id: 'first-aid', label: 'First aid' },
  { id: 'overview', label: 'Overview' },
  { id: 'symptoms', label: 'Symptoms' },
  { id: 'causes', label: 'Causes & risks' },
  { id: 'prevention', label: 'Prevention' },
  { id: 'treatment', label: 'Treatment' },
  { id: 'doctor', label: 'When to see a doctor' },
  { id: 'sources', label: 'Sources' },
];

const FREQ_GROUPS: Array<{ key: string; title: string; hint: string }> = [
  { key: 'common', title: 'Common', hint: 'Most people notice these' },
  { key: 'occasional', title: 'Sometimes', hint: 'Not everyone gets these' },
  { key: 'severe', title: 'Serious — get help quickly', hint: 'These can signal a complication' },
];

function SectionTitle({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <h2 id={id} className="scroll-mt-28 font-display text-2xl sm:text-[1.75rem] font-bold text-ink dark:text-white">
      {children}
    </h2>
  );
}

export function DiseaseDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { hash } = useLocation();
  const { isDiseaseSaved, toggleBookmark, compareSlugs, toggleCompareSlug } = useAuth();
  const { showToast } = useToast();
  const [disease, setDisease] = useState<Disease | null>(null);
  const [related, setRelated] = useState<Disease[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [activeSection, setActiveSection] = useState('first-aid');
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    if (!slug) return;
    let active = true;
    setLoading(true);
    setNotFound(false);
    api
      .get<{ disease: Disease; relatedDiseases: Disease[] }>(`/diseases/${slug}`)
      .then((res) => {
        if (!active) return;
        setDisease(res.data.disease);
        setRelated(res.data.relatedDiseases ?? []);
        document.title = `${res.data.disease.name} — HealthLens`;
      })
      .catch(() => active && setNotFound(true))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
      window.speechSynthesis?.cancel();
      document.title = 'HealthLens — Understand diseases, symptoms and prevention in plain English';
    };
  }, [slug]);

  // Links such as /diseases/burns#first-aid open at that section once the guide has loaded
  useEffect(() => {
    if (!disease || !hash) return;
    const t = window.setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'start' }), 60);
    return () => window.clearTimeout(t);
  }, [disease, hash]);

  // Highlight the section currently on screen in the "On this page" list
  useEffect(() => {
    if (!disease) return;
    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActiveSection(visible[0].target.id);
      },
      { rootMargin: '-120px 0px -60% 0px' }
    );
    SECTIONS.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, [disease]);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-6 w-64 rounded bg-slate-200 dark:bg-slate-800" />
        <div className="h-14 w-2/3 rounded-xl bg-slate-200 dark:bg-slate-800" />
        <div className="h-24 rounded-2xl bg-slate-200 dark:bg-slate-800" />
        <div className="h-72 rounded-3xl bg-slate-200 dark:bg-slate-800" />
      </div>
    );
  }

  if (notFound || !disease) {
    return (
      <div className="max-w-xl mx-auto text-center py-16 space-y-4">
        <h1 className="font-display text-3xl font-bold text-ink dark:text-white">We don’t have a guide for that yet</h1>
        <p className="text-slate-600 dark:text-slate-300">The link may be old, or the condition hasn’t been added. Try searching by name or symptom.</p>
        <Link to="/search" className="inline-flex h-11 items-center px-5 rounded-xl bg-teal-600 text-white font-semibold">
          Search conditions
        </Link>
      </div>
    );
  }

  const saved = isDiseaseSaved(disease.id);
  const compared = compareSlugs.includes(disease.slug);
  const symptoms = disease.symptoms ?? [];
  const grouped = FREQ_GROUPS.map((g) => ({ ...g, items: symptoms.filter((s: Symptom) => (s.frequency || 'common') === g.key) })).filter(
    (g) => g.items.length > 0
  );

  const firstAid = firstAidFor(disease.slug, symptoms.map((s) => s.slug));

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: disease.name, text: disease.summary, url });
      } else {
        await navigator.clipboard.writeText(url);
        showToast('Link copied — paste it anywhere to share this guide.', 'success');
      }
    } catch {
      // user cancelled
    }
  };

  const toggleListen = () => {
    const synth = window.speechSynthesis;
    if (!synth) {
      showToast('Read-aloud is not supported in this browser.', 'info');
      return;
    }
    if (speaking) {
      synth.cancel();
      setSpeaking(false);
      return;
    }
    const text = [
      disease.name,
      disease.summary,
      'Get emergency help if: ' + disease.emergencySigns.join('. '),
      `First aid. ${firstAid[0].title}: ` + firstAid[0].steps.join(' ') + ' Avoid: ' + firstAid[0].avoid.join(' '),
      disease.introduction,
      'Common symptoms: ' + symptoms.map((s) => s.name).join(', '),
      'Prevention: ' + disease.preventionMethods.join('. '),
      'When to see a doctor: ' + disease.whenToSeeDoctor,
    ].join('. ');
    const u = new SpeechSynthesisUtterance(text);
    u.rate = 0.95;
    u.onend = () => setSpeaking(false);
    u.onerror = () => setSpeaking(false);
    synth.cancel();
    synth.speak(u);
    setSpeaking(true);
  };

  const actionBtn =
    'inline-flex items-center gap-2 h-10 px-4 rounded-xl text-sm font-semibold border transition-colors cursor-pointer whitespace-nowrap';

  return (
    <article>
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-sm text-slate-500 dark:text-slate-400 mb-6">
        <Link to="/categories" className="hover:text-teal-700 dark:hover:text-teal-300">Conditions</Link>
        <ChevronRight className="w-4 h-4" />
        {disease.category && (
          <>
            <Link to={`/categories/${disease.category.slug}`} className="hover:text-teal-700 dark:hover:text-teal-300">
              {disease.category.name}
            </Link>
            <ChevronRight className="w-4 h-4" />
          </>
        )}
        <span className="text-slate-700 dark:text-slate-200 truncate">{disease.name}</span>
      </nav>

      {/* Header */}
      <header className="max-w-4xl">
        <div className="flex items-center gap-3">
          <CategoryIcon iconName={disease.category?.iconName} colorTheme={disease.category?.colorTheme} size="lg" />
          <span className="text-sm text-slate-500 dark:text-slate-400">Updated {new Date(disease.lastReviewedAt).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</span>
        </div>
        <h1 className="mt-4 font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-bold leading-[1.05] tracking-[-0.025em] text-ink dark:text-white">
          {disease.name}
        </h1>
        <p className="mt-4 text-xl text-slate-700 dark:text-slate-300 leading-relaxed max-w-3xl">{disease.summary}</p>
        <div className="mt-6 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => toggleBookmark('disease', disease.id)}
            className={`${actionBtn} ${saved ? 'bg-teal-600 border-teal-600 text-white' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:border-teal-400'}`}
          >
            {saved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
            {saved ? 'Saved' : 'Save guide'}
          </button>
          <button
            type="button"
            onClick={toggleListen}
            className={`${actionBtn} ${speaking ? 'bg-turmeric border-turmeric text-ink' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:border-teal-400'}`}
          >
            {speaking ? <Pause className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            {speaking ? 'Stop reading' : 'Listen'}
          </button>
          <button
            type="button"
            onClick={() => toggleCompareSlug(disease.slug, disease.name)}
            className={`${actionBtn} ${compared ? 'bg-sky-50 border-sky-300 text-sky-800 dark:bg-sky-950/50 dark:border-sky-800 dark:text-sky-200' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:border-teal-400'}`}
          >
            <GitCompareArrows className="w-4 h-4" />
            {compared ? 'In comparison' : 'Compare'}
          </button>
          <button type="button" onClick={share} className={`${actionBtn} bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:border-teal-400`}>
            <Share2 className="w-4 h-4" /> Share
          </button>
          {compared && compareSlugs.length >= 2 && (
            <Link to="/compare" className={`${actionBtn} border-transparent text-teal-700 dark:text-teal-300 hover:underline`}>
              View comparison ({compareSlugs.length}) <ArrowRight className="w-4 h-4" />
            </Link>
          )}
        </div>
      </header>

      {/* Emergency signs — always near the top */}
      {disease.emergencySigns.length > 0 && (
        <section aria-labelledby="urgent-title" className="mt-10 rounded-3xl border-2 border-alert/30 bg-[#fff4f5] dark:bg-red-950/25 p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <h2 id="urgent-title" className="flex items-center gap-2.5 font-display text-xl sm:text-2xl font-bold text-alert">
              <TriangleAlert className="w-6 h-6 shrink-0" /> Get emergency help if you notice
            </h2>
            <div className="flex flex-wrap gap-2">
              <a href="tel:112" className="inline-flex items-center h-11 px-4 rounded-xl bg-alert text-white text-sm font-semibold hover:bg-red-700">
                Call 112
              </a>
              <a href="#first-aid" className="inline-flex items-center h-11 px-4 rounded-xl border border-alert/50 text-alert text-sm font-semibold hover:bg-alert/10">
                First-aid steps
              </a>
            </div>
          </div>
          <ul className="mt-4 grid sm:grid-cols-2 gap-x-8 gap-y-2.5">
            {disease.emergencySigns.map((sign) => (
              <li key={sign} className="flex gap-2.5 text-[1.02rem] text-slate-800 dark:text-slate-100">
                <span className="mt-2.5 w-1.5 h-1.5 rounded-full bg-alert shrink-0" aria-hidden="true" />
                {sign}
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="mt-12 grid lg:grid-cols-[1fr_300px] xl:grid-cols-[190px_1fr_300px] gap-10 xl:gap-12">
        {/* On this page */}
        <aside className="hidden xl:block">
          <nav aria-label="On this page" className="sticky top-28">
            <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 mb-3">On this page</p>
            <ul className="space-y-0.5 border-l-2 border-slate-200 dark:border-slate-800">
              {SECTIONS.map((s) => (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    className={`block -ml-0.5 pl-4 py-1.5 border-l-2 text-[0.95rem] transition-colors ${
                      activeSection === s.id
                        ? 'border-turmeric text-ink dark:text-white font-semibold'
                        : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-ink dark:hover:text-white'
                    }`}
                  >
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </aside>

        {/* Main content */}
        <div className="min-w-0 space-y-14 max-w-[46rem]">
          <section className="space-y-4">
            <SectionTitle id="first-aid">First aid: what to do now</SectionTitle>
            <DiseaseFirstAid guides={firstAid} />
          </section>

          <section className="space-y-4">
            <SectionTitle id="overview">Overview</SectionTitle>
            <p className="text-lg leading-[1.75] text-slate-800 dark:text-slate-200">{disease.introduction}</p>
          </section>

          <section className="space-y-5">
            <SectionTitle id="symptoms">Symptoms</SectionTitle>
            {grouped.length === 0 && <p className="text-slate-600 dark:text-slate-300">This condition often has no clear symptoms. Regular check-ups are the best way to catch it.</p>}
            {grouped.map((g) => (
              <div key={g.key}>
                <h3 className={`font-semibold ${g.key === 'severe' ? 'text-alert' : 'text-ink dark:text-white'}`}>
                  {g.title} <span className="font-normal text-slate-500 dark:text-slate-400">— {g.hint}</span>
                </h3>
                <ul className="mt-3 grid sm:grid-cols-2 gap-3">
                  {g.items.map((s) => (
                    <li
                      key={s.id}
                      className={`rounded-2xl p-4 border ${
                        g.key === 'severe'
                          ? 'border-red-200 bg-red-50/60 dark:border-red-900/60 dark:bg-red-950/20'
                          : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'
                      }`}
                    >
                      <span className="block font-semibold text-ink dark:text-white">{s.name}</span>
                      <span className="block mt-1 text-[0.95rem] text-slate-600 dark:text-slate-300 leading-relaxed">{s.simpleExplanation}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <Link to="/symptoms" className="inline-flex items-center gap-1.5 font-semibold text-teal-700 dark:text-teal-300 hover:underline underline-offset-4">
              <Stethoscope className="w-4 h-4" /> Explore other symptoms
            </Link>
          </section>

          <section className="space-y-5">
            <SectionTitle id="causes">Causes and risk factors</SectionTitle>
            <div className="grid sm:grid-cols-2 gap-8">
              <div>
                <h3 className="font-semibold text-ink dark:text-white mb-3">What causes it</h3>
                <ul className="space-y-2.5">
                  {disease.causes.map((c) => (
                    <li key={c} className="flex gap-3 text-slate-700 dark:text-slate-300">
                      <span className="mt-2.5 w-1.5 h-1.5 rounded-full bg-teal-600 shrink-0" aria-hidden="true" />
                      {c}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-ink dark:text-white mb-3">Who is more at risk</h3>
                <ul className="space-y-2.5">
                  {disease.riskFactors.map((r) => (
                    <li key={r} className="flex gap-3 text-slate-700 dark:text-slate-300">
                      <span className="mt-2.5 w-1.5 h-1.5 rounded-full bg-turmeric shrink-0" aria-hidden="true" />
                      {r}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          <section className="space-y-5">
            <SectionTitle id="prevention">How to lower your risk</SectionTitle>
            <ul className="rounded-3xl bg-teal-50 dark:bg-teal-950/40 border border-teal-100 dark:border-teal-900/60 p-6 space-y-3.5">
              {disease.preventionMethods.map((p) => (
                <li key={p} className="flex gap-3 text-[1.02rem] text-slate-800 dark:text-slate-100">
                  <CheckCircle2 className="w-5 h-5 mt-0.5 text-teal-700 dark:text-teal-400 shrink-0" />
                  {p}
                </li>
              ))}
            </ul>
          </section>

          <section className="space-y-4">
            <SectionTitle id="treatment">How it is treated</SectionTitle>
            <p className="text-lg leading-[1.75] text-slate-800 dark:text-slate-200">{disease.treatmentOverview}</p>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Treatment is always decided by a qualified doctor for each person. Do not start, stop or change medicines based on this guide.
            </p>
          </section>

          <section className="space-y-4">
            <SectionTitle id="doctor">When to see a doctor</SectionTitle>
            <div className="flex gap-4 rounded-3xl bg-turmeric-soft dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 p-6">
              <Stethoscope className="w-6 h-6 text-amber-800 dark:text-turmeric shrink-0 mt-0.5" />
              <p className="text-[1.05rem] text-slate-800 dark:text-slate-100 leading-relaxed">{disease.whenToSeeDoctor}</p>
            </div>
          </section>

          <section className="space-y-4">
            <SectionTitle id="sources">Sources</SectionTitle>
            <p className="text-slate-600 dark:text-slate-300">This guide summarises public guidance from these organisations. Read them for more detail.</p>
            <ul className="space-y-2">
              {disease.sources.map((s) => (
                <li key={s.url}>
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 font-medium text-teal-700 dark:text-teal-300 hover:underline underline-offset-4"
                  >
                    {s.name} <ExternalLink className="w-4 h-4" />
                  </a>
                </li>
              ))}
            </ul>
          </section>

          <MedicalDisclaimer />
        </div>

        {/* Side column */}
        <aside className="space-y-6">
          <div className="lg:sticky lg:top-28 space-y-6">
            <div className="rounded-3xl bg-ink text-white p-6">
              <Bot className="w-7 h-7 text-turmeric" />
              <h2 className="mt-3 font-display text-xl font-bold">Still have a question?</h2>
              <p className="mt-1.5 text-white/75">Ask the assistant to explain anything about {disease.name.replace(/\s*\(.*\)$/, '')} in simpler words.</p>
              <Link
                to={`/assistant?topic=${encodeURIComponent(disease.name)}`}
                className="mt-4 inline-flex items-center gap-2 h-11 px-5 rounded-xl bg-white text-ink font-semibold hover:bg-turmeric transition-colors"
              >
                Ask a question
              </Link>
            </div>

            {related.length > 0 && (
              <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
                <h2 className="font-display text-lg font-bold text-ink dark:text-white">Related conditions</h2>
                <ul className="mt-3 divide-y divide-slate-100 dark:divide-slate-800">
                  {related.map((r) => (
                    <li key={r.id}>
                      <Link to={`/diseases/${r.slug}`} className="group block py-3">
                        <span className="font-semibold text-ink dark:text-white group-hover:text-teal-700 dark:group-hover:text-teal-300">{r.name}</span>
                        <span className="block text-sm text-slate-500 dark:text-slate-400 line-clamp-2">{r.summary}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </aside>
      </div>
    </article>
  );
}
