import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Bookmark, BookmarkCheck, GitCompareArrows, Search, Sparkles, X, HeartPulse } from 'lucide-react';
import { api, askAi, hasAi, type AiSearch } from '../services/api';
import type { Category, Disease } from '../types/health';
import { useAuth } from '../context/AuthContext';
import { MedicalDisclaimer } from '../components/MedicalDisclaimer';
import { EmergencyBanner } from '../components/EmergencyBanner';
import { findFirstAid } from '../shared/firstAid.ts';

interface SearchReply {
  diseases: Disease[];
  understood?: { symptomSlugs: string[]; corrections: [string, string][] };
}

const QUICK_SUGGESTIONS = [
  'blood pressure',
  'cough',
  'fever',
  'diabetes',
  'headache',
  'tiredness',
  'heartburn',
  'itchy skin',
  'I keep sneezing',
  'pet dard aur ulti',
];

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const initialCategory = searchParams.get('category') || 'all';

  const { isDiseaseSaved, toggleBookmark, compareSlugs, toggleCompareSlug } = useAuth();
  const [queryInput, setQueryInput] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [categories, setCategories] = useState<Category[]>([]);
  const [diseases, setDiseases] = useState<Disease[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [understood, setUnderstood] = useState<SearchReply['understood']>();
  const [aiTerms, setAiTerms] = useState<string[]>([]);
  const activeQuery = searchParams.get('q') || '';
  const firstAid = useMemo(() => findFirstAid(activeQuery, understood?.symptomSlugs ?? []), [activeQuery, understood]);

  useEffect(() => {
    setQueryInput(searchParams.get('q') || '');
    setSelectedCategory(searchParams.get('category') || 'all');
  }, [searchParams]);

  useEffect(() => {
    api
      .get<{ categories: Category[] }>('/categories')
      .then((res) => setCategories(res.data.categories))
      .catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    const q = searchParams.get('q') || '';
    const cat = searchParams.get('category') || 'all';

    setAiTerms([]);
    setUnderstood(undefined);

    const run = (also?: string) =>
      api.get<SearchReply>('/diseases', {
        params: {
          q: q || undefined,
          also,
          category: cat !== 'all' ? cat : undefined,
          log: q.trim().length >= 2 && !also ? 'true' : undefined,
        },
      });

    run()
      .then(async (res) => {
        if (!active) return;
        setDiseases(res.data.diseases);
        setUnderstood(res.data.understood);
        setLoading(false);
        // The built-in search answers at once. For longer sentences or no match, AI then refines the results.
        const needsAi = q.trim().split(/\s+/).length >= 3 || (q.trim().length > 2 && res.data.diseases.length === 0);
        if (!needsAi || findFirstAid(q, []).some((g) => g.id === 'mental-health') || !(await hasAi())) return;
        const ai = await askAi<AiSearch>({ task: 'search', question: q });
        if (!active || !ai?.terms?.length) return;
        const better = await run(ai.terms.join('|'));
        if (!active || !better.data.diseases.length) return;
        setDiseases(better.data.diseases);
        setUnderstood(better.data.understood);
        setAiTerms(ai.terms);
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
  }, [searchParams]);

  const applyFilters = (nextQ: string, nextCat: string) => {
    const params: Record<string, string> = {};
    if (nextQ.trim()) params.q = nextQ.trim();
    if (nextCat && nextCat !== 'all') params.category = nextCat;
    setSearchParams(params);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    applyFilters(queryInput, selectedCategory);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-ink dark:text-white">
          Disease Search
        </h1>
        <p className="mt-1.5 text-sm sm:text-base text-slate-600 dark:text-slate-300">
          Describe how you feel in your own words, in English or Hinglish. Spelling mistakes are fine.
        </p>
      </div>

      <EmergencyBanner guides={firstAid} />

      {/* Search Bar & Category Filter */}
      <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={queryInput}
              onChange={(e) => setQueryInput(e.target.value)}
              placeholder="Try “I keep sneezing” or “pet dard”"
              aria-label="Search diseases or symptoms"
              className="w-full h-12 pl-11 pr-10 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-teal-600 focus:bg-white dark:focus:bg-slate-900 focus:outline-none text-sm sm:text-base"
            />
            {queryInput && (
              <button
                type="button"
                onClick={() => {
                  setQueryInput('');
                  applyFilters('', selectedCategory);
                }}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <button
            type="submit"
            className="h-12 px-6 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Search
          </button>
        </form>

        {/* Category Filter Buttons */}
        <div className="flex sm:flex-wrap items-center gap-1.5 pt-1 overflow-x-auto sm:overflow-visible -mx-5 px-5 sm:mx-0 sm:px-0 [&>button]:shrink-0">
          <button
            type="button"
            onClick={() => applyFilters(queryInput, 'all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              selectedCategory === 'all'
                ? 'bg-teal-600 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => applyFilters(queryInput, cat.slug)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                selectedCategory === cat.slug
                  ? 'bg-teal-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Helpful suggestions */}
        <div className={`${activeQuery ? 'hidden sm:flex' : 'flex'} flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-slate-500 dark:text-slate-400`}>
          <span>Suggestions:</span>
          {QUICK_SUGGESTIONS.map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => {
                setQueryInput(term);
                applyFilters(term, selectedCategory);
              }}
              className="text-slate-700 dark:text-slate-300 hover:text-teal-700 dark:hover:text-teal-400 underline underline-offset-4 decoration-slate-300 dark:decoration-slate-700 cursor-pointer"
            >
              {term}
            </button>
          ))}
        </div>
      </div>

      {aiTerms.length > 0 && (
        <p className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-300">
          <Sparkles className="w-4 h-4 mt-0.5 text-teal-700 dark:text-teal-300 shrink-0" />
          <span>AI (Google Gemini) understood: {aiTerms.join(', ')}</span>
        </p>
      )}

      {/* Results Header */}
      <div className="flex items-center justify-between text-sm text-slate-600 dark:text-slate-400">
        <span className="tabular-nums">
          {loading
            ? 'Searching HealthLens library...'
            : `${diseases.length} ${diseases.length === 1 ? 'guide' : 'guides'} found${activeQuery ? '. These are not a diagnosis.' : ''}`}
        </span>
        {(searchParams.get('q') || selectedCategory !== 'all') && (
          <button
            type="button"
            onClick={() => {
              setQueryInput('');
              setSearchParams({});
            }}
            className="text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline cursor-pointer"
          >
            Reset filters
          </button>
        )}
      </div>

      {error && (
        <div className="p-4 rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/30 text-sm text-rose-700 dark:text-rose-300">
          {error}
        </div>
      )}

      {/* Results Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-44 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 animate-pulse"
            />
          ))}
        </div>
      ) : diseases.length === 0 ? (
        <div className="p-10 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center space-y-3">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            No diseases found.
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
            Try the main symptom, such as &ldquo;cough&rdquo; or &ldquo;pet dard&rdquo;. If you feel
            seriously unwell, do not keep searching. Call 112 or see a doctor.
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setQueryInput('');
                setSearchParams({});
              }}
              className="px-4 py-2 rounded-xl bg-teal-600 text-white text-sm font-medium cursor-pointer"
            >
              Show all diseases
            </button>
            <Link
              to="/symptoms"
              className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-sm font-medium"
            >
              Try Symptom Explorer
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {diseases.map((disease) => {
            const saved = isDiseaseSaved(disease.id);
            const compared = compareSlugs.includes(disease.slug);
            return (
              <article
                key={disease.id}
                className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-teal-300 dark:hover:border-teal-700 transition-colors flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-2">
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {disease.category?.name} · Updated {disease.lastReviewedAt}
                    </span>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleCompareSlug(disease.slug, disease.name)}
                        title={compared ? 'Remove from comparison' : 'Compare this condition'}
                        className={`min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg transition-colors cursor-pointer ${
                          compared
                            ? 'bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300'
                            : 'text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200'
                        }`}
                      >
                        <GitCompareArrows className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleBookmark('disease', disease.id)}
                        title={saved ? 'Remove bookmark' : 'Save disease'}
                        className={`min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg transition-colors cursor-pointer ${
                          saved
                            ? 'bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300'
                            : 'text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200'
                        }`}
                      >
                        {saved ? (
                          <BookmarkCheck className="w-4 h-4" />
                        ) : (
                          <Bookmark className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>
                  <Link to={`/diseases/${disease.slug}`}>
                    <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white hover:text-teal-700 dark:hover:text-teal-400 transition-colors">
                      {disease.name}
                    </h2>
                  </Link>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {disease.summary}
                  </p>
                  {disease.matchedSymptoms && disease.matchedSymptoms.length > 0 && (
                    <p className="mt-3 text-sm text-teal-800 dark:text-teal-300">
                      <span className="font-semibold">Matches:</span> {disease.matchedSymptoms.join(', ')}
                    </p>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <Link
                    to={`/diseases/${disease.slug}`}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 dark:text-teal-400 hover:underline"
                  >
                    <span>Read full guide</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    to={`/diseases/${disease.slug}#first-aid`}
                    className="inline-flex items-center gap-1.5 min-h-11 px-3 -my-2 rounded-xl text-sm font-semibold text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                  >
                    <HeartPulse className="w-4 h-4" />
                    <span>First aid</span>
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <MedicalDisclaimer />
    </div>
  );
}
