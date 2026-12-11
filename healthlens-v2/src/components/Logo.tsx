export function LogoMark({ className = 'w-9 h-9' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect width="64" height="64" rx="16" className="fill-ink dark:fill-teal-600" />
      <circle cx="28" cy="28" r="15" fill="none" stroke="#f5f8f7" strokeWidth="5" />
      <path d="M39 39l12 12" stroke="#f5f8f7" strokeWidth="6" strokeLinecap="round" />
      <path
        d="M17 29h6l3-7 4 13 3-6h5"
        fill="none"
        stroke="#f2b33d"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark />
      <span
        className={`font-display text-[1.35rem] font-bold tracking-tight ${
          light ? 'text-white' : 'text-ink dark:text-white'
        }`}
      >
        HealthLens
      </span>
    </span>
  );
}
