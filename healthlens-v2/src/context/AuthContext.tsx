import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onIdTokenChanged, signInWithPopup, signOut as firebaseSignOut } from 'firebase/auth';
import { auth, googleAuthProvider } from '../lib/firebase';
import { api, extractErrorMessage, setAuthToken } from '../services/api';
import type {
  RecentDiseaseItem,
  SavedArticleItem,
  SavedDiseaseItem,
  UserProfile,
} from '../types/health';
import { useToast } from './ToastContext';

interface AuthContextValue {
  user: UserProfile | null;
  loading: boolean;
  savedDiseases: SavedDiseaseItem[];
  savedArticles: SavedArticleItem[];
  recentDiseases: RecentDiseaseItem[];
  compareSlugs: string[];
  signInWithGoogle: () => Promise<boolean>;
  loginWithEmail: (email: string, password: string) => Promise<boolean>;
  registerWithEmail: (name: string, email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  toggleBookmark: (itemType: 'disease' | 'article', itemId: number) => Promise<boolean>;
  isDiseaseSaved: (diseaseId: number) => boolean;
  isArticleSaved: (articleId: number) => boolean;
  toggleCompareSlug: (slug: string, name?: string) => void;
  clearCompare: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);
const TOKEN_KEY = 'hl-session';
const COMPARE_KEY = 'hl-compare';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { showToast } = useToast();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [savedDiseases, setSavedDiseases] = useState<SavedDiseaseItem[]>([]);
  const [savedArticles, setSavedArticles] = useState<SavedArticleItem[]>([]);
  const [recentDiseases, setRecentDiseases] = useState<RecentDiseaseItem[]>([]);
  const [compareSlugs, setCompareSlugs] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(COMPARE_KEY);
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore
    }
    return ['high-blood-pressure', 'type-2-diabetes'];
  });

  useEffect(() => {
    try {
      localStorage.setItem(COMPARE_KEY, JSON.stringify(compareSlugs));
    } catch {
      // ignore
    }
  }, [compareSlugs]);

  const clearLocalSession = () => {
    try {
      localStorage.removeItem(TOKEN_KEY);
    } catch {
      // ignore
    }
  };
  const saveLocalSession = (token: string) => {
    try {
      localStorage.setItem(TOKEN_KEY, token);
    } catch {
      // ignore
    }
  };

  const refreshProfile = useCallback(async () => {
    try {
      const { data } = await api.get('/auth/me');
      setUser(data.user);
      setSavedDiseases(data.savedDiseases ?? []);
      setSavedArticles(data.savedArticles ?? []);
      setRecentDiseases(data.recentDiseases ?? []);
    } catch (err) {
      // An expired or invalid saved session: forget it so the user can sign in again cleanly
      if ((err as { response?: { status?: number } })?.response?.status === 401) {
        try {
          localStorage.removeItem(TOKEN_KEY);
        } catch {
          // ignore
        }
        setAuthToken(null);
      }
      setUser(null);
      setSavedDiseases([]);
      setSavedArticles([]);
      setRecentDiseases([]);
    }
  }, []);

  useEffect(() => {
    let localToken: string | null = null;
    try {
      localToken = localStorage.getItem(TOKEN_KEY);
    } catch {
      // ignore
    }

    // 1) Restore an email/password session saved on this device
    if (localToken) {
      setAuthToken(localToken);
      refreshProfile().finally(() => setLoading(false));
    }

    // 2) Firebase (Google) sessions; onIdTokenChanged also fires when the hourly token refreshes
    let unsubscribe: () => void = () => {};
    try {
      unsubscribe = onIdTokenChanged(auth, async (firebaseUser) => {
        if (firebaseUser) {
          try {
            const idToken = await firebaseUser.getIdToken();
            setAuthToken(idToken);
            await refreshProfile();
          } catch {
            setAuthToken(null);
            setUser(null);
          }
        }
        if (!localToken) setLoading(false);
      });
    } catch {
      setLoading(false);
    }
    return () => unsubscribe();
  }, [refreshProfile]);

  const signInWithGoogle = async (): Promise<boolean> => {
    try {
      const result = await signInWithPopup(auth, googleAuthProvider);
      const idToken = await result.user.getIdToken();
      clearLocalSession();
      setAuthToken(idToken);
      await refreshProfile();
      showToast('Signed in with Google.', 'success');
      return true;
    } catch (err) {
      showToast(extractErrorMessage(err, 'Google sign-in was cancelled or could not be completed.'), 'error');
      return false;
    }
  };

  const loginWithEmail = async (email: string, password: string): Promise<boolean> => {
    try {
      const { data } = await api.post('/auth/login', { email, password });
      setAuthToken(data.token);
      saveLocalSession(data.token);
      await refreshProfile();
      showToast(data.message || 'Welcome back to HealthLens.', 'success');
      return true;
    } catch (err) {
      showToast(extractErrorMessage(err, 'Incorrect email or password.'), 'error');
      return false;
    }
  };

  const registerWithEmail = async (
    name: string,
    email: string,
    password: string
  ): Promise<boolean> => {
    try {
      const { data } = await api.post('/auth/register', { name, email, password });
      setAuthToken(data.token);
      saveLocalSession(data.token);
      await refreshProfile();
      showToast(data.message || 'Your account has been created.', 'success');
      return true;
    } catch (err) {
      showToast(extractErrorMessage(err, 'Could not create your account. Please try again.'), 'error');
      return false;
    }
  };

  const logout = async () => {
    try {
      await firebaseSignOut(auth);
    } catch {
      // Ignore if not signed in via Firebase
    }
    setAuthToken(null);
    clearLocalSession();
    setUser(null);
    setSavedDiseases([]);
    setSavedArticles([]);
    setRecentDiseases([]);
    showToast('You have been signed out.', 'info');
  };

  const toggleBookmark = async (
    itemType: 'disease' | 'article',
    itemId: number
  ): Promise<boolean> => {
    if (!user) {
      showToast('Please sign in to save diseases and articles to your account.', 'info');
      return false;
    }
    try {
      const { data } = await api.post('/user/bookmarks/toggle', { itemType, itemId });
      await refreshProfile();
      showToast(data.message, 'success');
      return Boolean(data.saved);
    } catch (err) {
      showToast(extractErrorMessage(err, 'Could not update your saved items.'), 'error');
      return false;
    }
  };

  const isDiseaseSaved = useCallback(
    (diseaseId: number) => savedDiseases.some((d) => d.id === diseaseId),
    [savedDiseases]
  );

  const isArticleSaved = useCallback(
    (articleId: number) => savedArticles.some((a) => a.id === articleId),
    [savedArticles]
  );

  const toggleCompareSlug = useCallback(
    (slug: string, name?: string) => {
      setCompareSlugs((prev) => {
        if (prev.includes(slug)) {
          showToast(`Removed ${name || 'condition'} from comparison.`, 'info');
          return prev.filter((s) => s !== slug);
        }
        if (prev.length >= 3) {
          showToast('You can compare up to 3 conditions at once.', 'info');
          return prev;
        }
        showToast(`Added ${name || 'condition'} to Compare.`, 'success');
        return [...prev, slug];
      });
    },
    [showToast]
  );

  const clearCompare = useCallback(() => setCompareSlugs([]), []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        savedDiseases,
        savedArticles,
        recentDiseases,
        compareSlugs,
        signInWithGoogle,
        loginWithEmail,
        registerWithEmail,
        logout,
        refreshProfile,
        toggleBookmark,
        isDiseaseSaved,
        isArticleSaved,
        toggleCompareSlug,
        clearCompare,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
