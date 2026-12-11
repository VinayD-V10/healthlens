# HealthLens — Disease Search and Health Awareness Portal

HealthLens is a full-stack healthcare education web application that helps users understand diseases, explore common symptoms safely, learn prevention habits, read trusted health articles, and review privacy-safe analytics.

> **Medical Education Notice:** HealthLens provides health education and general information. It does not replace professional medical advice, diagnosis or treatment.

## Architecture

- **Frontend:** React 19, TypeScript, React Router, Axios, Tailwind CSS v4 (Light & Dark themes), Chart.js (`react-chartjs-2`), Lucide Icons
- **Backend:** Node.js, Express.js REST API, Zod input validation, Express Rate Limit, bcryptjs + JWT authentication, Firebase Admin SDK verification, server-side Gemini API (`@google/genai`)
- **Database:** Cloud SQL for PostgreSQL managed via Drizzle ORM (`src/db/schema.ts`)

## Key Features

- **Home Dashboard:** Editorial hero with global disease search, 8 disease categories, recently updated guides, daily prevention tip, and featured health articles.
- **Disease Search & Categories:** Search by disease name, symptom, or keyword with category filters, bookmarking, and side-by-side comparison.
- **Disease Information Guides:** Plain-English introduction, causes, symptoms, risk factors, prevention steps, treatment overview, doctor visit guidance, emergency warning signs, and WHO/CDC/NHS/NIH sources.
- **Educational Symptom Explorer:** Multi-select symptom search with urgent symptom detection and educational condition matching (no diagnostic claims or probabilities).
- **Prevention & Health Education Library:** 8 prevention pillars with daily checklists, full health articles, awareness guides, video lessons, interactive FAQs, and trusted public health organizations.
- **User Accounts:** Google Sign-In (Firebase Auth) and Email/Password Sign-Up/Login (bcrypt + JWT) with PostgreSQL-backed saved diseases, saved articles, recently viewed history, and privacy consent controls.
- **Admin Dashboard & Chart.js Analytics:** Role-protected management for diseases, categories, symptoms, articles, educational resources, users, and feedback inbox, plus Chart.js analytics with date range filters and CSV report downloads.
- **HealthLens AI Assistant:** Optional Gemini-powered plain-English health education assistant via the backend.

## Local Development (Windows 11 / macOS / Linux)

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure environment variables (Cloud SQL credentials `SQL_HOST`, `SQL_USER`, `SQL_PASSWORD`, `SQL_DB_NAME`, and optional `GEMINI_API_KEY` and `JWT_SECRET`).
3. Start the full-stack server on port 3000:
   ```bash
   npm run dev
   ```
4. Build for production:
   ```bash
   npm run build
   npm start
   ```
