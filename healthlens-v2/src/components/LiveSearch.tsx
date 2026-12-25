import React, { useEffect, useId, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowUpRight, Loader2, Search, TriangleAlert } from 'lucide-react';
import { api } from '../services/api';
import type { Disease } from '../types/health';
import { findFirstAid } from '../shared/firstAid.ts';
import { CategoryIcon } from './CategoryIcon';

interface LiveSearchProps {
  variant?: 'hero' | 'compact';
  autoFocus?: boolean;
  placeholder?: string;
  onNavigate?: () => void;
}

/** Search box that shows matching conditions as you type (name, symptom or keyword). */
export function LiveSearch({
  variant = 'compact',
  autoFocus = false,
  placeholder = 'Search a condition or symptom',
  onNavigate,
}: LiveSearchProps) {
  const navigate = useNavigate();
  const listId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Disease[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [symptomSlugs, setSymptomSlugs] = useState<string[]>([]);

  useEffect(() => {
    if (autoFocus) inputRef.current?.focus();
  }, [autoFocus]);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setResults([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const ctrl = new AbortController();
    const t = window.setTimeout(() => {
      api
        .get<{ diseases: Disease[]; understood?: { symptomSlugs: string[] } }>('/diseases', { params: { q }, signal: ctrl.signal })
        .then((res) => {
          setResults(res.data.diseases.slice(0, 6));
          setSymptomSlugs(res.data.understood?.symptomSlugs ?? []);
          setActive(-1);
        })
        .catch(() => {})
        .finally(() => setLoading(false));
    }, 160);
    return () => {
      ctrl.abort();
      window.clearTimeout(t);
    };
  }, [query]);

  const go = (path: string) => {
    setOpen(false);
    setQuery('');
    onNavigate?.();
    navigate(path);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (active >= 0 && results[active]) return go(`/diseases/${results[active].slug}`);
    const q = query.trim();
    go(q ? `/search?q=${encodeURIComponent(q)}&log=true` : '/search');
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!results.length) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((i) => (i + 1) % results.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => (i <= 0 ? results.length - 1 : i - 1));
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  const hero = variant === 'hero';
  const showPanel = open && query.trim().length >= 2;
  const firstAid = showPanel ? findFirstAid(query, symptomSlugs)[0] : undefined;

  return (
    <div className="relative w-full">
      <form onSubmit={submit} role="search" className="relative">
        <Search
          className={`absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none ${hero ? 'w-6 h-6 left-5' : 'w-5 h-5'}`}
        />
        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => window.setTimeout(() => setOpen(false), 150)}
          onKeyDown={onKeyDown}
          placeholder={placeholder}
          aria-label="Search conditions and symptoms"
          role="combobox"
          aria-expanded={showPanel}
          aria-controls={listId}
          aria-autocomplete="list"
          className={`w-full bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder:text-slate-400 border outline-none transition-shadow ${
            hero
              ? 'h-16 sm:h-[4.5rem] pl-14 pr-32 rounded-2xl text-base sm:text-lg border-transparent shadow-[0_18px_50px_-18px_rgb(0_0_0/0.55)] focus:ring-4 focus:ring-turmeric/60'
              : 'h-12 pl-12 pr-24 rounded-xl text-[0.95rem] border-slate-200 dark:border-slate-700 focus:border-teal-600 focus:ring-4 focus:ring-teal-600/15'
          }`}
        />
        <button
          type="submit"
          className={`absolute top-1/2 -translate-y-1/2 font-semibold rounded-xl bg-teal-600 hover:bg-teal-700 text-white transition-colors cursor-pointer ${
            hero ? 'right-2.5 h-11 sm:h-12 px-5 text-base' : 'right-1.5 h-9 px-4 text-sm'
          }`}
        >
          Search
        </button>
      </form>

      {showPanel && (
        <div
          id={listId}
          role="listbox"
          className="absolute z-50 left-0 right-0 mt-2 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden text-left"
        >
          {firstAid && (
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => go(`/emergency#${firstAid.id}`)}
              className="w-full flex items-center gap-3 px-4 py-3 text-left bg-rose-700 text-white font-semibold cursor-pointer"
            >
              <TriangleAlert className="w-5 h-5 shrink-0" />
              <span>{firstAid.id === 'mental-health' ? 'Help is available now: 14416' : `Happening now? First aid: ${firstAid.title}`}</span>
            </button>
          )}
          {loading && results.length === 0 && (
            <div className="flex items-center gap-2 px-5 py-4 text-sm text-slate-500">
              <Loader2 className="w-4 h-4 animate-spin" /> Looking through the library…
            </div>
          )}
          {!loading && results.length === 0 && (
            <div className="px-5 py-4 text-sm text-slate-600 dark:text-slate-300">
              No guide matches “{query.trim()}” yet. Try the main symptom, such as “fever” or “pet dard”.
            </div>
          )}
          {results.map((d, i) => (
            <button
              key={d.id}
              type="button"
              role="option"
              aria-selected={i === active}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => go(`/diseases/${d.slug}`)}
              onMouseEnter={() => setActive(i)}
              className={`w-full flex items-center gap-3 px-4 py-3 text-left cursor-pointer ${
                i === active ? 'bg-teal-50 dark:bg-teal-950/50' : ''
              }`}
            >
              <CategoryIcon iconName={d.category?.iconName} colorTheme={d.category?.colorTheme} size="sm" />
              <span className="flex-1 min-w-0">
                <span className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white">
                  <span className="truncate">{d.name}</span>
                  {d.isUrgentWarning && <TriangleAlert className="w-3.5 h-3.5 text-alert shrink-0" aria-label="Has emergency warning signs" />}
                </span>
                <span className="block text-sm text-slate-500 dark:text-slate-400 truncate">{d.summary}</span>
              </span>
              <ArrowUpRight className="w-4 h-4 text-slate-400 shrink-0" />
            </button>
          ))}
          {results.length > 0 && (
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => go(`/search?q=${encodeURIComponent(query.trim())}&log=true`)}
              className="w-full px-4 py-3 text-sm font-semibold text-teal-700 dark:text-teal-300 bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 text-left cursor-pointer border-t border-slate-100 dark:border-slate-800"
            >
              See all results for “{query.trim()}”
            </button>
          )}
        </div>
      )}
    </div>
  );
}
