export interface Category {
  id: number;
  slug: string;
  name: string;
  description: string;
  iconName: string;
  colorTheme: string;
  displayOrder: number;
  diseaseCount?: number;
}

export interface Symptom {
  id: number;
  slug: string;
  name: string;
  bodySystem: string;
  simpleExplanation: string;
  isUrgentFlag: boolean;
  frequency?: string;
}

export interface DiseaseSource {
  name: string;
  url: string;
}

export interface Disease {
  id: number;
  slug: string;
  categoryId: number;
  category: {
    id: number;
    name: string;
    slug: string;
    iconName: string;
    colorTheme: string;
  } | null;
  name: string;
  summary: string;
  introduction: string;
  causes: string[];
  riskFactors: string[];
  preventionMethods: string[];
  treatmentOverview: string;
  whenToSeeDoctor: string;
  emergencySigns: string[];
  sources: DiseaseSource[];
  isUrgentWarning: boolean;
  viewCount: number;
  lastReviewedAt: string;
  createdAt?: string;
  symptoms?: Symptom[];
  matchedSymptoms?: string[];
  matchCount?: number;
}

export interface PreventionTip {
  id: number;
  slug: string;
  topic: string;
  title: string;
  summary: string;
  details: string;
  actionSteps: string[];
  seasonTag: string;
  imageUrl: string | null;
  isDailyHighlight: boolean;
}

export interface Article {
  id: number;
  slug: string;
  categoryId?: number | null;
  categoryName?: string | null;
  categorySlug?: string | null;
  title: string;
  summary: string;
  content?: string;
  authorName: string;
  sourceName: string;
  readTimeMinutes: number;
  imageUrl: string | null;
  isFeatured?: boolean;
  viewCount?: number;
  publishedAt: string;
}

export interface EducationalResource {
  id: number;
  type: 'guide' | 'video' | 'faq' | 'organization';
  categoryName: string;
  title: string;
  description: string;
  content: string;
  externalUrl: string | null;
  durationLabel: string | null;
  sourceOrg: string;
}

export interface UserProfile {
  id: number;
  uid: string;
  name: string;
  email: string;
  role: 'user' | 'admin' | string;
  avatarUrl: string | null;
  analyticsConsent: boolean;
}

export interface SavedDiseaseItem {
  bookmarkId: number;
  savedAt: string;
  id: number;
  slug: string;
  name: string;
  summary: string;
  categoryName: string | null;
}

export interface SavedArticleItem {
  bookmarkId: number;
  savedAt: string;
  id: number;
  slug: string;
  title: string;
  summary: string;
  readTimeMinutes: number;
  sourceName: string;
}

export interface RecentDiseaseItem {
  viewedAt: string;
  id: number;
  slug: string;
  name: string;
  summary: string;
  categoryName: string | null;
}
