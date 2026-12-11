import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { GitCompareArrows, Plus, X } from 'lucide-react';
import { api } from '../services/api';
import type { Disease } from '../types/health';
import { useAuth } from '../context/AuthContext';
import { MedicalDisclaimer } from '../components/MedicalDisclaimer';

export function ComparePage() {
  const { compareSlugs, toggleCompareSlug, clearCompare } = useAuth();
  const [allDiseases, setAllDiseases] = useState<Disease[]>([]);
  const [compared, setCompared] = useState<Disease[]>([]);
  const [pickerSlug, setPickerSlug] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get<{ diseases: Disease[] }>('/diseases')
      .then((res) => setAllDiseases(res.data.diseases))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (compareSlugs.length === 0) {
      setCompared([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    api
      .get<{ diseases: Disease[] }>('/diseases/compare', {
        params: { slugs: compareSlugs.join(',') },
      })
      .then((res) => setCompared(res.data.diseases))
      .catch(() => setCompared([]))
      .finally(() => setLoading(false));
  }, [compareSlugs]);

  const handleAdd = () => {
    if (!pickerSlug) return;
    const found = allDiseases.find((d) => d.slug === pickerSlug);
    toggleCompareSlug(pickerSlug, found?.name);
    setPickerSlug('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-ink dark:text-white">
            Compare Conditions
          </h1>
          <p className="mt-1.5 text-sm sm:text-base text-slate-600 dark:text-slate-300">
            Compare up to 3 conditions side by side to understand differences in symptoms, causes,
            and prevention.
          </p>
        </div>
        {compareSlugs.length > 0 && (
          <button
            type="button"
            onClick={clearCompare}
            className="text-xs font-semibold text-slate-500 hover:text-rose-600 self-start sm:self-auto cursor-pointer"
          >
            Clear selection
          </button>
        )}
      </div>

      {/* Add Condition Selector */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row gap-3">
        <select
          value={pickerSlug}
          onChange={(e) => setPickerSlug(e.target.value)}
          aria-label="Choose a disease to compare"
          className="flex-1 h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:border-teal-600 focus:outline-none"
        >
          <option value="">Select a condition to add (max 3)...</option>
          {allDiseases
            .filter((d) => !compareSlugs.includes(d.slug))
            .map((d) => (
              <option key={d.id} value={d.slug}>
                {d.name} ({d.category?.name})
              </option>
            ))}
        </select>
        <button
          type="button"
          onClick={handleAdd}
          disabled={!pickerSlug || compareSlugs.length >= 3}
          className="h-11 px-5 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add to Compare</span>
        </button>
      </div>

      {loading ? (
        <div className="h-72 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 animate-pulse" />
      ) : compared.length === 0 ? (
        <div className="p-10 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center space-y-3">
          <GitCompareArrows className="w-8 h-8 text-slate-400 mx-auto" />
          <p className="font-display font-bold text-slate-900 dark:text-white">
            No conditions selected yet
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Choose 2 or 3 conditions above to compare them side by side.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {compared.map((disease) => (
            <article
              key={disease.id}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-5 flex flex-col"
            >
              <div className="flex items-start justify-between gap-2 pb-4 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <p className="text-xs text-teal-700 dark:text-teal-400 font-medium">
                    {disease.category?.name}
                  </p>
                  <Link
                    to={`/diseases/${disease.slug}`}
                    className="font-display text-lg font-bold text-slate-900 dark:text-white hover:text-teal-700 dark:hover:text-teal-400"
                  >
                    {disease.name}
                  </Link>
                </div>
                <button
                  type="button"
                  onClick={() => toggleCompareSlug(disease.slug, disease.name)}
                  aria-label={`Remove ${disease.name}`}
                  className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-4 text-sm flex-1">
                <div>
                  <h2 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                    Overview
                  </h2>
                  <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
                    {disease.summary}
                  </p>
                </div>

                <div>
                  <h2 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                    Common Symptoms
                  </h2>
                  <ul className="space-y-1 text-slate-700 dark:text-slate-200">
                    {(disease.symptoms || []).map((s) => (
                      <li key={s.id}>• {s.name}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h2 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                    Main Causes
                  </h2>
                  <ul className="space-y-1 text-slate-600 dark:text-slate-300">
                    {disease.causes.slice(0, 3).map((c, i) => (
                      <li key={i}>• {c}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h2 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                    Key Prevention Steps
                  </h2>
                  <ul className="space-y-1 text-slate-600 dark:text-slate-300">
                    {disease.preventionMethods.slice(0, 3).map((p, i) => (
                      <li key={i}>• {p}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h2 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                    When to Contact a Doctor
                  </h2>
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                    {disease.whenToSeeDoctor}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <MedicalDisclaimer />
    </div>
  );
}
