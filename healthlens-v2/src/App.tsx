import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';
import { AppLayout } from './layouts/AppLayout';
import { HomePage } from './pages/HomePage';
import { DiseaseDetailPage } from './pages/DiseaseDetailPage';

const CategoriesPage = lazy(() => import('./pages/CategoriesPage').then((m) => ({ default: m.CategoriesPage })));
const SearchPage = lazy(() => import('./pages/SearchPage').then((m) => ({ default: m.SearchPage })));
const SymptomExplorerPage = lazy(() => import('./pages/SymptomExplorerPage').then((m) => ({ default: m.SymptomExplorerPage })));
const PreventionPage = lazy(() => import('./pages/PreventionPage').then((m) => ({ default: m.PreventionPage })));
const EducationPage = lazy(() => import('./pages/EducationPage').then((m) => ({ default: m.EducationPage })));
const AccountPage = lazy(() => import('./pages/AccountPage').then((m) => ({ default: m.AccountPage })));
const AdminDashboardPage = lazy(() => import('./pages/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage })));
const ComparePage = lazy(() => import('./pages/ComparePage').then((m) => ({ default: m.ComparePage })));
const QuizPage = lazy(() => import('./pages/QuizPage').then((m) => ({ default: m.QuizPage })));
const AssistantPage = lazy(() => import('./pages/AssistantPage').then((m) => ({ default: m.AssistantPage })));
const EmergencyPage = lazy(() => import('./pages/EmergencyPage').then((m) => ({ default: m.EmergencyPage })));
const ContactPage = lazy(() => import('./pages/ContactPage').then((m) => ({ default: m.ContactPage })));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })));

function PageLoading() {
  return (
    <div className="space-y-4 animate-pulse" aria-label="Loading">
      <div className="h-12 w-2/3 rounded-xl bg-slate-200 dark:bg-slate-800" />
      <div className="h-5 w-1/2 rounded bg-slate-200 dark:bg-slate-800" />
      <div className="h-64 rounded-3xl bg-slate-200 dark:bg-slate-800" />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <AppLayout>
              <Suspense fallback={<PageLoading />}>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/categories" element={<CategoriesPage />} />
                <Route path="/categories/:slug" element={<CategoriesPage />} />
                <Route path="/search" element={<SearchPage />} />
                <Route path="/diseases/:slug" element={<DiseaseDetailPage />} />
                <Route path="/symptoms" element={<SymptomExplorerPage />} />
                <Route path="/prevention" element={<PreventionPage />} />
                <Route path="/education" element={<EducationPage />} />
                <Route path="/account" element={<AccountPage />} />
                <Route path="/admin" element={<AdminDashboardPage />} />
                <Route path="/compare" element={<ComparePage />} />
                <Route path="/quiz" element={<QuizPage />} />
                <Route path="/assistant" element={<AssistantPage />} />
                <Route path="/emergency" element={<EmergencyPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
              </Suspense>
            </AppLayout>
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
