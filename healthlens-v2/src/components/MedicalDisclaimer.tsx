import { ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

export function MedicalDisclaimer({ compact = false }: { compact?: boolean }) {
  return (
    <div
      role="note"
      className={`rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/80 ${
        compact ? 'px-4 py-3' : 'px-5 py-4'
      } flex flex-col sm:flex-row sm:items-center gap-3`}
    >
      <div className="w-9 h-9 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 flex items-center justify-center shrink-0">
        <ShieldCheck className="w-4 h-4" />
      </div>
      <div className="flex-1 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
        <span className="font-medium text-slate-900 dark:text-slate-100">
          Medical Education Notice:{' '}
        </span>
        HealthLens gives general health information that has not yet been reviewed by a doctor. It does
        not replace medical advice, diagnosis or treatment. In an emergency, call 112 or 108.
      </div>
      <Link
        to="/emergency"
        className="text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline whitespace-nowrap shrink-0 self-start sm:self-center"
      >
        Emergency signs
      </Link>
    </div>
  );
}
