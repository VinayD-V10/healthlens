# HealthLens — health, explained plainly

HealthLens is a health-education website. It has plain-English guides to over 200 conditions, a symptom explorer, prevention habits, articles and FAQs, emergency warning signs, an AI assistant, user accounts and an admin dashboard.

> **Medical education notice:** HealthLens gives general health information. It does not diagnose and does not replace a doctor.

## Run it (Windows, macOS or Linux)

You need **Node.js 20 or newer**: https://nodejs.org

```bash
npm install
npm run dev
```

Open **http://localhost:3000**. That's all: no database setup and no API keys.

The first time it starts, HealthLens creates its own database in the `.data` folder and loads the starter library (over 200 conditions, 150 symptoms, 10 prevention guides, 8 articles, FAQs and trusted sources).

### Become the admin

The **first account you create** (Sign in → Create account) becomes the admin. Once you're signed in, a dashboard icon appears in the header. From there you can add or edit conditions, symptoms, categories, articles and resources, manage users, read feedback, and see anonymous search analytics with CSV export.

This applies only on your own computer. On a hosted database nobody becomes admin by signing up. Create your account first, set `ADMIN_EMAIL` to its email on the host, then redeploy.

### Production

```bash
npm run build
npm start
```

## Put it on Vercel

Set the project's Root Directory to `healthlens-v2`. Vercel then builds the site by itself. Search, all guides, first aid and the symptom explorer run inside the website, so they work without the server and offline after the first visit.

- **AI search and answers:** add `GEMINI_API_KEY` under *Settings → Environment Variables* in Vercel, then redeploy. The words people type are sent to Google Gemini, so say this in your privacy notice.
- **Accounts, saved guides, feedback and the admin dashboard** turn on when a PostgreSQL database is connected in Vercel under *Storage* and the site is redeployed. `api/index.js` runs the Express server there. The build creates the tables and loads the library.

Search wording is in `src/shared/symptomPhrases.ts`, first-aid steps are in `src/shared/firstAid.ts` and `moreFirstAid.ts`, matched to conditions in `diseaseFirstAid.ts`, and added guides are in `src/db/seed-data/more/`. Raise `LIBRARY_VERSION` in `src/shared/library.ts` after adding guides.

**Before a public launch:** ask a qualified doctor to review the guides and first-aid steps.

## Optional settings

Copy `.env.example` to `.env`. Every setting is optional.

| Setting | What it does |
|---|---|
| `GEMINI_API_KEY` | Turns on Gemini for the AI assistant. Without it, the assistant answers from the HealthLens library and still flags emergency signs. |
| `GEMINI_MODEL` | Gemini model to use (default `gemini-flash-latest`). |
| `JWT_SECRET` | Signs login sessions. If you leave it out, one is created for you. |
| `ADMIN_EMAIL` | Hosted database: the account with this email becomes an admin at the next deploy. |
| `DATABASE_URL`, `HEALTHLENS_DATABASE_URL`, `POSTGRES_URL` or `SQL_HOST`/`SQL_USER`/`SQL_PASSWORD`/`SQL_DB_NAME` | Use your own PostgreSQL instead of the built-in database. Tables and starter content are created automatically. |
| `PORT` | Server port (default 3000). |

**Google sign-in** uses the Firebase project in `firebase-applet-config.json`. Sign-in only works on domains listed in that project's Firebase Console under *Authentication → Settings → Authorized domains*. `localhost` is allowed by default; add your real domain when you deploy. Email/password accounts work everywhere without any setup.

## What's inside

- **Frontend:** React 19, TypeScript, React Router, Tailwind CSS v4 (light and dark themes), Chart.js, Lucide icons
- **Backend:** Express REST API, Zod validation, rate limiting, bcrypt + JWT auth, Firebase Admin token checks, Gemini through `@google/genai`
- **Database:** PostgreSQL through Drizzle ORM. If you don't connect your own database, it uses the embedded PGlite. Schema: `src/db/schema.ts`. Migrations: `drizzle/`. Starter content: `src/db/seed-data/`.

### Useful scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start in development mode with hot reload |
| `npm run build` / `npm start` | Make a production build, then serve it |
| `npm run lint` | Type-check the project |
| `npm run db:generate` | Make a new SQL migration after you edit `schema.ts` |

To reset the built-in database to fresh starter content, stop the server and delete the `.data` folder.
