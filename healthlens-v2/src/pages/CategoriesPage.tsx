import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, AlertTriangle } from 'lucide-react';
import { api } from '../services/api';
import type { Category, Disease } from '../types/health';
import { CategoryIcon } from '../components/CategoryIcon';
import { MedicalDisclaimer } from '../components/MedicalDisclaimer';

export function CategoriesPage() {
  const { slug } = useParams<{ slug?: string }>();
  const [categories, setCategories] = useState<Category[]>([]);
  const [activeCategory, setActiveCategory] = useState<Category | null>(null);
  const [diseases, setDiseases] = useState<Disease[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    if (slug) {
      api
        .get<{ category: Category; diseases: Disease[] }>(`/categories/${slug}`)
        .then((res) => {
          if (active) {
            setActiveCategory(res.data.category);
            setDiseases(res.data.diseases);
          }
        })
        .catch(() => {
          if (active) setError('We could not find that disease category.');
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    } else {
      setActiveCategory(null);
      api
        .get<{ categories: Category[] }>('/categories')
        .then((res) => {
          if (active) setCategories(res.data.categories);
        })
        .catch(() => {
          if (active) setError('Something went wrong. Please try again.');
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }

    return () => {
      active = false;
    };
  }, [slug]);

  if (slug) {
    return (
      <div className="space-y-6">
        <Link
          to="/categories"
          className="inline-flex items-center gap-2 text-sm font-medium text-teal-700 dark:text-teal-400 hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to all categories</span>
        </Link>

        {loading ? (
          <div className="space-y-4">
            <div className="h-32 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 animate-pulse" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="h-44 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 animate-pulse"
                />
              ))}
            </div>
          </div>
        ) : error || !activeCategory ? (
          <div className="p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center space-y-3">
            <p className="text-slate-700 dark:text-slate-200 font-medium">
              {error || 'Category not found.'}
            </p>
            <Link
              to="/categories"
              className="inline-flex px-4 py-2 rounded-xl bg-teal-600 text-white text-sm font-medium"
            >
              Browse categories
            </Link>
          </div>
        ) : (
          <>
            <header className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center gap-5">
              <CategoryIcon
                iconName={activeCategory.iconName}
                colorTheme={activeCategory.colorTheme}
                size="lg"
              />
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                  Disease Category · {diseases.length}{' '}
                  {diseases.length === 1 ? 'condition' : 'conditions'}
                </p>
                <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-ink dark:text-white">
                  {activeCategory.name}
                </h1>
                <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-3xl">
                  {activeCategory.description}
                </p>
              </div>
            </header>

            {diseases.length === 0 ? (
              <div className="p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center text-slate-600 dark:text-slate-300">
                No diseases have been added to this category yet.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {diseases.map((disease) => (
                  <Link
                    key={disease.id}
                    to={`/diseases/${disease.slug}`}
                    className="group p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-teal-400 dark:hover:border-teal-700 transition-colors flex flex-col justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 mb-2">
                        <span>Reviewed {disease.lastReviewedAt}</span>
                        {disease.isUrgentWarning && (
                          <span className="inline-flex items-center gap-1 text-rose-700 dark:text-rose-400 font-medium">
                            <AlertTriangle className="w-3.5 h-3.5" />
                            Know urgent signs
                          </span>
                        )}
                      </div>
                      <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white group-hover:text-teal-700 dark:group-hover:text-teal-400 transition-colors">
                        {disease.name}
                      </h2>
                      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        {disease.summary}
                      </p>
                    </div>
                    <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800 text-sm font-semibold text-teal-700 dark:text-teal-400">
                      <span>Read full guide</span>
                      <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </>
        )}

        <MedicalDisclaimer />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-ink dark:text-white">
          Disease Categories
        </h1>
        <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-2xl">
          Choose a health area below to explore plain-English guides covering causes, symptoms,
          prevention, and when to speak with a doctor.
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/30 text-sm text-rose-700 dark:text-rose-300">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="h-44 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 animate-pulse"
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/categories/${cat.slug}`}
              className="group p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-teal-400 dark:hover:border-teal-700 transition-colors flex flex-col justify-between gap-5"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <CategoryIcon iconName={cat.iconName} colorTheme={cat.colorTheme} size="lg" />
                  <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    {cat.diseaseCount ?? 0} guides
                  </span>
                </div>
                <div>
                  <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white group-hover:text-teal-700 dark:group-hover:text-teal-400 transition-colors">
                    {cat.name}
                  </h2>
                  <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {cat.description}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 text-sm font-semibold text-teal-700 dark:text-teal-400">
                <span>Explore category</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
              </div>
            </Link>
          ))}
        </div>
      )}

      <MedicalDisclaimer />
    </div>
  );
}
