import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Bot,
  CheckCircle2,
  ExternalLink,
  GitCompareArrows,
  Stethoscope,
} from 'lucide-react';
import { api } from '../services/api';
import type { Disease } from '../types/health';
import { useAuth } from '../context/AuthContext';
import { MedicalDisclaimer } from '../components/MedicalDisclaimer';

export function DiseaseDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { isDiseaseSaved, toggleBookmark, compareSlugs, toggleCompareSlug } = useAuth();
  const [disease, setDisease] = useState<Disease | null>(null);
  const [related, setRelated] = useState<Disease[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;
    let active = true;
    setLoading(true);
    setError(null);

    api
      .get<{ disease: Disease; relatedDiseases: Disease[] }>(`/diseases/${slug}`)
      .then((res) => {
        if (active) {
          setDisease(res.data.disease);
          setRelated(res.data.relatedDiseases ?? []);
        }
      })
      .catch(() => {
        if (active) setError('No disease found with that name.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="space-y-5">
        <div className="h-44 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 animate-pulse" />
        <div className="h-64 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 animate-pulse" />
      </div>
    );
  }

  if (error || !disease) {
    return (
      <div className="p-10 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center space-y-4">
        <h1 className="font-display text-xl font-bold text-slate-900 dark:text-white">
          {error || 'No disease found.'}
        </h1>
        <Link
          to="/search"
          className="inline-flex px-4 py-2 rounded-xl bg-teal-600 text-white text-sm font-medium"
        >
          Back to Disease Search
        </Link>
      </div>
    );
  }

  const saved = isDiseaseSaved(disease.id);
  const compared = compareSlugs.includes(disease.slug);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to={disease.category ? `/categories/${disease.category.slug}` : '/search'}
          className="inline-flex items-center gap-2 text-sm font-medium text-teal-700 dark:text-teal-400 hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{disease.category?.name || 'All Diseases'}</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => toggleCompareSlug(disease.slug, disease.name)}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
              compared
                ? 'bg-sky-50 dark:bg-sky-950/60 border-sky-300 dark:border-sky-800 text-sky-800 dark:text-sky-300'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-slate-300'
            }`}
          >
            <GitCompareArrows className="w-4 h-4" />
            <span>{compared ? 'Added to Compare' : 'Compare'}</span>
          </button>

          <button
            type="button"
            onClick={() => toggleBookmark('disease', disease.id)}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
              saved
                ? 'bg-teal-600 border-teal-600 text-white'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-teal-400'
            }`}
          >
            {saved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
            <span>{saved ? 'Saved' : 'Save Guide'}</span>
          </button>
        </div>
      </div>

      {/* Main Header & Plain-English Intro */}
      <header className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-500 dark:text-slate-400">
          <span>{disease.category?.name}</span>
          <span aria-hidden="true">·</span>
          <span>Last reviewed {disease.lastReviewedAt}</span>
          <span aria-hidden="true">·</span>
          <span>Plain-English Health Guide</span>
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white tracking-tight">
          {disease.name}
        </h1>
        <p className="text-base sm:text-lg text-slate-700 dark:text-slate-200 leading-relaxed max-w-4xl">
          {disease.introduction}
        </p>
      </header>

      {/* Emergency Warning Box (if signs listed) */}
      {disease.emergencySigns.length > 0 && (
        <section className="p-5 sm:p-6 rounded-2xl bg-rose-50/80 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 space-y-3">
          <div className="flex items-center gap-2.5 text-rose-800 dark:text-rose-300 font-display font-bold text-base">
            <AlertTriangle className="w-5 h-5 shrink-0" />
            <h2>When to Seek Urgent Emergency Care</h2>
          </div>
          <p className="text-sm text-rose-900/90 dark:text-rose-200">
            Call your local emergency medical services immediately if you or someone near you notices
            any of these warning signs:
          </p>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
            {disease.emergencySigns.map((sign, i) => (
              <li
                key={i}
                className="text-sm text-rose-900 dark:text-rose-100 flex items-start gap-2"
              >
                <span className="font-bold text-rose-600 dark:text-rose-400">•</span>
                <span>{sign}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Structured Sections Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 space-y-6">
          {/* Common Symptoms */}
          <section className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              Common Symptoms
            </h2>
            {disease.symptoms && disease.symptoms.length > 0 ? (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {disease.symptoms.map((sym) => (
                  <div key={sym.id} className="py-3 first:pt-0 last:pb-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-semibold text-sm text-slate-900 dark:text-white">
                        {sym.name}
                      </h3>
                      <span className="text-xs text-slate-500 dark:text-slate-400 capitalize">
                        {sym.frequency || 'common'} · {sym.bodySystem}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                      {sym.simpleExplanation}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Symptoms can vary from person to person. Some conditions cause very few noticeable
                signs early on.
              </p>
            )}
          </section>

          {/* What Causes It & Risk Factors */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <section className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                What Causes It
              </h2>
              <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {disease.causes.map((cause, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="text-teal-600 dark:text-teal-400 font-bold">•</span>
                    <span>{cause}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Common Risk Factors
              </h2>
              <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {disease.riskFactors.map((rf, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="text-sky-600 dark:text-sky-400 font-bold">•</span>
                    <span>{rf}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          {/* Prevention Methods */}
          <section className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              Prevention and Everyday Steps
            </h2>
            <ul className="space-y-3">
              {disease.preventionMethods.map((method, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-3 text-sm text-slate-700 dark:text-slate-200 leading-relaxed"
                >
                  <CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
                  <span>{method}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* General Treatment Information */}
          <section className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              General Treatment Overview
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              {disease.treatmentOverview}
            </p>
          </section>
        </div>

        {/* Right Utility Column */}
        <aside className="lg:col-span-4 space-y-6">
          {/* When to contact a doctor */}
          <section className="p-6 rounded-2xl bg-sky-50/70 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-900 space-y-3">
            <div className="flex items-center gap-2 text-sky-900 dark:text-sky-200 font-display font-bold text-base">
              <Stethoscope className="w-5 h-5" />
              <h2>When to Contact a Doctor</h2>
            </div>
            <p className="text-sm text-sky-950/90 dark:text-sky-100 leading-relaxed">
              {disease.whenToSeeDoctor}
            </p>
          </section>

          {/* Ask AI Assistant about this condition */}
          <section className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex items-center gap-2 font-display font-bold text-slate-900 dark:text-white">
              <Bot className="w-5 h-5 text-teal-600 dark:text-teal-400" />
              <h2>Have a general question?</h2>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Ask the HealthLens AI Assistant to explain unfamiliar medical terms or prevention
              habits related to {disease.name}.
            </p>
            <Link
              to={`/assistant?topic=${encodeURIComponent(disease.name)}`}
              className="inline-flex items-center justify-center gap-2 w-full px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold transition-colors"
            >
              <span>Ask about {disease.name}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </section>

          {/* Trusted Information Sources */}
          <section className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
            <h2 className="font-display font-bold text-base text-slate-900 dark:text-white">
              Trusted Information Sources
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Educational summary aligned with recognized public health agencies. Last reviewed{' '}
              {disease.lastReviewedAt}.
            </p>
            <ul className="space-y-2.5 pt-1">
              {disease.sources.map((src, idx) => (
                <li key={idx}>
                  <a
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-teal-700 dark:text-teal-400 hover:underline"
                  >
                    <span>{src.name}</span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                  </a>
                </li>
              ))}
            </ul>
          </section>

          {/* Related Diseases */}
          {related.length > 0 && (
            <section className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
              <h2 className="font-display font-bold text-base text-slate-900 dark:text-white">
                Related Conditions
              </h2>
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {related.map((rel) => (
                  <Link
                    key={rel.id}
                    to={`/diseases/${rel.slug}`}
                    className="block py-3 first:pt-1 last:pb-0 group"
                  >
                    <p className="text-sm font-semibold text-slate-900 dark:text-white group-hover:text-teal-700 dark:group-hover:text-teal-400">
                      {rel.name}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mt-0.5">
                      {rel.summary}
                    </p>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </aside>
      </div>

      <MedicalDisclaimer />
    </div>
  );
}
