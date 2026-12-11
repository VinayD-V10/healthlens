import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  BookOpen,
  Bot,
  ChevronDown,
  GitCompareArrows,
  HelpCircle,
  Home,
  LayoutDashboard,
  Menu,
  MessageSquare,
  Moon,
  Phone,
  Search,
  ShieldPlus,
  Stethoscope,
  Sun,
  TriangleAlert,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Logo } from '../components/Logo';
import { LiveSearch } from '../components/LiveSearch';

const MAIN_NAV = [
  { to: '/categories', label: 'Conditions' },
  { to: '/symptoms', label: 'Symptom explorer' },
  { to: '/prevention', label: 'Prevention' },
  { to: '/education', label: 'Learn' },
];

const MORE_NAV = [
  { to: '/assistant', label: 'Ask the assistant', hint: 'Plain-English answers', icon: Bot },
  { to: '/compare', label: 'Compare conditions', hint: 'Side by side', icon: GitCompareArrows },
  { to: '/quiz', label: 'Health quiz', hint: 'Test what you know', icon: HelpCircle },
  { to: '/emergency', label: 'Emergency signs', hint: 'When to call for help', icon: TriangleAlert },
  { to: '/contact', label: 'Contact & feedback', hint: 'Tell us what to add', icon: MessageSquare },
];

const MOBILE_TABS = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/search', label: 'Search', icon: Search },
  { to: '/symptoms', label: 'Symptoms', icon: Stethoscope },
  { to: '/assistant', label: 'Ask', icon: Bot },
  { to: '/account', label: 'Me', icon: User },
];

function navClass({ isActive }: { isActive: boolean }) {
  return `relative px-3 py-2 rounded-lg text-[0.95rem] font-medium transition-colors whitespace-nowrap ${
    isActive
      ? 'text-ink dark:text-white after:absolute after:left-3 after:right-3 after:-bottom-[13px] after:h-[3px] after:rounded-full after:bg-turmeric'
      : 'text-slate-600 dark:text-slate-300 hover:text-ink dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
  }`;
}

export function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, compareSlugs } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);

  const isHome = location.pathname === '/';

  // Close menus and scroll to top on navigation
  useEffect(() => {
    setDrawerOpen(false);
    setMoreOpen(false);
    setSearchOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [location.pathname, location.search]);

  // "/" opens quick search, Escape closes overlays
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const typing = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable;
      if (e.key === '/' && !typing) {
        e.preventDefault();
        setSearchOpen(true);
      }
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setDrawerOpen(false);
        setMoreOpen(false);
      }
    };
    const onClick = (e: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) setMoreOpen(false);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('mousedown', onClick);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('mousedown', onClick);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = drawerOpen || searchOpen ? 'hidden' : '';
  }, [drawerOpen, searchOpen]);

  return (
    <div className="min-h-screen flex flex-col bg-paper dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-turmeric focus:text-ink font-semibold"
      >
        Skip to content
      </a>

      {/* Emergency strip */}
      <div className="bg-ink text-white/90 text-sm">
        <div className="container-page h-9 flex items-center justify-between gap-4">
          <p className="flex items-center gap-2 truncate">
            <span className="w-2 h-2 rounded-full bg-alert shrink-0" aria-hidden="true" />
            <span className="truncate">
              Medical emergency? Call <a href="tel:112" className="font-bold text-white underline-offset-2 hover:underline">112</a>
              <span className="hidden sm:inline"> · Ambulance <a href="tel:108" className="font-bold text-white underline-offset-2 hover:underline">108</a></span>
            </span>
          </p>
          <Link to="/emergency" className="shrink-0 font-semibold text-turmeric hover:underline underline-offset-2">
            Warning signs
          </Link>
        </div>
      </div>

      {/* Header */}
      <header className="sticky top-0 z-40 bg-paper/85 dark:bg-slate-950/85 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800">
        <div className="container-page h-16 flex items-center gap-3">
          <Link to="/" aria-label="HealthLens home" className="shrink-0 mr-2">
            <Logo />
          </Link>

          <nav aria-label="Main" className="hidden lg:flex items-center gap-0.5">
            {MAIN_NAV.map((item) => (
              <NavLink key={item.to} to={item.to} className={navClass}>
                {item.label}
              </NavLink>
            ))}
            <div className="relative" ref={moreRef}>
              <button
                type="button"
                onClick={() => setMoreOpen((v) => !v)}
                aria-expanded={moreOpen}
                className="flex items-center gap-1 px-3 py-2 rounded-lg text-[0.95rem] font-medium text-slate-600 dark:text-slate-300 hover:text-ink dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                Tools
                <ChevronDown className={`w-4 h-4 transition-transform ${moreOpen ? 'rotate-180' : ''}`} />
              </button>
              {moreOpen && (
                <div className="absolute left-0 top-full mt-3 w-80 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl p-2">
                  {MORE_NAV.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.to}
                        to={item.to}
                        className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800"
                      >
                        <span
                          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                            item.to === '/emergency'
                              ? 'bg-red-50 text-alert dark:bg-red-950/50'
                              : 'bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300'
                          }`}
                        >
                          <Icon className="w-5 h-5" />
                        </span>
                        <span className="flex-1">
                          <span className="block font-semibold text-slate-900 dark:text-white">{item.label}</span>
                          <span className="block text-sm text-slate-500 dark:text-slate-400">{item.hint}</span>
                        </span>
                        {item.to === '/compare' && compareSlugs.length > 0 && (
                          <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-turmeric text-ink">
                            {compareSlugs.length}
                          </span>
                        )}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          </nav>

          <div className="ml-auto flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="hidden md:flex items-center gap-2 h-10 pl-3 pr-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-500 hover:border-slate-300 dark:hover:border-slate-600 cursor-pointer"
            >
              <Search className="w-4 h-4" />
              <span className="text-sm pr-6">Search</span>
              <kbd className="text-xs font-sans px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500">/</kbd>
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search"
              className="md:hidden w-10 h-10 rounded-xl flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Search className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            {user?.role === 'admin' && (
              <Link
                to="/admin"
                aria-label="Admin dashboard"
                className="hidden sm:flex w-10 h-10 rounded-xl items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <LayoutDashboard className="w-5 h-5" />
              </Link>
            )}
            <Link
              to="/account"
              className="hidden sm:flex items-center gap-2 h-10 pl-1.5 pr-4 rounded-xl bg-ink dark:bg-teal-600 text-white text-sm font-semibold hover:opacity-90"
            >
              {user ? (
                user.avatarUrl ? (
                  <img src={user.avatarUrl} alt="" referrerPolicy="no-referrer" className="w-7 h-7 rounded-lg object-cover" />
                ) : (
                  <span className="w-7 h-7 rounded-lg bg-turmeric text-ink flex items-center justify-center font-bold">
                    {user.name.charAt(0).toUpperCase()}
                  </span>
                )
              ) : (
                <span className="w-7 h-7 rounded-lg bg-white/15 flex items-center justify-center">
                  <User className="w-4 h-4" />
                </span>
              )}
              {user ? user.name.split(' ')[0] : 'Sign in'}
            </Link>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open menu"
              className="lg:hidden w-10 h-10 rounded-xl flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      <main id="main" className={`flex-1 ${isHome ? '' : 'container-page py-8 sm:py-10'} pb-24 lg:pb-0`}>
        {isHome ? children : <div className="pb-6 lg:pb-12">{children}</div>}
      </main>

      {/* Footer */}
      <footer className="bg-ink text-white/75 mt-8 pb-20 lg:pb-0">
        <div className="container-page py-14 grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          <div className="space-y-4 max-w-sm">
            <Logo light />
            <p className="text-[0.95rem] leading-relaxed">
              Plain-English guides to common diseases, symptoms and prevention — written so anyone in the family can
              understand them.
            </p>
            <p className="text-sm text-white/55">
              HealthLens is for education only. It does not diagnose and is not a substitute for a doctor.
            </p>
          </div>
          <div>
            <h2 className="font-display text-white font-semibold mb-3">Explore</h2>
            <ul className="space-y-2 text-[0.95rem]">
              <li><Link className="hover:text-white" to="/categories">All conditions</Link></li>
              <li><Link className="hover:text-white" to="/symptoms">Symptom explorer</Link></li>
              <li><Link className="hover:text-white" to="/prevention">Prevention habits</Link></li>
              <li><Link className="hover:text-white" to="/education">Articles & FAQs</Link></li>
            </ul>
          </div>
          <div>
            <h2 className="font-display text-white font-semibold mb-3">Tools</h2>
            <ul className="space-y-2 text-[0.95rem]">
              <li><Link className="hover:text-white" to="/assistant">Ask the assistant</Link></li>
              <li><Link className="hover:text-white" to="/compare">Compare conditions</Link></li>
              <li><Link className="hover:text-white" to="/quiz">Health quiz</Link></li>
              <li><Link className="hover:text-white" to="/contact">Contact & feedback</Link></li>
            </ul>
          </div>
          <div className="rounded-2xl bg-white/[0.06] border border-white/10 p-5">
            <h2 className="font-display text-white font-semibold mb-3 flex items-center gap-2">
              <Phone className="w-4 h-4 text-turmeric" /> Emergency numbers (India)
            </h2>
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-[0.95rem]">
              <dt className="font-bold text-white tabular-nums">112</dt><dd>All emergencies</dd>
              <dt className="font-bold text-white tabular-nums">108</dt><dd>Ambulance</dd>
              <dt className="font-bold text-white tabular-nums">14416</dt><dd>Tele-MANAS mental health</dd>
            </dl>
            <Link to="/emergency" className="inline-block mt-3 text-sm font-semibold text-turmeric hover:underline">
              Other countries & warning signs
            </Link>
          </div>
        </div>
        <div className="border-t border-white/10">
          <div className="container-page py-5 flex flex-col sm:flex-row gap-2 justify-between text-sm text-white/50">
            <span>© {new Date().getFullYear()} HealthLens</span>
            <span>Content reviewed against WHO, NHS and NIH public guidance.</span>
          </div>
        </div>
      </footer>

      {/* Mobile bottom tabs */}
      <nav
        aria-label="Quick"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-t border-slate-200 dark:border-slate-800 pb-safe"
      >
        <div className="grid grid-cols-5">
          {MOBILE_TABS.map((t) => {
            const Icon = t.icon;
            return (
              <NavLink
                key={t.to}
                to={t.to}
                end={t.end}
                className={({ isActive }) =>
                  `flex flex-col items-center gap-0.5 pt-2.5 pb-2 text-[0.7rem] font-semibold ${
                    isActive ? 'text-teal-700 dark:text-teal-300' : 'text-slate-500 dark:text-slate-400'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span className={`px-4 py-1 rounded-full ${isActive ? 'bg-teal-50 dark:bg-teal-950/60' : ''}`}>
                      <Icon className="w-5 h-5" />
                    </span>
                    {t.label}
                  </>
                )}
              </NavLink>
            );
          })}
        </div>
      </nav>

      {/* Mobile drawer */}
      {drawerOpen && (
        <div className="lg:hidden fixed inset-0 z-50">
          <button type="button" aria-label="Close menu" className="absolute inset-0 bg-ink/50 backdrop-blur-sm" onClick={() => setDrawerOpen(false)} />
          <div className="absolute right-0 inset-y-0 w-[min(22rem,88vw)] bg-paper dark:bg-slate-950 shadow-2xl flex flex-col">
            <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200 dark:border-slate-800">
              <Logo />
              <button type="button" onClick={() => setDrawerOpen(false)} aria-label="Close menu" className="w-10 h-10 rounded-xl flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-6">
              <nav className="space-y-1">
                {[{ to: '/', label: 'Home', icon: Home }, { to: '/categories', label: 'Conditions', icon: BookOpen }, { to: '/symptoms', label: 'Symptom explorer', icon: Stethoscope }, { to: '/prevention', label: 'Prevention', icon: ShieldPlus }, { to: '/education', label: 'Learn', icon: BookOpen }].map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink key={item.to} to={item.to} end={item.to === '/'} className={({ isActive }) => `flex items-center gap-3 px-3 py-3 rounded-xl font-medium ${isActive ? 'bg-teal-50 text-teal-800 dark:bg-teal-950/60 dark:text-teal-200' : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'}`}>
                      <Icon className="w-5 h-5" /> {item.label}
                    </NavLink>
                  );
                })}
              </nav>
              <div>
                <p className="px-3 mb-1 text-sm text-slate-500">Tools</p>
                <nav className="space-y-1">
                  {MORE_NAV.map((item) => {
                    const Icon = item.icon;
                    return (
                      <NavLink key={item.to} to={item.to} className={({ isActive }) => `flex items-center gap-3 px-3 py-3 rounded-xl font-medium ${isActive ? 'bg-teal-50 text-teal-800 dark:bg-teal-950/60 dark:text-teal-200' : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'}`}>
                        <Icon className="w-5 h-5" /> {item.label}
                      </NavLink>
                    );
                  })}
                  {user?.role === 'admin' && (
                    <NavLink to="/admin" className="flex items-center gap-3 px-3 py-3 rounded-xl font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800">
                      <LayoutDashboard className="w-5 h-5" /> Admin dashboard
                    </NavLink>
                  )}
                </nav>
              </div>
            </div>
            <div className="p-4 border-t border-slate-200 dark:border-slate-800">
              <Link to="/account" className="flex items-center justify-center gap-2 h-12 rounded-xl bg-ink dark:bg-teal-600 text-white font-semibold">
                <User className="w-4 h-4" /> {user ? `My account (${user.name.split(' ')[0]})` : 'Sign in or create account'}
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Quick search overlay */}
      {searchOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh]">
          <button type="button" aria-label="Close search" className="absolute inset-0 bg-ink/60 backdrop-blur-sm" onClick={() => setSearchOpen(false)} />
          <div className="relative w-full max-w-2xl">
            <LiveSearch autoFocus onNavigate={() => setSearchOpen(false)} />
            <p className="mt-3 text-center text-sm text-white/80">Use ↑ ↓ to choose, Enter to open, Esc to close</p>
          </div>
        </div>
      )}
    </div>
  );
}
