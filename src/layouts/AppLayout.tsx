import React, { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  BookOpen,
  Bot,
  GitCompareArrows,
  Grid2x2,
  HelpCircle,
  Home,
  LayoutDashboard,
  Menu,
  MessageSquare,
  Moon,
  Search,
  ShieldPlus,
  Stethoscope,
  Sun,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const PRIMARY_NAV = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/categories', label: 'Categories', icon: Grid2x2 },
  { to: '/search', label: 'Disease Search', icon: Search },
  { to: '/symptoms', label: 'Symptom Explorer', icon: Stethoscope },
  { to: '/prevention', label: 'Prevention & Tips', icon: ShieldPlus },
  { to: '/education', label: 'Health Education', icon: BookOpen },
];

const TOOLS_NAV = [
  { to: '/assistant', label: 'AI Assistant', icon: Bot },
  { to: '/compare', label: 'Compare Conditions', icon: GitCompareArrows },
  { to: '/quiz', label: 'Health Quiz', icon: HelpCircle },
  { to: '/emergency', label: 'Emergency Guide', icon: AlertTriangle },
  { to: '/contact', label: 'Contact & Feedback', icon: MessageSquare },
];

const MOBILE_TABS = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/search', label: 'Search', icon: Search },
  { to: '/symptoms', label: 'Symptoms', icon: Stethoscope },
  { to: '/education', label: 'Learn', icon: BookOpen },
  { to: '/account', label: 'Account', icon: User },
];

function getPageTitle(pathname: string): string {
  if (pathname === '/') return 'HealthLens Dashboard';
  if (pathname.startsWith('/categories')) return 'Disease Categories';
  if (pathname.startsWith('/search')) return 'Disease Search';
  if (pathname.startsWith('/diseases/')) return 'Disease Information';
  if (pathname.startsWith('/symptoms')) return 'Symptom Explorer';
  if (pathname.startsWith('/prevention')) return 'Prevention & Health Tips';
  if (pathname.startsWith('/education')) return 'Health Education Library';
  if (pathname.startsWith('/compare')) return 'Compare Conditions';
  if (pathname.startsWith('/quiz')) return 'Health Awareness Quiz';
  if (pathname.startsWith('/assistant')) return 'HealthLens AI Assistant';
  if (pathname.startsWith('/emergency')) return 'Emergency Information';
  if (pathname.startsWith('/contact')) return 'Contact & Feedback';
  if (pathname.startsWith('/account')) return 'Your Account';
  if (pathname.startsWith('/admin')) return 'Admin Dashboard';
  return 'HealthLens';
}

export function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, compareSlugs } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const [globalQuery, setGlobalQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleGlobalSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = globalQuery.trim();
    navigate(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : '/search');
    setMobileMenuOpen(false);
  };

  const pageTitle = getPageTitle(location.pathname);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 lg:left-0 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 z-30">
        <div className="h-16 px-5 flex items-center border-b border-slate-200 dark:border-slate-800 shrink-0">
          <Link
            to="/"
            className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0"
          >
            <span className="w-9 h-9 rounded-xl bg-teal-600 text-white flex items-center justify-center shadow-sm">
              <Activity className="w-5 h-5" />
            </span>
            <span className="font-display">HealthLens</span>
          </Link>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
          <nav aria-label="Primary Navigation" className="space-y-1">
            {PRIMARY_NAV.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                      isActive
                        ? 'bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-slate-100'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </NavLink>
              );
            })}
          </nav>

          <div>
            <p className="px-3 mb-2 text-xs font-medium text-slate-400 dark:text-slate-500">
              Helpful Tools
            </p>
            <nav aria-label="Health Tools" className="space-y-1">
              {TOOLS_NAV.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) =>
                      `flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                        isActive
                          ? 'bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300'
                          : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-slate-100'
                      }`
                    }
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.to === '/compare' && compareSlugs.length > 0 && (
                      <span className="text-xs font-mono tabular-nums text-teal-700 dark:text-teal-400">
                        {compareSlugs.length}
                      </span>
                    )}
                  </NavLink>
                );
              })}
            </nav>
          </div>

          <div>
            <p className="px-3 mb-2 text-xs font-medium text-slate-400 dark:text-slate-500">
              Personal
            </p>
            <nav aria-label="Account Navigation" className="space-y-1">
              <NavLink
                to="/account"
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-slate-100'
                  }`
                }
              >
                <User className="w-4 h-4 shrink-0" />
                <span className="truncate">{user ? 'My Account' : 'Sign In / Account'}</span>
              </NavLink>

              {user?.role === 'admin' && (
                <NavLink
                  to="/admin"
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                      isActive
                        ? 'bg-sky-50 dark:bg-sky-950/60 text-sky-800 dark:text-sky-300'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-slate-100'
                    }`
                  }
                >
                  <LayoutDashboard className="w-4 h-4 shrink-0" />
                  <span className="truncate">Admin Dashboard</span>
                </NavLink>
              )}
            </nav>
          </div>
        </div>

        <div className="p-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            className="flex-1 flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            <span>{theme === 'light' ? 'Dark mode' : 'Light mode'}</span>
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        {/* Top Bar (Desktop & Mobile) */}
        <header className="sticky top-0 z-20 h-14 lg:h-16 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 lg:px-8 flex items-center justify-between gap-4">
          {/* Left: Mobile Brand or Desktop Contextual Page Title */}
          <div className="flex items-center gap-3 min-w-0">
            <Link
              to="/"
              className="lg:hidden flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white whitespace-nowrap shrink-0"
            >
              <span className="w-8 h-8 rounded-lg bg-teal-600 text-white flex items-center justify-center">
                <Activity className="w-4 h-4" />
              </span>
              <span className="font-display">HealthLens</span>
            </Link>
            <h2 className="hidden lg:block text-sm font-semibold text-slate-800 dark:text-slate-100 truncate">
              {pageTitle}
            </h2>
          </div>

          {/* Center: Desktop Global Search */}
          <form
            onSubmit={handleGlobalSearch}
            className="hidden md:flex items-center flex-1 max-w-md relative"
          >
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
            <input
              type="search"
              value={globalQuery}
              onChange={(e) => setGlobalQuery(e.target.value)}
              placeholder="Search diseases, symptoms, or topics..."
              aria-label="Global health search"
              className="w-full pl-10 pr-4 py-2 text-sm rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-500 border border-transparent focus:border-teal-500 focus:bg-white dark:focus:bg-slate-900 focus:outline-none transition-colors"
            />
          </form>

          {/* Right: Primary Action & Mobile Controls */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
              className="lg:hidden min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
            </button>

            <Link
              to={user ? '/account' : '/account'}
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium bg-teal-600 hover:bg-teal-700 text-white transition-colors whitespace-nowrap shrink-0"
            >
              <User className="w-4 h-4" />
              <span>{user ? user.name.split(' ')[0] : 'Sign In'}</span>
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="lg:hidden min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8 pb-24 lg:pb-10">
          {children}
        </main>

        {/* Quiet Desktop Footer */}
        <footer className="hidden lg:block border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 mt-auto">
          <div className="max-w-7xl mx-auto px-8 py-5 flex items-center justify-between gap-6 text-xs text-slate-500 dark:text-slate-400">
            <p>
              HealthLens — Trusted health awareness and disease education. Not a substitute for
              professional medical care.
            </p>
            <div className="flex items-center gap-5 shrink-0">
              <Link to="/prevention" className="hover:text-teal-700 dark:hover:text-teal-400">
                Prevention
              </Link>
              <Link to="/education" className="hover:text-teal-700 dark:hover:text-teal-400">
                Education
              </Link>
              <Link to="/emergency" className="hover:text-teal-700 dark:hover:text-teal-400">
                Emergency Info
              </Link>
              <Link to="/contact" className="hover:text-teal-700 dark:hover:text-teal-400">
                Contact
              </Link>
            </div>
          </div>
        </footer>
      </div>

      {/* Mobile Slide-Over Drawer for Secondary Tools */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex justify-end">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] bg-white dark:bg-slate-900 h-full shadow-xl flex flex-col z-10 border-l border-slate-200 dark:border-slate-800">
            <div className="h-14 px-4 flex items-center justify-between border-b border-slate-200 dark:border-slate-800">
              <span className="font-display font-bold text-slate-900 dark:text-white">
                Explore HealthLens
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close menu"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-5">
              <form onSubmit={handleGlobalSearch} className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="search"
                  value={globalQuery}
                  onChange={(e) => setGlobalQuery(e.target.value)}
                  placeholder="Search diseases or symptoms..."
                  className="w-full pl-9 pr-3 py-2.5 text-sm rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </form>

              <div className="space-y-1">
                {[...PRIMARY_NAV, ...TOOLS_NAV].map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.to === '/'}
                      onClick={() => setMobileMenuOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium ${
                          isActive
                            ? 'bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300'
                            : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`
                      }
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{item.label}</span>
                    </NavLink>
                  );
                })}
                {user?.role === 'admin' && (
                  <NavLink
                    to="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium text-sky-700 dark:text-sky-300 bg-sky-50/70 dark:bg-sky-950/50"
                  >
                    <LayoutDashboard className="w-4 h-4 shrink-0" />
                    <span>Admin Dashboard</span>
                  </NavLink>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Fixed Bottom Tab Bar */}
      <nav
        aria-label="Mobile Navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 pb-safe"
      >
        <div className="grid grid-cols-5 h-16 items-center">
          {MOBILE_TABS.map((tab) => {
            const Icon = tab.icon;
            return (
              <NavLink
                key={tab.to}
                to={tab.to}
                end={tab.end}
                className={({ isActive }) =>
                  `flex flex-col items-center justify-center min-h-[48px] gap-1 text-[11px] font-medium transition-colors ${
                    isActive
                      ? 'text-teal-700 dark:text-teal-400'
                      : 'text-slate-500 dark:text-slate-400'
                  }`
                }
              >
                <Icon className="w-5 h-5" />
                <span className="truncate">{tab.label}</span>
              </NavLink>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
