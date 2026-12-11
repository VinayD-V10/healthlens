import { Link } from 'react-router-dom';
import { Home, Search } from 'lucide-react';

export function NotFoundPage() {
  return (
    <div className="max-w-lg mx-auto py-16 text-center space-y-5">
      <p className="font-mono text-sm font-semibold text-teal-700 dark:text-teal-400">404</p>
      <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white">
        Page not found
      </h1>
      <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
        The HealthLens page you looked for may have moved or does not exist. You can return to the
        home dashboard or search our disease library.
      </p>
      <div className="flex flex-wrap justify-center gap-3 pt-2">
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold"
        >
          <Home className="w-4 h-4" />
          <span>Back to Home</span>
        </Link>
        <Link
          to="/search"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-sm font-semibold"
        >
          <Search className="w-4 h-4" />
          <span>Search Diseases</span>
        </Link>
      </div>
    </div>
  );
}
