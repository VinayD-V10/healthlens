import { relations } from 'drizzle-orm';
import {
  boolean,
  index,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

// 1. Roles table
export const roles = pgTable('roles', {
  id: serial('id').primaryKey(),
  name: text('name').notNull().unique(), // 'user' | 'admin'
  description: text('description').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 2. Users table (linked to Firebase Auth UID or email/password local UID)
export const users = pgTable(
  'users',
  {
    id: serial('id').primaryKey(),
    uid: text('uid').notNull().unique(),
    name: text('name').notNull(),
    email: text('email').notNull().unique(),
    passwordHash: text('password_hash'),
    roleId: integer('role_id').references(() => roles.id, { onDelete: 'set null' }),
    role: text('role').notNull().default('user'), // 'user' | 'admin'
    avatarUrl: text('avatar_url'),
    analyticsConsent: boolean('analytics_consent').notNull().default(true),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [index('idx_users_email').on(table.email)]
);

// 3. Categories table
export const categories = pgTable(
  'categories',
  {
    id: serial('id').primaryKey(),
    slug: text('slug').notNull().unique(),
    name: text('name').notNull(),
    description: text('description').notNull(),
    iconName: text('icon_name').notNull().default('Activity'),
    colorTheme: text('color_theme').notNull().default('teal'),
    displayOrder: integer('display_order').notNull().default(0),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [index('idx_categories_slug').on(table.slug)]
);

// 4. Diseases table
export const diseases = pgTable(
  'diseases',
  {
    id: serial('id').primaryKey(),
    slug: text('slug').notNull().unique(),
    categoryId: integer('category_id')
      .references(() => categories.id, { onDelete: 'cascade' })
      .notNull(),
    name: text('name').notNull(),
    summary: text('summary').notNull(),
    introduction: text('introduction').notNull(),
    causes: text('causes').notNull(), // JSON array of strings
    riskFactors: text('risk_factors').notNull(), // JSON array of strings
    preventionMethods: text('prevention_methods').notNull(), // JSON array of strings
    treatmentOverview: text('treatment_overview').notNull(),
    whenToSeeDoctor: text('when_to_see_doctor').notNull(),
    emergencySigns: text('emergency_signs').notNull(), // JSON array of strings
    sources: text('sources').notNull(), // JSON array of { name, url }
    isUrgentWarning: boolean('is_urgent_warning').notNull().default(false),
    viewCount: integer('view_count').notNull().default(0),
    lastReviewedAt: text('last_reviewed_at').notNull().default('2026-11-15'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('idx_diseases_category').on(table.categoryId),
    index('idx_diseases_name').on(table.name),
  ]
);

// 5. Symptoms table
export const symptoms = pgTable(
  'symptoms',
  {
    id: serial('id').primaryKey(),
    slug: text('slug').notNull().unique(),
    name: text('name').notNull(),
    bodySystem: text('body_system').notNull(),
    simpleExplanation: text('simple_explanation').notNull(),
    isUrgentFlag: boolean('is_urgent_flag').notNull().default(false),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('idx_symptoms_name').on(table.name)]
);

// 6. Disease-Symptoms join table
export const diseaseSymptoms = pgTable(
  'disease_symptoms',
  {
    id: serial('id').primaryKey(),
    diseaseId: integer('disease_id')
      .references(() => diseases.id, { onDelete: 'cascade' })
      .notNull(),
    symptomId: integer('symptom_id')
      .references(() => symptoms.id, { onDelete: 'cascade' })
      .notNull(),
    frequency: text('frequency').notNull().default('common'), // 'common' | 'occasional' | 'severe'
    notes: text('notes'),
  },
  (table) => [
    uniqueIndex('idx_disease_symptom_unique').on(table.diseaseId, table.symptomId),
    index('idx_ds_symptom').on(table.symptomId),
  ]
);

// 7. Prevention Tips table
export const preventionTips = pgTable('prevention_tips', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  topic: text('topic').notNull(),
  title: text('title').notNull(),
  summary: text('summary').notNull(),
  details: text('details').notNull(),
  actionSteps: text('action_steps').notNull(), // JSON array of strings
  seasonTag: text('season_tag').notNull().default('Year-round'),
  imageUrl: text('image_url'),
  isDailyHighlight: boolean('is_daily_highlight').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 8. Articles table
export const articles = pgTable(
  'articles',
  {
    id: serial('id').primaryKey(),
    slug: text('slug').notNull().unique(),
    categoryId: integer('category_id').references(() => categories.id, {
      onDelete: 'set null',
    }),
    title: text('title').notNull(),
    summary: text('summary').notNull(),
    content: text('content').notNull(),
    authorName: text('author_name').notNull(),
    sourceName: text('source_name').notNull(),
    readTimeMinutes: integer('read_time_minutes').notNull().default(4),
    imageUrl: text('image_url'),
    isFeatured: boolean('is_featured').notNull().default(false),
    viewCount: integer('view_count').notNull().default(0),
    publishedAt: text('published_at').notNull().default('2026-11-20'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [index('idx_articles_category').on(table.categoryId)]
);

// 9. Educational Resources table (guides, videos, FAQs, trusted organizations)
export const educationalResources = pgTable('educational_resources', {
  id: serial('id').primaryKey(),
  type: text('type').notNull(), // 'guide' | 'video' | 'faq' | 'organization'
  categoryName: text('category_name').notNull(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  content: text('content').notNull(),
  externalUrl: text('external_url'),
  durationLabel: text('duration_label'),
  sourceOrg: text('source_org').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 10. Bookmarks table
export const bookmarks = pgTable(
  'bookmarks',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    itemType: text('item_type').notNull(), // 'disease' | 'article'
    diseaseId: integer('disease_id').references(() => diseases.id, { onDelete: 'cascade' }),
    articleId: integer('article_id').references(() => articles.id, { onDelete: 'cascade' }),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('idx_bookmarks_user').on(table.userId)]
);

// 11. Search Logs table (privacy-first: no user IDs or PII stored)
export const searchLogs = pgTable(
  'search_logs',
  {
    id: serial('id').primaryKey(),
    query: text('query').notNull(),
    categoryId: integer('category_id').references(() => categories.id, {
      onDelete: 'set null',
    }),
    diseaseId: integer('disease_id').references(() => diseases.id, {
      onDelete: 'set null',
    }),
    resultCount: integer('result_count').notNull().default(0),
    source: text('source').notNull().default('search'), // 'search' | 'symptom_explorer' | 'category' | 'disease_view'
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    index('idx_search_logs_created').on(table.createdAt),
    index('idx_search_logs_disease').on(table.diseaseId),
  ]
);

// 12. Recently Viewed Diseases table (per-user history)
export const recentlyViewed = pgTable(
  'recently_viewed',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    diseaseId: integer('disease_id')
      .references(() => diseases.id, { onDelete: 'cascade' })
      .notNull(),
    viewedAt: timestamp('viewed_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('idx_recent_user_disease').on(table.userId, table.diseaseId),
    index('idx_recent_user').on(table.userId),
  ]
);

// 13. Feedback & Contact messages
export const feedbackMessages = pgTable('feedback_messages', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull(),
  subject: text('subject').notNull(),
  message: text('message').notNull(),
  type: text('type').notNull().default('feedback'), // 'feedback' | 'contact'
  rating: integer('rating'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Drizzle Relations
export const rolesRelations = relations(roles, ({ many }) => ({
  users: many(users),
}));

export const usersRelations = relations(users, ({ one, many }) => ({
  roleRef: one(roles, {
    fields: [users.roleId],
    references: [roles.id],
  }),
  bookmarks: many(bookmarks),
  recentlyViewed: many(recentlyViewed),
}));

export const categoriesRelations = relations(categories, ({ many }) => ({
  diseases: many(diseases),
  articles: many(articles),
}));

export const diseasesRelations = relations(diseases, ({ one, many }) => ({
  category: one(categories, {
    fields: [diseases.categoryId],
    references: [categories.id],
  }),
  diseaseSymptoms: many(diseaseSymptoms),
  bookmarks: many(bookmarks),
}));

export const symptomsRelations = relations(symptoms, ({ many }) => ({
  diseaseSymptoms: many(diseaseSymptoms),
}));

export const diseaseSymptomsRelations = relations(diseaseSymptoms, ({ one }) => ({
  disease: one(diseases, {
    fields: [diseaseSymptoms.diseaseId],
    references: [diseases.id],
  }),
  symptom: one(symptoms, {
    fields: [diseaseSymptoms.symptomId],
    references: [symptoms.id],
  }),
}));

export const articlesRelations = relations(articles, ({ one, many }) => ({
  category: one(categories, {
    fields: [articles.categoryId],
    references: [categories.id],
  }),
  bookmarks: many(bookmarks),
}));

export const bookmarksRelations = relations(bookmarks, ({ one }) => ({
  user: one(users, {
    fields: [bookmarks.userId],
    references: [users.id],
  }),
  disease: one(diseases, {
    fields: [bookmarks.diseaseId],
    references: [diseases.id],
  }),
  article: one(articles, {
    fields: [bookmarks.articleId],
    references: [articles.id],
  }),
}));

export const recentlyViewedRelations = relations(recentlyViewed, ({ one }) => ({
  user: one(users, {
    fields: [recentlyViewed.userId],
    references: [users.id],
  }),
  disease: one(diseases, {
    fields: [recentlyViewed.diseaseId],
    references: [diseases.id],
  }),
}));
