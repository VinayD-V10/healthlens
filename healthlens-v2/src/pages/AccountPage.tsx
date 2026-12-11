import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  Clock,
  LayoutDashboard,
  LogOut,
  ShieldCheck,
  Trash2,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api, extractErrorMessage } from '../services/api';

export function AccountPage() {
  const {
    user,
    loading,
    savedDiseases,
    savedArticles,
    recentDiseases,
    signInWithGoogle,
    loginWithEmail,
    registerWithEmail,
    logout,
    refreshProfile,
  } = useAuth();
  const { showToast } = useToast();

  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [editName, setEditName] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim() || (authMode === 'register' && !name.trim())) {
      showToast('Please enter your details.', 'error');
      return;
    }
    setSubmitting(true);
    try {
      const ok =
        authMode === 'login'
          ? await loginWithEmail(email, password)
          : await registerWithEmail(name, email, password);
      if (ok) {
        setPassword('');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleRemoveBookmark = async (bookmarkId: number) => {
    try {
      await api.delete(`/user/bookmarks/${bookmarkId}`);
      await refreshProfile();
      showToast('Removed from your saved items.', 'info');
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSavingProfile(true);
    try {
      const nextName = editName.trim() || user.name;
      await api.patch('/auth/profile', { name: nextName });
      await refreshProfile();
      setEditName('');
      showToast('Your profile has been updated.', 'success');
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleToggleConsent = async () => {
    if (!user) return;
    try {
      await api.patch('/auth/profile', { analyticsConsent: !user.analyticsConsent });
      await refreshProfile();
      showToast('Your privacy preference has been saved.', 'success');
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    }
  };

  if (loading) {
    return (
      <div className="max-w-xl mx-auto h-80 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 animate-pulse" />
    );
  }

  if (!user) {
    return (
      <div className="max-w-lg mx-auto py-4 space-y-6">
        <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-6">
          <div className="space-y-2 text-center">
            <div className="w-12 h-12 rounded-2xl bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 mx-auto flex items-center justify-center">
              <User className="w-6 h-6" />
            </div>
            <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              {authMode === 'login' ? 'Sign in to HealthLens' : 'Create your HealthLens account'}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Save disease guides, bookmark articles, and revisit your recently read health topics
              securely.
            </p>
          </div>

          {/* Google Sign-In (Firebase Auth) */}
          <button
            type="button"
            onClick={signInWithGoogle}
            className="w-full h-12 px-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-800 dark:text-white font-semibold text-sm flex items-center justify-center gap-3 transition-colors cursor-pointer"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
              />
            </svg>
            <span>Continue with Google</span>
          </button>

          <div className="relative flex items-center justify-center text-xs text-slate-400">
            <span className="w-full border-t border-slate-200 dark:border-slate-800" />
            <span className="px-3 bg-white dark:bg-slate-900 whitespace-nowrap">
              or use email & password
            </span>
            <span className="w-full border-t border-slate-200 dark:border-slate-800" />
          </div>

          {/* Mode Toggle */}
          <div className="grid grid-cols-2 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setAuthMode('login')}
              className={`py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                authMode === 'login'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setAuthMode('register')}
              className={`py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                authMode === 'register'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Create Account
            </button>
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            {authMode === 'register' && (
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Full name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:border-teal-600 focus:outline-none"
                />
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Email address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:border-teal-600 focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Password
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={authMode === 'register' ? 'At least 8 characters' : 'Your password'}
                className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:border-teal-600 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-12 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white font-semibold text-sm transition-colors cursor-pointer"
            >
              {submitting
                ? 'Please wait...'
                : authMode === 'login'
                  ? 'Sign In'
                  : 'Create Free Account'}
            </button>
          </form>

          <p className="text-xs text-center text-slate-500 dark:text-slate-400">
            Your password is securely encrypted and your personal reading list is never shared.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Profile Header */}
      <header className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-teal-600 text-white font-display font-bold text-xl flex items-center justify-center shrink-0">
            {user.name.slice(0, 1).toUpperCase()}
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {user.role === 'admin' ? 'Administrator Account' : 'HealthLens Member'}
            </p>
            <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              {user.name}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300">{user.email}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {user.role === 'admin' && (
            <Link
              to="/admin"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Open Admin Dashboard</span>
            </Link>
          )}
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </header>

      {/* Saved Diseases & Saved Articles */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Bookmark className="w-4 h-4 text-teal-600 dark:text-teal-400" />
              <span>Saved Diseases ({savedDiseases.length})</span>
            </h2>
            <Link
              to="/search"
              className="text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline"
            >
              Browse diseases
            </Link>
          </div>

          {savedDiseases.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-4">
              You have not saved any disease guides yet. Tap &ldquo;Save Guide&rdquo; on any disease
              page to keep it handy here.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {savedDiseases.map((item) => (
                <div
                  key={item.bookmarkId}
                  className="py-3 flex items-start justify-between gap-3 first:pt-0 last:pb-0"
                >
                  <Link to={`/diseases/${item.slug}`} className="min-w-0 flex-1 group">
                    <p className="text-xs text-slate-500 dark:text-slate-400">{item.categoryName}</p>
                    <p className="font-semibold text-sm text-slate-900 dark:text-white group-hover:text-teal-700 dark:group-hover:text-teal-400">
                      {item.name}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5">
                      {item.summary}
                    </p>
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleRemoveBookmark(item.bookmarkId)}
                    aria-label="Remove saved disease"
                    className="p-2 text-slate-400 hover:text-rose-600 rounded-lg cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-sky-600 dark:text-sky-400" />
              <span>Saved Articles ({savedArticles.length})</span>
            </h2>
            <Link
              to="/education"
              className="text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline"
            >
              Open library
            </Link>
          </div>

          {savedArticles.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-4">
              You have not saved any health articles yet. Save helpful guides in the Health
              Education Library to revisit them anytime.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {savedArticles.map((item) => (
                <div
                  key={item.bookmarkId}
                  className="py-3 flex items-start justify-between gap-3 first:pt-0 last:pb-0"
                >
                  <Link
                    to={`/education?article=${item.slug}`}
                    className="min-w-0 flex-1 group"
                  >
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {item.readTimeMinutes} min read · {item.sourceName}
                    </p>
                    <p className="font-semibold text-sm text-slate-900 dark:text-white group-hover:text-teal-700 dark:group-hover:text-teal-400">
                      {item.title}
                    </p>
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleRemoveBookmark(item.bookmarkId)}
                    aria-label="Remove saved article"
                    className="p-2 text-slate-400 hover:text-rose-600 rounded-lg cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Recently Viewed Diseases */}
      <section className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Clock className="w-4 h-4 text-slate-500" />
          <span>Recently Viewed Conditions</span>
        </h2>

        {recentDiseases.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Diseases you read while signed in will appear here for easy return access.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {recentDiseases.map((item) => (
              <Link
                key={item.id}
                to={`/diseases/${item.slug}`}
                className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-teal-400 dark:hover:border-teal-700 transition-colors flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-xs text-slate-500 dark:text-slate-400">{item.categoryName}</p>
                  <p className="font-semibold text-sm text-slate-900 dark:text-white truncate">
                    {item.name}
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Profile Settings & Privacy Consent */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form
          onSubmit={handleUpdateProfile}
          className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4"
        >
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Profile Details
          </h2>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Display name
            </label>
            <input
              type="text"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              placeholder={user.name}
              className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:border-teal-600 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={savingProfile || !editName.trim()}
            className="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white text-sm font-semibold cursor-pointer"
          >
            {savingProfile ? 'Saving...' : 'Save Name'}
          </button>
        </form>

        <section className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-teal-600 dark:text-teal-400" />
            <span>Privacy & Anonymous Search Analytics</span>
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            HealthLens never links your name or email to search analytics. You can choose whether
            anonymous topic counts from your searches help improve educational content.
          </p>
          <label className="flex items-center justify-between gap-4 pt-1 cursor-pointer">
            <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
              Contribute anonymous search counts
            </span>
            <input
              type="checkbox"
              checked={user.analyticsConsent}
              onChange={handleToggleConsent}
              className="w-5 h-5 accent-teal-600 rounded cursor-pointer"
            />
          </label>
        </section>
      </div>
    </div>
  );
}
