import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  ChevronDown,
  ExternalLink,
  FileText,
  Globe,
  HelpCircle,
  PlayCircle,
  Search,
} from 'lucide-react';
import { api } from '../services/api';
import type { Article, Category, EducationalResource } from '../types/health';
import { useAuth } from '../context/AuthContext';
import { SafeImage } from '../components/SafeImage';
import { MedicalDisclaimer } from '../components/MedicalDisclaimer';

type EducationTab = 'articles' | 'guides' | 'videos' | 'faqs' | 'trusted';

export function EducationPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const articleSlugParam = searchParams.get('article');

  const { isArticleSaved, toggleBookmark } = useAuth();
  const [activeTab, setActiveTab] = useState<EducationTab>('articles');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const [categories, setCategories] = useState<Category[]>([]);
  const [articles, setArticles] = useState<Article[]>([]);
  const [resources, setResources] = useState<EducationalResource[]>([]);
  const [readingArticle, setReadingArticle] = useState<Article | null>(null);
  const [openFaqId, setOpenFaqId] = useState<number | null>(null);
  const [openResourceId, setOpenResourceId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get<{ categories: Category[] }>('/categories'),
      api.get<{ articles: Article[] }>('/articles'),
      api.get<{ resources: EducationalResource[] }>('/resources'),
    ])
      .then(([catRes, artRes, resRes]) => {
        setCategories(catRes.data.categories);
        setArticles(artRes.data.articles);
        setResources(resRes.data.resources);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!articleSlugParam) {
      setReadingArticle(null);
      return;
    }
    api
      .get<{ article: Article }>(`/articles/${articleSlugParam}`)
      .then((res) => setReadingArticle(res.data.article))
      .catch(() => setReadingArticle(null));
  }, [articleSlugParam]);

  const filteredArticles = useMemo(() => {
    return articles.filter((a) => {
      const matchesCat =
        selectedCategory === 'all' || a.categorySlug === selectedCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchesQ =
        !q ||
        a.title.toLowerCase().includes(q) ||
        a.summary.toLowerCase().includes(q) ||
        (a.categoryName || '').toLowerCase().includes(q);
      return matchesCat && matchesQ;
    });
  }, [articles, selectedCategory, searchQuery]);

  const guides = useMemo(
    () =>
      resources.filter(
        (r) =>
          r.type === 'guide' &&
          (!searchQuery.trim() ||
            r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            r.description.toLowerCase().includes(searchQuery.toLowerCase()))
      ),
    [resources, searchQuery]
  );

  const videos = useMemo(
    () =>
      resources.filter(
        (r) =>
          r.type === 'video' &&
          (!searchQuery.trim() ||
            r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            r.description.toLowerCase().includes(searchQuery.toLowerCase()))
      ),
    [resources, searchQuery]
  );

  const faqs = useMemo(
    () =>
      resources.filter(
        (r) =>
          r.type === 'faq' &&
          (!searchQuery.trim() ||
            r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            r.content.toLowerCase().includes(searchQuery.toLowerCase()))
      ),
    [resources, searchQuery]
  );

  const orgs = useMemo(
    () => resources.filter((r) => r.type === 'organization'),
    [resources]
  );

  // Full Article Reader View
  if (readingArticle) {
    const saved = isArticleSaved(readingArticle.id);
    const paragraphs = (readingArticle.content || '').split('\n\n').filter(Boolean);
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setSearchParams({})}
            className="inline-flex items-center gap-2 text-sm font-medium text-teal-700 dark:text-teal-400 hover:underline cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Health Education Library</span>
          </button>

          <button
            type="button"
            onClick={() => toggleBookmark('article', readingArticle.id)}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
              saved
                ? 'bg-teal-600 border-teal-600 text-white'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-teal-400'
            }`}
          >
            {saved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
            <span>{saved ? 'Saved Article' : 'Save Article'}</span>
          </button>
        </div>

        <article className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
          {readingArticle.imageUrl && (
            <div className="aspect-16/9 max-h-[380px] w-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <SafeImage
                src={readingArticle.imageUrl}
                alt={readingArticle.title}
                className="w-full h-full object-cover"
              />
            </div>
          )}
          <div className="p-6 sm:p-10 space-y-6">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-500 dark:text-slate-400">
                <span>{readingArticle.categoryName || 'Health Education'}</span>
                <span aria-hidden="true">·</span>
                <span>{readingArticle.readTimeMinutes} min read</span>
                <span aria-hidden="true">·</span>
                <span>Published {readingArticle.publishedAt}</span>
              </div>
              <h1 className="font-display text-2xl sm:text-4xl font-bold text-slate-900 dark:text-white leading-tight">
                {readingArticle.title}
              </h1>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                By {readingArticle.authorName} · {readingArticle.sourceName}
              </p>
            </div>

            <div className="space-y-4 text-base text-slate-700 dark:text-slate-200 leading-relaxed border-t border-slate-100 dark:border-slate-800 pt-6">
              {paragraphs.map((para, idx) => (
                <p key={idx} className="whitespace-pre-line">
                  {para}
                </p>
              ))}
            </div>
          </div>
        </article>

        <MedicalDisclaimer />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-ink dark:text-white">
          Health Education Library
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-3xl">
          Read clear health articles, practical awareness guides, educational video lessons,
          frequently asked questions, and trusted public health resources.
        </p>
      </div>

      {/* Tabs & Search Toolbar */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'articles', label: 'Articles', icon: BookOpen },
                { id: 'guides', label: 'Awareness Guides', icon: FileText },
                { id: 'videos', label: 'Video Lessons', icon: PlayCircle },
                { id: 'faqs', label: 'FAQs', icon: HelpCircle },
                { id: 'trusted', label: 'Trusted Sources', icon: Globe },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    activeTab === tab.id
                      ? 'bg-teal-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter library..."
              aria-label="Filter educational resources"
              className="w-full h-10 pl-10 pr-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:border-teal-600 focus:outline-none"
            />
          </div>
        </div>

        {activeTab === 'articles' && (
          <div className="flex flex-wrap gap-1.5 pt-1 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                selectedCategory === 'all'
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              All Topics
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.slug)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                  selectedCategory === cat.slug
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Tab Content */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="h-72 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 animate-pulse"
            />
          ))}
        </div>
      ) : activeTab === 'articles' ? (
        filteredArticles.length === 0 ? (
          <div className="p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center text-sm text-slate-600 dark:text-slate-400">
            No articles matched your filter. Try selecting &ldquo;All Topics&rdquo;.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredArticles.map((article) => {
              const saved = isArticleSaved(article.id);
              return (
                <article
                  key={article.id}
                  className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="aspect-4/3 bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      {article.imageUrl ? (
                        <SafeImage src={article.imageUrl} alt={article.title} className="w-full h-full object-cover" />
                      ) : (
                        <div className="relative w-full h-full bg-ink grid-paper flex items-end p-5">
                          <span className="font-display text-2xl font-bold leading-tight text-white/90 line-clamp-3">
                            {article.title}
                          </span>
                          <span className="absolute top-4 right-4 w-3 h-3 rounded-full bg-turmeric" aria-hidden="true" />
                        </div>
                      )}
                    </div>
                    <div className="p-5 space-y-2.5">
                      <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span>
                          {article.categoryName || 'Health'} · {article.readTimeMinutes} min read
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleBookmark('article', article.id)}
                          aria-label={saved ? 'Remove saved article' : 'Save article'}
                          className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                            saved
                              ? 'text-teal-700 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/60'
                              : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                          }`}
                        >
                          {saved ? (
                            <BookmarkCheck className="w-4 h-4" />
                          ) : (
                            <Bookmark className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSearchParams({ article: article.slug })}
                        className="text-left cursor-pointer"
                      >
                        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white hover:text-teal-700 dark:hover:text-teal-400 transition-colors leading-snug">
                          {article.title}
                        </h2>
                      </button>
                      <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-3">
                        {article.summary}
                      </p>
                    </div>
                  </div>
                  <div className="px-5 py-3.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                    <span className="text-slate-500 dark:text-slate-400 truncate">
                      {article.authorName}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSearchParams({ article: article.slug })}
                      className="font-semibold text-teal-700 dark:text-teal-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Read article
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )
      ) : activeTab === 'guides' ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {guides.map((guide) => (
            <div
              key={guide.id}
              className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3 flex flex-col justify-between"
            >
              <div className="space-y-2.5">
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {guide.categoryName} · {guide.durationLabel || 'Quick Guide'}
                </div>
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  {guide.title}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300">{guide.description}</p>
                <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed pt-2 border-t border-slate-100 dark:border-slate-800">
                  {guide.content}
                </p>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 pt-2">{guide.sourceOrg}</p>
            </div>
          ))}
        </div>
      ) : activeTab === 'videos' ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {videos.map((vid) => {
            const expanded = openResourceId === vid.id;
            return (
              <div
                key={vid.id}
                className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col justify-between"
              >
                <div className="p-6 space-y-3">
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span>{vid.categoryName}</span>
                    <span>{vid.durationLabel || 'Video Lesson'}</span>
                  </div>
                  <div className="w-11 h-11 rounded-xl bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 flex items-center justify-center">
                    <PlayCircle className="w-6 h-6" />
                  </div>
                  <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                    {vid.title}
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300">{vid.description}</p>
                  {expanded && (
                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/80 text-xs text-slate-700 dark:text-slate-200 whitespace-pre-line leading-relaxed">
                      {vid.content}
                    </div>
                  )}
                </div>
                <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setOpenResourceId(expanded ? null : vid.id)}
                    className="font-semibold text-teal-700 dark:text-teal-400 hover:underline cursor-pointer"
                  >
                    {expanded ? 'Hide lesson notes' : 'Read lesson notes'}
                  </button>
                  {vid.externalUrl && (
                    <a
                      href={vid.externalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300 hover:text-teal-700"
                    >
                      <span>Source</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : activeTab === 'faqs' ? (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
          {faqs.map((faq) => {
            const isOpen = openFaqId === faq.id;
            return (
              <div key={faq.id} className="p-5 sm:p-6">
                <button
                  type="button"
                  onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                  className="w-full flex items-center justify-between gap-4 text-left cursor-pointer"
                >
                  <div>
                    <p className="text-xs text-teal-700 dark:text-teal-400 font-medium mb-1">
                      {faq.categoryName}
                    </p>
                    <h2 className="font-display font-bold text-base text-slate-900 dark:text-white">
                      {faq.title}
                    </h2>
                  </div>
                  <ChevronDown
                    className={`w-5 h-5 text-slate-400 shrink-0 transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
                    {faq.content}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {orgs.map((org) => (
            <div
              key={org.id}
              className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3"
            >
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {org.categoryName} · {org.sourceOrg}
              </div>
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                {org.title}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {org.content}
              </p>
              {org.externalUrl && (
                <a
                  href={org.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 dark:text-teal-400 hover:underline pt-1"
                >
                  <span>Visit official health portal</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
              )}
            </div>
          ))}
        </div>
      )}

      <MedicalDisclaimer />
    </div>
  );
}
