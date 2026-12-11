import { useState } from 'react';
import { HeartPulse } from 'lucide-react';

interface SafeImageProps {
  src?: string | null;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function SafeImage({ src, alt, className = '', fallbackLabel }: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-teal-50 via-sky-50 to-slate-100 dark:from-slate-800 dark:via-slate-900 dark:to-teal-950/40 text-teal-700 dark:text-teal-300 p-4 text-center ${className}`}
        aria-label={alt}
      >
        <HeartPulse className="w-8 h-8 mb-2 opacity-70" />
        <span className="text-xs font-medium text-slate-600 dark:text-slate-300 max-w-[16rem]">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
