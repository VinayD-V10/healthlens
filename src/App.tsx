import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';
import { AppLayout } from './layouts/AppLayout';
import { HomePage } from './pages/HomePage';
import { CategoriesPage } from './pages/CategoriesPage';
import { SearchPage } from './pages/SearchPage';
import { DiseaseDetailPage } from './pages/DiseaseDetailPage';
import { SymptomExplorerPage } from './pages/SymptomExplorerPage';
import { PreventionPage } from './pages/PreventionPage';
import { EducationPage } from './pages/EducationPage';
import { AccountPage } from './pages/AccountPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { ComparePage } from './pages/ComparePage';
import { QuizPage } from './pages/QuizPage';
import { AssistantPage } from './pages/AssistantPage';
import { EmergencyPage } from './pages/EmergencyPage';
import { ContactPage } from './pages/ContactPage';
import { NotFoundPage } from './pages/NotFoundPage';

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <AppLayout>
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
            </AppLayout>
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
