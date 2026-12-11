import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Bot,
  CheckCircle2,
  GitCompareArrows,
  Search,
  ShieldPlus,
  Stethoscope,
} from 'lucide-react';
import { api } from '../services/api';
import type { Article, Category, Disease, PreventionTip } from '../types/health';
import { CategoryIcon } from '../components/CategoryIcon';
import { MedicalDisclaimer } from '../components/MedicalDisclaimer';
import { SafeImage } from '../components/SafeImage';

interface HomeData {
  categories: Category[];
  recentDiseases: Disease[];
  featuredArticles: Article[];
  preventionHighlights: PreventionTip[];
  counts: {
    diseaseCount: number;
    symptomCount: number;
    articleCount: number;
    categoryCount: number;
  };
}

const SUGGESTED_SEARCHES = [
  'High Blood Pressure',
  'Asthma',
  'Type 2 Diabetes',
  'Migraine',
  'Dengue',
  'Anemia',
];

export function HomePage() {
  const navigate = useNavigate();
  const [data, setData] = useState<HomeData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .get<HomeData>('/home')
      .then((res) => {
        if (active) {
          setData(res.data);
          setError(null);
        }
      })
      .catch(() => {
        if (active) setError('Something went wrong. Please try again.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    navigate(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : '/search');
  };

  const dailyTip = data?.preventionHighlights?.[0];

  return (
    <div className="space-y-10">
      {/* Hero Section */}
      <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-center">
            <p className="text-sm font-medium text-teal-700 dark:text-teal-400 mb-3">
              HealthLens Awareness Portal
            </p>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.6rem] font-bold tracking-tight text-slate-900 dark:text-white leading-[1.15]">
              Understand diseases, symptoms, and prevention in plain English
            </h1>
            <p className="mt-4 text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
              Search reliable health guides grounded in global public health standards, explore
              common symptoms safely, and learn practical everyday habits for lifelong wellness.
            </p>

            {/* Large Disease Search Bar */}
            <form onSubmit={handleSearch} className="mt-6 flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search a disease, symptom, or health topic..."
                  aria-label="Search diseases or symptoms"
                  className="w-full h-12 pl-11 pr-4 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-teal-600 focus:bg-white dark:focus:bg-slate-900 focus:outline-none text-sm sm:text-base transition-colors"
                />
              </div>
              <button
                type="submit"
                className="h-12 px-6 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Search HealthLens
              </button>
            </form>

            {/* Helpful quick suggestions (clean inline buttons) */}
            <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-slate-500 dark:text-slate-400">
              <span>Popular searches:</span>
              {SUGGESTED_SEARCHES.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => navigate(`/search?q=${encodeURIComponent(term)}`)}
                  className="text-slate-700 dark:text-slate-300 hover:text-teal-700 dark:hover:text-teal-400 underline underline-offset-4 decoration-slate-300 dark:decoration-slate-700 transition-colors cursor-pointer"
                >
                  {term}
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 relative min-h-[240px] lg:min-h-full bg-slate-100 dark:bg-slate-800">
            <SafeImage
              src="/src/assets/images/hero_health_portal_1796463096094.jpg"
              alt="Calm modern healthcare consultation room bathed in natural sunlight"
              className="w-full h-full object-cover"
              fallbackLabel="Trusted Health Education"
            />
          </div>
        </div>
      </section>

      {/* Quick Navigation Actions */}
      <section aria-label="Quick Actions" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link
          to="/symptoms"
          className="group p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-teal-300 dark:hover:border-teal-700 transition-colors flex items-start gap-4"
        >
          <div className="w-11 h-11 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 flex items-center justify-center shrink-0">
            <Stethoscope className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h2 className="font-display font-semibold text-slate-900 dark:text-white group-hover:text-teal-700 dark:group-hover:text-teal-400 transition-colors">
              Symptom Explorer
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Select symptoms to read related health education guides.
            </p>
          </div>
        </Link>

        <Link
          to="/prevention"
          className="group p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-sky-300 dark:hover:border-sky-700 transition-colors flex items-start gap-4"
        >
          <div className="w-11 h-11 rounded-xl bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 flex items-center justify-center shrink-0">
            <ShieldPlus className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h2 className="font-display font-semibold text-slate-900 dark:text-white group-hover:text-sky-700 dark:group-hover:text-sky-400 transition-colors">
              Prevention & Tips
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Daily food, movement, sleep, hygiene, and vaccine guides.
            </p>
          </div>
        </Link>

        <Link
          to="/assistant"
          className="group p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-teal-300 dark:hover:border-teal-700 transition-colors flex items-start gap-4"
        >
          <div className="w-11 h-11 rounded-xl bg-cyan-50 dark:bg-cyan-950/60 text-cyan-700 dark:text-cyan-300 flex items-center justify-center shrink-0">
            <Bot className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h2 className="font-display font-semibold text-slate-900 dark:text-white group-hover:text-teal-700 dark:group-hover:text-teal-400 transition-colors">
              AI Health Assistant
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Ask for simple explanations of medical words and prevention.
            </p>
          </div>
        </Link>

        <Link
          to="/compare"
          className="group p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-sky-300 dark:hover:border-sky-700 transition-colors flex items-start gap-4"
        >
          <div className="w-11 h-11 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center shrink-0">
            <GitCompareArrows className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h2 className="font-display font-semibold text-slate-900 dark:text-white group-hover:text-teal-700 dark:group-hover:text-teal-400 transition-colors">
              Compare Conditions
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              View symptoms, causes, and prevention side by side.
            </p>
          </div>
        </Link>
      </section>

      {error && (
        <div className="p-5 rounded-2xl border border-rose-200 dark:border-rose-900 bg-rose-50/70 dark:bg-rose-950/30 text-sm text-rose-800 dark:text-rose-200">
          {error}
        </div>
      )}

      {/* Popular Disease Categories */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              Popular Disease Categories
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Browse clear, structured guides organized by body system.
            </p>
          </div>
          <Link
            to="/categories"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 dark:text-teal-400 hover:underline whitespace-nowrap shrink-0"
          >
            <span>All categories</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="h-32 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 animate-pulse"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {data?.categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/categories/${cat.slug}`}
                className="group p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-teal-400 dark:hover:border-teal-700 transition-colors flex flex-col justify-between gap-3"
              >
                <div className="flex items-center justify-between gap-3">
                  <CategoryIcon iconName={cat.iconName} colorTheme={cat.colorTheme} />
                  <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    {cat.diseaseCount ?? 0} guides
                  </span>
                </div>
                <div>
                  <h3 className="font-display font-semibold text-base text-slate-900 dark:text-white group-hover:text-teal-700 dark:group-hover:text-teal-400 transition-colors">
                    {cat.name}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                    {cat.description}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Daily Health Awareness Tip & Recently Added Diseases */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Recently Added Diseases */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                Recently Updated Disease Guides
              </h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Plain-language explanations with prevention steps and doctor guidance.
              </p>
            </div>
            <Link
              to="/search"
              className="text-sm font-semibold text-teal-700 dark:text-teal-400 hover:underline whitespace-nowrap shrink-0"
            >
              View all
            </Link>
          </div>

          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
            {loading
              ? Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="p-4 h-20 animate-pulse" />
                ))
              : data?.recentDiseases.map((disease) => (
                  <Link
                    key={disease.id}
                    to={`/diseases/${disease.slug}`}
                    className="group p-4 sm:p-5 flex items-start justify-between gap-4 hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-500 dark:text-slate-400 mb-1">
                        <span>{disease.category?.name}</span>
                        <span aria-hidden="true">·</span>
                        <span>Reviewed {disease.lastReviewedAt}</span>
                      </div>
                      <h3 className="font-display font-semibold text-base text-slate-900 dark:text-white group-hover:text-teal-700 dark:group-hover:text-teal-400 transition-colors">
                        {disease.name}
                      </h3>
                      <p className="mt-1 text-sm text-slate-600 dark:text-slate-300 line-clamp-2">
                        {disease.summary}
                      </p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-teal-600 shrink-0 mt-1 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                ))}
          </div>
        </div>

        {/* Daily Health Awareness Tip */}
        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                Daily Prevention Tip
              </h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                One practical habit to support long-term health.
              </p>
            </div>
            <Link
              to="/prevention"
              className="text-sm font-semibold text-teal-700 dark:text-teal-400 hover:underline whitespace-nowrap shrink-0"
            >
              More tips
            </Link>
          </div>

          {dailyTip ? (
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
              <div className="aspect-4/3 bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <SafeImage
                  src={dailyTip.imageUrl || '/src/assets/images/prevention_nutrition_1796463096606.jpg'}
                  alt={dailyTip.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-5 sm:p-6 space-y-3">
                <div className="text-xs text-teal-700 dark:text-teal-400 font-medium">
                  {dailyTip.topic} · {dailyTip.seasonTag}
                </div>
                <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  {dailyTip.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {dailyTip.summary}
                </p>
                <ul className="space-y-2 pt-2">
                  {dailyTip.actionSteps.slice(0, 3).map((step, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-200"
                    >
                      <CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <div className="h-80 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 animate-pulse" />
          )}
        </div>
      </section>

      {/* Featured Health Articles */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              Featured Health Articles
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Trusted plain-English reading to help you stay informed.
            </p>
          </div>
          <Link
            to="/education"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 dark:text-teal-400 hover:underline whitespace-nowrap shrink-0"
          >
            <span>Open library</span>
            <BookOpen className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {data?.featuredArticles.map((article) => (
            <Link
              key={article.id}
              to={`/education?article=${article.slug}`}
              className="group rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden hover:border-teal-300 dark:hover:border-teal-700 transition-colors flex flex-col"
            >
              <div className="aspect-4/3 bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <SafeImage
                  src={article.imageUrl || '/src/assets/images/education_clinical_library_1796463096505.jpg'}
                  alt={article.title}
                  className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mb-2">
                    {article.categoryName || 'General Health'} · {article.readTimeMinutes} min read
                  </div>
                  <h3 className="font-display font-bold text-base text-slate-900 dark:text-white group-hover:text-teal-700 dark:group-hover:text-teal-400 transition-colors leading-snug">
                    {article.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 line-clamp-2">
                    {article.summary}
                  </p>
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
                  {article.authorName}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <MedicalDisclaimer />
    </div>
  );
}
