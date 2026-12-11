# HealthLens — health, explained plainly

HealthLens is a health-education website. It has plain-English guides to 31 common conditions, a symptom explorer, prevention habits, articles and FAQs, emergency warning signs, an AI assistant, user accounts and an admin dashboard.

> **Medical education notice:** HealthLens gives general health information. It does not diagnose and does not replace a doctor.

## Run it (Windows, macOS or Linux)

You need **Node.js 20 or newer**: https://nodejs.org

```bash
npm install
npm run dev
```

Open **http://localhost:3000**. That's all: no database setup and no API keys.

The first time it starts, HealthLens creates its own database in the `.data` folder and loads the starter library (31 conditions, 62 symptoms, 10 prevention guides, 8 articles, FAQs and trusted sources).

### Become the admin

The **first account you create** (Sign in → Create account) becomes the admin. Once you're signed in, a dashboard icon appears in the header. From there you can add or edit conditions, symptoms, categories, articles and resources, manage users, read feedback, and see anonymous search analytics with CSV export.

You can also set `ADMIN_EMAIL` in `.env` so a particular email always gets the admin role.

### Production

```bash
npm run build
npm start
```

## Optional settings

Copy `.env.example` to `.env`. Every setting is optional.

| Setting | What it does |
|---|---|
| `GEMINI_API_KEY` | Turns on Gemini for the AI assistant. Without it, the assistant answers from the HealthLens library and still flags emergency signs. |
| `GEMINI_MODEL` | Gemini model to use (default `gemini-flash-latest`). |
| `JWT_SECRET` | Signs login sessions. If you leave it out, one is generated and saved in `.data/`. |
| `ADMIN_EMAIL` | This email always gets the admin role. |
| `DATABASE_URL` or `SQL_HOST`/`SQL_USER`/`SQL_PASSWORD`/`SQL_DB_NAME` | Use your own PostgreSQL instead of the built-in database. Tables and starter content are created automatically. |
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
