import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Title,
  Tooltip,
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import {
  Activity,
  BarChart3,
  BookOpen,
  Download,
  Edit3,
  FolderKanban,
  Lock,
  MessageSquare,
  Plus,
  Stethoscope,
  Trash2,
  Users,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { api, extractErrorMessage } from '../services/api';
import type { Article, Category, Disease, EducationalResource, Symptom } from '../types/health';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

type AdminTab = 'analytics' | 'diseases' | 'categories' | 'articles' | 'users';
type DateRange = '7d' | '30d' | '90d' | 'all';

interface AnalyticsPayload {
  range: string;
  summary: {
    totalUsers: number;
    totalDiseases: number;
    totalCategories: number;
    totalArticles: number;
    totalSymptoms: number;
    totalSearches: number;
    totalArticleViews: number;
    totalDiseaseViews: number;
  };
  dailySearches: Array<{ day: string; count: number }>;
  monthlySearches: Array<{ month: string; count: number }>;
  topSearchedDiseases: Array<{ diseaseId: number; name: string; searchCount: number; views: number }>;
  popularCategories: Array<{ categoryId: number; name: string; searchCount: number }>;
  userRegistrations: Array<{ day: string; count: number }>;
  articleActivity: Array<{ id: number; title: string; viewCount: number; publishedAt: string }>;
  recentActivities: Array<{
    id: number;
    query: string;
    source: string;
    resultCount: number;
    createdAt: string;
    categoryName: string | null;
  }>;
}

interface AdminUserRow {
  id: number;
  name: string;
  email: string;
  role: string;
  createdAt: string;
}

interface FeedbackRow {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  type: string;
  rating: number | null;
  createdAt: string;
}

const DOUGHNUT_COLORS = [
  '#0f7f6e',
  '#f2b33d',
  '#3d6fb6',
  '#c2415d',
  '#7a5cc4',
  '#5fb39b',
  '#d97a2b',
  '#163a44',
];

export function AdminDashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const { theme } = useTheme();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<AdminTab>('analytics');
  const [dateRange, setDateRange] = useState<DateRange>('30d');
  const [trendMode, setTrendMode] = useState<'daily' | 'monthly'>('daily');

  const [analytics, setAnalytics] = useState<AnalyticsPayload | null>(null);
  const [diseases, setDiseases] = useState<Disease[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [symptoms, setSymptoms] = useState<Symptom[]>([]);
  const [articles, setArticles] = useState<Article[]>([]);
  const [resources, setResources] = useState<EducationalResource[]>([]);
  const [adminUsers, setAdminUsers] = useState<AdminUserRow[]>([]);
  const [feedbackList, setFeedbackList] = useState<FeedbackRow[]>([]);
  const [loading, setLoading] = useState(true);

  // Disease form state
  const [editingDiseaseId, setEditingDiseaseId] = useState<number | null>(null);
  const [dName, setDName] = useState('');
  const [dCategoryId, setDCategoryId] = useState<number>(1);
  const [dSummary, setDSummary] = useState('');
  const [dIntro, setDIntro] = useState('');
  const [dCauses, setDCauses] = useState('');
  const [dRiskFactors, setDRiskFactors] = useState('');
  const [dPrevention, setDPrevention] = useState('');
  const [dTreatment, setDTreatment] = useState('');
  const [dDoctor, setDDoctor] = useState('');
  const [dSymptomIds, setDSymptomIds] = useState<number[]>([]);

  // Category & Symptom form state
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [symName, setSymName] = useState('');
  const [symSystem, setSymSystem] = useState('General');
  const [symDesc, setSymDesc] = useState('');
  const [symUrgent, setSymUrgent] = useState(false);

  // Article & Resource form state
  const [artTitle, setArtTitle] = useState('');
  const [artCategoryId, setArtCategoryId] = useState<string>('');
  const [artSummary, setArtSummary] = useState('');
  const [artContent, setArtContent] = useState('');
  const [artAuthor, setArtAuthor] = useState('HealthLens Medical Desk');
  const [artSource, setArtSource] = useState('WHO / CDC Aligned');

  const [resType, setResType] = useState<'guide' | 'video' | 'faq' | 'organization'>('guide');
  const [resCategory, setResCategory] = useState('General Health');
  const [resTitle, setResTitle] = useState('');
  const [resDesc, setResDesc] = useState('');
  const [resContent, setResContent] = useState('');
  const [resOrg, setResOrg] = useState('HealthLens Editorial');

  const loadAnalytics = useCallback(async (range: DateRange) => {
    const { data } = await api.get<AnalyticsPayload>('/admin/analytics', { params: { range } });
    setAnalytics(data);
  }, []);

  const loadAllAdminData = useCallback(async () => {
    setLoading(true);
    try {
      const [
        analyticsRes,
        diseasesRes,
        categoriesRes,
        symptomsRes,
        articlesRes,
        resourcesRes,
        usersRes,
        feedbackRes,
      ] = await Promise.all([
        api.get<AnalyticsPayload>('/admin/analytics', { params: { range: dateRange } }),
        api.get<{ diseases: Disease[] }>('/diseases'),
        api.get<{ categories: Category[] }>('/categories'),
        api.get<{ symptoms: Symptom[] }>('/symptoms'),
        api.get<{ articles: Article[] }>('/articles'),
        api.get<{ resources: EducationalResource[] }>('/resources'),
        api.get<{ users: AdminUserRow[] }>('/admin/users'),
        api.get<{ messages: FeedbackRow[] }>('/admin/feedback'),
      ]);
      setAnalytics(analyticsRes.data);
      setDiseases(diseasesRes.data.diseases);
      setCategories(categoriesRes.data.categories);
      if (categoriesRes.data.categories[0]) {
        setDCategoryId((prev) => prev || categoriesRes.data.categories[0].id);
      }
      setSymptoms(symptomsRes.data.symptoms);
      setArticles(articlesRes.data.articles);
      setResources(resourcesRes.data.resources);
      setAdminUsers(usersRes.data.users);
      setFeedbackList(feedbackRes.data.messages);
    } catch (err) {
      showToast(extractErrorMessage(err, 'Unable to load admin workspace.'), 'error');
    } finally {
      setLoading(false);
    }
  }, [dateRange, showToast]);

  useEffect(() => {
    if (user?.role === 'admin') {
      loadAllAdminData();
    } else if (!authLoading) {
      setLoading(false);
    }
  }, [user, authLoading, loadAllAdminData]);

  useEffect(() => {
    if (user?.role === 'admin') {
      loadAnalytics(dateRange).catch(() => {});
    }
  }, [dateRange, user, loadAnalytics]);

  const handleDownloadCsv = async () => {
    try {
      const response = await api.get('/admin/analytics/export', {
        params: { range: dateRange },
        responseType: 'blob',
      });
      const blob = new Blob([response.data], { type: 'text/csv;charset=utf-8;' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `healthlens-analytics-${dateRange}.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      showToast('Analytics CSV report downloaded.', 'success');
    } catch (err) {
      showToast(extractErrorMessage(err, 'Could not download CSV report.'), 'error');
    }
  };

  const resetDiseaseForm = () => {
    setEditingDiseaseId(null);
    setDName('');
    setDSummary('');
    setDIntro('');
    setDCauses('');
    setDRiskFactors('');
    setDPrevention('');
    setDTreatment('');
    setDDoctor('');
    setDSymptomIds([]);
  };

  const startEditDisease = (d: Disease) => {
    setEditingDiseaseId(d.id);
    setDName(d.name);
    setDCategoryId(d.categoryId);
    setDSummary(d.summary);
    setDIntro(d.introduction);
    setDCauses(d.causes.join('\n'));
    setDRiskFactors(d.riskFactors.join('\n'));
    setDPrevention(d.preventionMethods.join('\n'));
    setDTreatment(d.treatmentOverview);
    setDDoctor(d.whenToSeeDoctor);
    setDSymptomIds([]);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveDisease = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: dName,
      categoryId: Number(dCategoryId),
      summary: dSummary,
      introduction: dIntro,
      causes: dCauses.split('\n').map((s) => s.trim()).filter(Boolean),
      riskFactors: dRiskFactors.split('\n').map((s) => s.trim()).filter(Boolean),
      preventionMethods: dPrevention.split('\n').map((s) => s.trim()).filter(Boolean),
      treatmentOverview: dTreatment,
      whenToSeeDoctor: dDoctor,
      emergencySigns: [],
      sources: [{ name: 'World Health Organization', url: 'https://www.who.int/health-topics' }],
      symptomIds: dSymptomIds.length > 0 ? dSymptomIds : undefined,
    };

    try {
      if (editingDiseaseId) {
        await api.put(`/admin/diseases/${editingDiseaseId}`, payload);
        showToast('Disease updated successfully.', 'success');
      } else {
        await api.post('/admin/diseases', payload);
        showToast('New disease added to HealthLens.', 'success');
      }
      resetDiseaseForm();
      await loadAllAdminData();
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    }
  };

  const handleDeleteDisease = async (id: number) => {
    try {
      await api.delete(`/admin/diseases/${id}`);
      showToast('Disease removed.', 'info');
      await loadAllAdminData();
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    }
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/admin/categories', { name: catName, description: catDesc });
      setCatName('');
      setCatDesc('');
      showToast('Category added.', 'success');
      await loadAllAdminData();
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    }
  };

  const handleDeleteCategory = async (id: number) => {
    try {
      await api.delete(`/admin/categories/${id}`);
      showToast('Category removed.', 'info');
      await loadAllAdminData();
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    }
  };

  const handleAddSymptom = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/admin/symptoms', {
        name: symName,
        bodySystem: symSystem,
        simpleExplanation: symDesc,
        isUrgentFlag: symUrgent,
      });
      setSymName('');
      setSymDesc('');
      setSymUrgent(false);
      showToast('Symptom added.', 'success');
      await loadAllAdminData();
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    }
  };

  const handleDeleteSymptom = async (id: number) => {
    try {
      await api.delete(`/admin/symptoms/${id}`);
      showToast('Symptom deleted.', 'info');
      await loadAllAdminData();
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    }
  };

  const handlePublishArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/admin/articles', {
        title: artTitle,
        categoryId: artCategoryId ? Number(artCategoryId) : null,
        summary: artSummary,
        content: artContent,
        authorName: artAuthor,
        sourceName: artSource,
        readTimeMinutes: Math.max(2, Math.round(artContent.split(/\s+/).length / 180)),
      });
      setArtTitle('');
      setArtSummary('');
      setArtContent('');
      showToast('Article published.', 'success');
      await loadAllAdminData();
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    }
  };

  const handleDeleteArticle = async (id: number) => {
    try {
      await api.delete(`/admin/articles/${id}`);
      showToast('Article deleted.', 'info');
      await loadAllAdminData();
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    }
  };

  const handleAddResource = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/admin/resources', {
        type: resType,
        categoryName: resCategory,
        title: resTitle,
        description: resDesc,
        content: resContent,
        sourceOrg: resOrg,
      });
      setResTitle('');
      setResDesc('');
      setResContent('');
      showToast('Educational resource added.', 'success');
      await loadAllAdminData();
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    }
  };

  const handleDeleteResource = async (id: number) => {
    try {
      await api.delete(`/admin/resources/${id}`);
      showToast('Educational resource removed.', 'info');
      await loadAllAdminData();
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    }
  };

  const handleToggleUserRole = async (targetUser: AdminUserRow) => {
    const nextRole = targetUser.role === 'admin' ? 'user' : 'admin';
    try {
      await api.patch(`/admin/users/${targetUser.id}/role`, { role: nextRole });
      showToast(`Updated ${targetUser.name} to ${nextRole}.`, 'success');
      await loadAllAdminData();
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    }
  };

  if (authLoading || loading) {
    return (
      <div className="space-y-4">
        <div className="h-24 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="h-28 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 animate-pulse"
            />
          ))}
        </div>
      </div>
    );
  }

  if (!user || user.role !== 'admin') {
    return (
      <div className="max-w-lg mx-auto py-12 text-center p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 mx-auto flex items-center justify-center">
          <Lock className="w-6 h-6" />
        </div>
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          Administrator Access Required
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          Please sign in with an administrator account to manage HealthLens diseases, articles,
          users, and live database analytics.
        </p>
        <Link
          to="/account"
          className="inline-flex px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold"
        >
          Go to Account Sign In
        </Link>
      </div>
    );
  }

  const axisColor = theme === 'dark' ? '#8a9e9a' : '#627773';
  const gridColor = theme === 'dark' ? 'rgba(184,199,195,0.12)' : 'rgba(14,42,51,0.07)';

  const commonChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: { color: axisColor, font: { size: 12 } },
      },
    },
    scales: {
      x: { ticks: { color: axisColor }, grid: { color: gridColor } },
      y: { beginAtZero: true, ticks: { color: axisColor, precision: 0 }, grid: { color: gridColor } },
    },
  };

  const trendLabels =
    trendMode === 'daily'
      ? (analytics?.dailySearches ?? []).map((r) => r.day.slice(5))
      : (analytics?.monthlySearches ?? []).map((r) => r.month);

  const trendValues =
    trendMode === 'daily'
      ? (analytics?.dailySearches ?? []).map((r) => r.count)
      : (analytics?.monthlySearches ?? []).map((r) => r.count);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-ink dark:text-white">
            Admin Dashboard & Analytics
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Manage medical content and review privacy-safe, aggregate database analytics.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center p-1 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            {(['7d', '30d', '90d', 'all'] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setDateRange(r)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  dateRange === r
                    ? 'bg-teal-600 text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {r === 'all' ? 'All Time' : r.toUpperCase()}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleDownloadCsv}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold hover:opacity-90 whitespace-nowrap cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download CSV</span>
          </button>
        </div>
      </div>

      {/* KPI Summary Strip */}
      {analytics && (
        <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {[
            { label: 'Total Users', value: analytics.summary.totalUsers, icon: Users },
            { label: 'Total Diseases', value: analytics.summary.totalDiseases, icon: Stethoscope },
            { label: 'Categories', value: analytics.summary.totalCategories, icon: FolderKanban },
            { label: 'Articles', value: analytics.summary.totalArticles, icon: BookOpen },
            { label: 'Total Searches', value: analytics.summary.totalSearches, icon: Activity },
          ].map((kpi) => {
            const Icon = kpi.icon;
            return (
              <div
                key={kpi.label}
                className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2"
              >
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>{kpi.label}</span>
                  <Icon className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                </div>
                <p className="font-mono text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
                  {kpi.value.toLocaleString()}
                </p>
              </div>
            );
          })}
        </section>
      )}

      {/* Admin Navigation Tabs */}
      <div className="flex flex-wrap gap-1.5 border-b border-slate-200 dark:border-slate-800 pb-3">
        {(
          [
            { id: 'analytics', label: 'Analytics & Reports', icon: BarChart3 },
            { id: 'diseases', label: `Diseases (${diseases.length})`, icon: Stethoscope },
            { id: 'categories', label: 'Categories & Symptoms', icon: FolderKanban },
            { id: 'articles', label: 'Articles & Resources', icon: BookOpen },
            { id: 'users', label: `Users & Inbox (${adminUsers.length})`, icon: Users },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-teal-600 text-white'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-teal-400'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: ANALYTICS */}
      {activeTab === 'analytics' && analytics && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Search Activity Line Chart */}
            <div className="lg:col-span-8 p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                    {trendMode === 'daily' ? 'Daily Search Activity' : 'Monthly Search Activity'}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Aggregate anonymous search & exploration volume from PostgreSQL
                  </p>
                </div>
                <div className="flex p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800">
                  <button
                    type="button"
                    onClick={() => setTrendMode('daily')}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer ${
                      trendMode === 'daily'
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white'
                        : 'text-slate-500'
                    }`}
                  >
                    Daily
                  </button>
                  <button
                    type="button"
                    onClick={() => setTrendMode('monthly')}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer ${
                      trendMode === 'monthly'
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white'
                        : 'text-slate-500'
                    }`}
                  >
                    Monthly
                  </button>
                </div>
              </div>
              <div className="h-64">
                <Line
                  data={{
                    labels: trendLabels,
                    datasets: [
                      {
                        label: 'Searches & Views',
                        data: trendValues,
                        borderColor: '#0f7f6e',
                        backgroundColor: 'rgba(15, 127, 110, 0.14)',
                        fill: true,
                        tension: 0.3,
                      },
                    ],
                  }}
                  options={commonChartOptions}
                />
              </div>
            </div>

            {/* Popular Categories Doughnut Chart */}
            <div className="lg:col-span-4 p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
              <div>
                <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  Popular Disease Categories
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Share of searches across categories
                </p>
              </div>
              <div className="h-64 flex items-center justify-center">
                <Doughnut
                  data={{
                    labels: analytics.popularCategories.map((c) => c.name),
                    datasets: [
                      {
                        data: analytics.popularCategories.map((c) => c.searchCount),
                        backgroundColor: DOUGHNUT_COLORS,
                        borderWidth: 0,
                      },
                    ],
                  }}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                      legend: {
                        position: 'bottom',
                        labels: { color: axisColor, boxWidth: 10, font: { size: 11 } },
                      },
                    },
                  }}
                />
              </div>
            </div>
          </div>

          {/* Most Searched Diseases & Article Activity */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
              <div>
                <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  Most Searched Diseases
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Conditions receiving the highest educational lookup activity
                </p>
              </div>
              <div className="h-64">
                <Bar
                  data={{
                    labels: analytics.topSearchedDiseases.map((d) =>
                      d.name.length > 22 ? `${d.name.slice(0, 22)}…` : d.name
                    ),
                    datasets: [
                      {
                        label: 'Search Activity',
                        data: analytics.topSearchedDiseases.map((d) => d.searchCount),
                        backgroundColor: '#163a44',
                        borderRadius: 6,
                      },
                    ],
                  }}
                  options={commonChartOptions}
                />
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
              <div>
                <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  Educational Article Reads
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Total reads across HealthLens library articles (
                  {analytics.summary.totalArticleViews.toLocaleString()} total reads)
                </p>
              </div>
              <div className="h-64">
                <Bar
                  data={{
                    labels: analytics.articleActivity.map((a) =>
                      a.title.length > 22 ? `${a.title.slice(0, 22)}…` : a.title
                    ),
                    datasets: [
                      {
                        label: 'Article Views',
                        data: analytics.articleActivity.map((a) => a.viewCount),
                        backgroundColor: '#f2b33d',
                        borderRadius: 6,
                      },
                    ],
                  }}
                  options={commonChartOptions}
                />
              </div>
            </div>
          </div>

          {/* Recent Anonymous Activities Table */}
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Recent Anonymous Portal Activity
              </h2>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                No personal user details recorded
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="py-2.5 pr-4 font-medium">Search / Topic</th>
                    <th className="py-2.5 pr-4 font-medium">Category</th>
                    <th className="py-2.5 pr-4 font-medium">Source</th>
                    <th className="py-2.5 pr-4 font-medium text-right">Results</th>
                    <th className="py-2.5 font-medium text-right">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {analytics.recentActivities.map((act) => (
                    <tr key={act.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="py-2.5 pr-4 font-medium text-slate-900 dark:text-white capitalize">
                        {act.query}
                      </td>
                      <td className="py-2.5 pr-4 text-slate-600 dark:text-slate-300">
                        {act.categoryName || 'General'}
                      </td>
                      <td className="py-2.5 pr-4 text-slate-500 dark:text-slate-400 capitalize">
                        {act.source.replace('_', ' ')}
                      </td>
                      <td className="py-2.5 pr-4 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                        {act.resultCount}
                      </td>
                      <td className="py-2.5 text-right font-mono text-xs tabular-nums text-slate-500">
                        {new Date(act.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: MANAGE DISEASES */}
      {activeTab === 'diseases' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleSaveDisease}
            className="lg:col-span-5 p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                {editingDiseaseId ? 'Edit Disease Guide' : 'Add New Disease'}
              </h2>
              {editingDiseaseId && (
                <button
                  type="button"
                  onClick={resetDiseaseForm}
                  className="text-xs text-slate-500 hover:underline cursor-pointer"
                >
                  Cancel edit
                </button>
              )}
            </div>

            <div className="space-y-3 text-sm">
              <input
                type="text"
                required
                value={dName}
                onChange={(e) => setDName(e.target.value)}
                placeholder="Disease name (e.g. Seasonal Allergies)"
                className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
              />
              <select
                value={dCategoryId}
                onChange={(e) => setDCategoryId(Number(e.target.value))}
                className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <textarea
                required
                rows={2}
                value={dSummary}
                onChange={(e) => setDSummary(e.target.value)}
                placeholder="Short 1-sentence plain-English summary"
                className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
              />
              <textarea
                required
                rows={3}
                value={dIntro}
                onChange={(e) => setDIntro(e.target.value)}
                placeholder="Simple introduction explaining the condition clearly"
                className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
              />
              <textarea
                required
                rows={2}
                value={dCauses}
                onChange={(e) => setDCauses(e.target.value)}
                placeholder="Causes (one per line)"
                className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
              />
              <textarea
                required
                rows={2}
                value={dRiskFactors}
                onChange={(e) => setDRiskFactors(e.target.value)}
                placeholder="Risk factors (one per line)"
                className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
              />
              <textarea
                required
                rows={2}
                value={dPrevention}
                onChange={(e) => setDPrevention(e.target.value)}
                placeholder="Prevention methods (one per line)"
                className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
              />
              <textarea
                required
                rows={2}
                value={dTreatment}
                onChange={(e) => setDTreatment(e.target.value)}
                placeholder="General treatment overview"
                className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
              />
              <textarea
                required
                rows={2}
                value={dDoctor}
                onChange={(e) => setDDoctor(e.target.value)}
                placeholder="When to contact a doctor"
                className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
              />

              <div className="space-y-1.5">
                <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
                  Link related symptoms (optional)
                </p>
                <div className="max-h-32 overflow-y-auto p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 grid grid-cols-1 gap-1">
                  {symptoms.map((s) => (
                    <label key={s.id} className="flex items-center gap-2 text-xs cursor-pointer">
                      <input
                        type="checkbox"
                        checked={dSymptomIds.includes(s.id)}
                        onChange={() =>
                          setDSymptomIds((prev) =>
                            prev.includes(s.id)
                              ? prev.filter((id) => id !== s.id)
                              : [...prev, s.id]
                          )
                        }
                        className="accent-teal-600"
                      />
                      <span>{s.name}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="w-full h-11 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{editingDiseaseId ? 'Update Disease' : 'Save Disease Guide'}</span>
            </button>
          </form>

          <div className="lg:col-span-7 p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Published Diseases ({diseases.length})
            </h2>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {diseases.map((d) => (
                <div key={d.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-sm text-slate-900 dark:text-white truncate">
                      {d.name}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {d.category?.name} · {d.viewCount} views · Reviewed {d.lastReviewedAt}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => startEditDisease(d)}
                      aria-label={`Edit ${d.name}`}
                      className="p-2 text-slate-500 hover:text-teal-700 rounded-lg cursor-pointer"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteDisease(d.id)}
                      aria-label={`Delete ${d.name}`}
                      className="p-2 text-slate-400 hover:text-rose-600 rounded-lg cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: CATEGORIES & SYMPTOMS */}
      {activeTab === 'categories' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-5">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Manage Categories ({categories.length})
            </h2>
            <form onSubmit={handleAddCategory} className="space-y-3">
              <input
                type="text"
                required
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                placeholder="New category name"
                className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              />
              <textarea
                required
                rows={2}
                value={catDesc}
                onChange={(e) => setCatDesc(e.target.value)}
                placeholder="Simple description"
                className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-teal-600 text-white text-xs font-semibold cursor-pointer"
              >
                Add Category
              </button>
            </form>
            <div className="divide-y divide-slate-100 dark:divide-slate-800 pt-2">
              {categories.map((c) => (
                <div key={c.id} className="py-2.5 flex items-center justify-between gap-2 text-sm">
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">{c.name}</p>
                    <p className="text-xs text-slate-500">{c.diseaseCount ?? 0} diseases</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteCategory(c.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-5">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Manage Symptoms ({symptoms.length})
            </h2>
            <form onSubmit={handleAddSymptom} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  required
                  value={symName}
                  onChange={(e) => setSymName(e.target.value)}
                  placeholder="Symptom name"
                  className="h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
                />
                <input
                  type="text"
                  required
                  value={symSystem}
                  onChange={(e) => setSymSystem(e.target.value)}
                  placeholder="Body system (e.g. Lungs)"
                  className="h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
                />
              </div>
              <input
                type="text"
                required
                value={symDesc}
                onChange={(e) => setSymDesc(e.target.value)}
                placeholder="Plain-English explanation"
                className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              />
              <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={symUrgent}
                  onChange={(e) => setSymUrgent(e.target.checked)}
                  className="accent-rose-600"
                />
                <span>Flag as urgent warning symptom in Symptom Explorer</span>
              </label>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-teal-600 text-white text-xs font-semibold cursor-pointer"
              >
                Add Symptom
              </button>
            </form>
            <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-80 overflow-y-auto">
              {symptoms.map((s) => (
                <div key={s.id} className="py-2.5 flex items-center justify-between gap-2 text-sm">
                  <div>
                    <p className="font-medium text-slate-900 dark:text-white">{s.name}</p>
                    <p className="text-xs text-slate-500">
                      {s.bodySystem} {s.isUrgentFlag ? '· Urgent flag' : ''}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteSymptom(s.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: ARTICLES & RESOURCES */}
      {activeTab === 'articles' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-5">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Publish Health Article ({articles.length})
            </h2>
            <form onSubmit={handlePublishArticle} className="space-y-3 text-sm">
              <input
                type="text"
                required
                value={artTitle}
                onChange={(e) => setArtTitle(e.target.value)}
                placeholder="Article title"
                className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
              />
              <select
                value={artCategoryId}
                onChange={(e) => setArtCategoryId(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
              >
                <option value="">General Health</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <input
                type="text"
                required
                value={artSummary}
                onChange={(e) => setArtSummary(e.target.value)}
                placeholder="Short summary"
                className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
              />
              <textarea
                required
                rows={4}
                value={artContent}
                onChange={(e) => setArtContent(e.target.value)}
                placeholder="Article content in plain English"
                className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
              />
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="text"
                  required
                  value={artAuthor}
                  onChange={(e) => setArtAuthor(e.target.value)}
                  placeholder="Author name"
                  className="h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                />
                <input
                  type="text"
                  required
                  value={artSource}
                  onChange={(e) => setArtSource(e.target.value)}
                  placeholder="Source reference"
                  className="h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl bg-teal-600 text-white text-xs font-semibold cursor-pointer"
              >
                Publish Article
              </button>
            </form>
            <div className="divide-y divide-slate-100 dark:divide-slate-800 pt-2">
              {articles.map((a) => (
                <div key={a.id} className="py-2.5 flex items-center justify-between gap-2 text-sm">
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900 dark:text-white truncate">{a.title}</p>
                    <p className="text-xs text-slate-500">
                      {a.viewCount ?? 0} reads · {a.publishedAt}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteArticle(a.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-5">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Educational Resources ({resources.length})
            </h2>
            <form onSubmit={handleAddResource} className="space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-2.5">
                <select
                  value={resType}
                  onChange={(e) => setResType(e.target.value as typeof resType)}
                  className="h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                >
                  <option value="guide">Awareness Guide</option>
                  <option value="video">Video Lesson</option>
                  <option value="faq">FAQ Entry</option>
                  <option value="organization">Trusted Organization</option>
                </select>
                <input
                  type="text"
                  required
                  value={resCategory}
                  onChange={(e) => setResCategory(e.target.value)}
                  placeholder="Topic label"
                  className="h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                />
              </div>
              <input
                type="text"
                required
                value={resTitle}
                onChange={(e) => setResTitle(e.target.value)}
                placeholder="Resource title or FAQ question"
                className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
              />
              <input
                type="text"
                required
                value={resDesc}
                onChange={(e) => setResDesc(e.target.value)}
                placeholder="Short description"
                className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
              />
              <textarea
                required
                rows={3}
                value={resContent}
                onChange={(e) => setResContent(e.target.value)}
                placeholder="Full guide text or FAQ answer"
                className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
              />
              <input
                type="text"
                required
                value={resOrg}
                onChange={(e) => setResOrg(e.target.value)}
                placeholder="Source organization"
                className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
              />
              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl bg-teal-600 text-white text-xs font-semibold cursor-pointer"
              >
                Add Resource
              </button>
            </form>
            <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-72 overflow-y-auto">
              {resources.map((r) => (
                <div key={r.id} className="py-2.5 flex items-center justify-between gap-2 text-sm">
                  <div className="min-w-0">
                    <p className="font-medium text-slate-900 dark:text-white truncate">{r.title}</p>
                    <p className="text-xs text-slate-500 capitalize">
                      {r.type} · {r.sourceOrg}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteResource(r.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: USERS & FEEDBACK INBOX */}
      {activeTab === 'users' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Registered Accounts ({adminUsers.length})
            </h2>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {adminUsers.map((u) => (
                <div key={u.id} className="py-3 flex items-center justify-between gap-3 text-sm">
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900 dark:text-white truncate">{u.name}</p>
                    <p className="text-xs text-slate-500 truncate">
                      {u.email} · {u.role}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={u.id === user.id}
                    onClick={() => handleToggleUserRole(u)}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-teal-400 disabled:opacity-40 whitespace-nowrap cursor-pointer"
                  >
                    {u.role === 'admin' ? 'Make User' : 'Make Admin'}
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-teal-600" />
              <span>Feedback & Contact Inbox ({feedbackList.length})</span>
            </h2>
            {feedbackList.length === 0 ? (
              <p className="text-sm text-slate-500">No feedback or contact messages received yet.</p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-96 overflow-y-auto">
                {feedbackList.map((fb) => (
                  <div key={fb.id} className="py-3 space-y-1">
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span className="font-medium text-slate-800 dark:text-slate-200">
                        {fb.name} ({fb.email})
                      </span>
                      <span className="capitalize">
                        {fb.type}
                        {fb.rating ? ` · ${fb.rating}/5` : ''}
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      {fb.subject}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {fb.message}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
