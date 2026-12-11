import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  Search,
  ShieldAlert,
  Stethoscope,
  X,
} from 'lucide-react';
import { api } from '../services/api';
import type { Disease, Symptom } from '../types/health';
import { MedicalDisclaimer } from '../components/MedicalDisclaimer';

interface ExploreResult {
  selectedSymptoms: Symptom[];
  hasUrgentSymptoms: boolean;
  urgentSymptoms: Symptom[];
  educationalConditions: Disease[];
  disclaimer: string;
}

export function SymptomExplorerPage() {
  const [symptoms, setSymptoms] = useState<Symptom[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeSystem, setActiveSystem] = useState('All');
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [result, setResult] = useState<ExploreResult | null>(null);
  const [loadingList, setLoadingList] = useState(true);
  const [exploring, setExploring] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .get<{ symptoms: Symptom[] }>('/symptoms')
      .then((res) => setSymptoms(res.data.symptoms))
      .catch(() => setError('Unable to load symptoms right now.'))
      .finally(() => setLoadingList(false));
  }, []);

  const bodySystems = useMemo(() => {
    const systems = Array.from(new Set(symptoms.map((s) => s.bodySystem)));
    return ['All', ...systems];
  }, [symptoms]);

  const filteredSymptoms = useMemo(() => {
    return symptoms.filter((s) => {
      const matchesSystem = activeSystem === 'All' || s.bodySystem === activeSystem;
      const matchesQuery =
        !searchTerm.trim() ||
        s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.simpleExplanation.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesSystem && matchesQuery;
    });
  }, [symptoms, activeSystem, searchTerm]);

  const selectedSymptomObjects = useMemo(
    () => symptoms.filter((s) => selectedIds.includes(s.id)),
    [symptoms, selectedIds]
  );

  const toggleSymptom = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  useEffect(() => {
    if (selectedIds.length === 0) {
      setResult(null);
      return;
    }

    let active = true;
    setExploring(true);
    setError(null);

    api
      .post<ExploreResult>('/symptoms/explore', { symptomIds: selectedIds })
      .then((res) => {
        if (active) setResult(res.data);
      })
      .catch(() => {
        if (active) setError('Something went wrong. Please try again.');
      })
      .finally(() => {
        if (active) setExploring(false);
      });

    return () => {
      active = false;
    };
  }, [selectedIds]);

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-ink dark:text-white">
          Symptom Explorer
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-3xl">
          Choose one or more symptoms below to read educational information about conditions commonly
          associated with them. This tool supports learning and doctor visit preparation—it is not a
          medical diagnosis.
        </p>
      </div>

      {/* Urgent Safety Banner if any urgent symptom is chosen */}
      {result?.hasUrgentSymptoms && (
        <div
          role="alert"
          className="p-5 sm:p-6 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-800 flex flex-col sm:flex-row sm:items-start gap-4"
        >
          <div className="w-11 h-11 rounded-xl bg-rose-100 dark:bg-rose-900/60 text-rose-700 dark:text-rose-300 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div className="space-y-1.5 flex-1">
            <h2 className="font-display font-bold text-base text-rose-900 dark:text-rose-200">
              Urgent Medical Attention May Be Needed
            </h2>
            <p className="text-sm text-rose-800 dark:text-rose-200/90 leading-relaxed">
              You selected a symptom that can signal a medical emergency (
              <strong>{result.urgentSymptoms.map((s) => s.name).join(', ')}</strong>). If you or
              someone with you is experiencing this suddenly or severely right now, please call
              emergency medical services immediately rather than waiting.
            </p>
            <div className="pt-1">
              <Link
                to="/emergency"
                className="text-sm font-semibold text-rose-800 dark:text-rose-300 underline underline-offset-4"
              >
                View emergency action checklist
              </Link>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Symptom Selector */}
        <section className="lg:col-span-7 p-5 sm:p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-5">
          <div className="space-y-3">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              1. Search and select symptoms
            </h2>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Type a symptom like fever, cough, headache, thirst..."
                aria-label="Search symptoms"
                className="w-full h-11 pl-10 pr-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:border-teal-600 focus:outline-none"
              />
            </div>

            {/* Body system filter tabs */}
            <div className="flex flex-wrap gap-1.5">
              {bodySystems.map((sys) => (
                <button
                  key={sys}
                  type="button"
                  onClick={() => setActiveSystem(sys)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    activeSystem === sys
                      ? 'bg-teal-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {sys}
                </button>
              ))}
            </div>
          </div>

          {/* Selected Symptoms Removable List */}
          {selectedSymptomObjects.length > 0 && (
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2.5">
              <div className="flex items-center justify-between text-xs font-medium text-slate-600 dark:text-slate-300">
                <span>Selected symptoms ({selectedSymptomObjects.length})</span>
                <button
                  type="button"
                  onClick={() => setSelectedIds([])}
                  className="text-teal-700 dark:text-teal-400 hover:underline cursor-pointer"
                >
                  Clear all
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {selectedSymptomObjects.map((sym) => (
                  <button
                    key={sym.id}
                    type="button"
                    onClick={() => toggleSymptom(sym.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                      sym.isUrgentFlag
                        ? 'bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-200 border border-rose-300 dark:border-rose-800'
                        : 'bg-teal-600 text-white'
                    }`}
                  >
                    <span>{sym.name}</span>
                    <X className="w-3.5 h-3.5" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Symptom Options List */}
          {loadingList ? (
            <div className="space-y-2.5">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-16 rounded-xl bg-slate-100 dark:bg-slate-800 animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[520px] overflow-y-auto pr-1">
              {filteredSymptoms.map((sym) => {
                const isSelected = selectedIds.includes(sym.id);
                return (
                  <button
                    key={sym.id}
                    type="button"
                    onClick={() => toggleSymptom(sym.id)}
                    className={`text-left p-3.5 rounded-xl border transition-colors flex items-start gap-3 cursor-pointer ${
                      isSelected
                        ? 'bg-teal-50/80 dark:bg-teal-950/50 border-teal-500 dark:border-teal-600'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <span
                      className={`mt-0.5 w-5 h-5 rounded-md flex items-center justify-center shrink-0 border ${
                        isSelected
                          ? 'bg-teal-600 border-teal-600 text-white'
                          : 'border-slate-300 dark:border-slate-600'
                      }`}
                    >
                      {isSelected && <Check className="w-3.5 h-3.5" />}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white leading-snug">
                        {sym.name}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">
                        {sym.simpleExplanation}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* Right: Educational Information Panel */}
        <section className="lg:col-span-5 p-5 sm:p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-5">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              2. Related Educational Guides
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Conditions in our educational library that often mention your selected symptoms. No
              diagnostic probabilities are shown because only a doctor can evaluate your full health
              picture.
            </p>
          </div>

          {error && (
            <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 text-sm text-rose-700 dark:text-rose-300">
              {error}
            </div>
          )}

          {selectedIds.length === 0 ? (
            <div className="py-10 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 mx-auto flex items-center justify-center">
                <Stethoscope className="w-6 h-6" />
              </div>
              <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                Select one or more symptoms on the left
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs mx-auto">
                HealthLens will list relevant disease guides so you can read causes, prevention tips,
                and when to contact a doctor.
              </p>
            </div>
          ) : exploring ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="h-28 rounded-xl bg-slate-100 dark:bg-slate-800 animate-pulse" />
              ))}
            </div>
          ) : result && result.educationalConditions.length === 0 ? (
            <div className="py-8 text-center text-sm text-slate-600 dark:text-slate-400">
              No matching educational guides found for that exact combination. Try adjusting your
              selected symptoms or searching directly.
            </div>
          ) : (
            <div className="space-y-3">
              {result?.educationalConditions.map((cond) => (
                <Link
                  key={cond.id}
                  to={`/diseases/${cond.slug}`}
                  className="block p-4 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-teal-400 dark:hover:border-teal-700 transition-colors space-y-2"
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span>{cond.category?.name}</span>
                    <span className="font-medium text-teal-700 dark:text-teal-400">
                      Shares {cond.matchCount} selected{' '}
                      {cond.matchCount === 1 ? 'symptom' : 'symptoms'}
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
                    {cond.name}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {cond.summary}
                  </p>
                  {cond.matchedSymptoms && cond.matchedSymptoms.length > 0 && (
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Matching symptoms: {cond.matchedSymptoms.join(', ')}
                    </p>
                  )}
                  <div className="pt-1 inline-flex items-center gap-1 text-xs font-semibold text-teal-700 dark:text-teal-400">
                    <span>Read educational guide</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </Link>
              ))}
            </div>
          )}

          {/* General Guidance Box */}
          <div className="p-4 rounded-xl bg-sky-50/70 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-900 space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-sky-900 dark:text-sky-200">
              <ShieldAlert className="w-4 h-4" />
              <span>General Guidance</span>
            </div>
            <p className="text-xs text-sky-900/90 dark:text-sky-200/90 leading-relaxed">
              Write down when your symptoms began, whether anything makes them better or worse, and
              any medicines you take. Sharing those notes helps a doctor give safe, accurate advice.
            </p>
          </div>
        </section>
      </div>

      <MedicalDisclaimer />
    </div>
  );
}
