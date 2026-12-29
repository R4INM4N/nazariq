# NAZARIQ — Business Intelligence SaaS

**See the market differently.**  
Mobile-responsive business intelligence, competitor tracking, market research, customer insights, sales analytics, CRM, analyst-reviewed recommendations, reporting, and secure Supabase user accounts.

## Stack
- **Frontend**: React 19 + TypeScript + Vite + Vanilla CSS (mobile-first responsive design)
- **Charts & Icons**: Recharts + Lucide Icons
- **Backend & Auth**: Supabase Auth + Postgres with Row-Level Security (RLS)
- **Hosting**: Free-tier Vercel (`vercel.json`) or Netlify (`public/_redirects`)

## Database Setup (Supabase)
1. Create a free project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** and run `supabase/migrations/001_initial_schema.sql`.
3. Copy your Project URL and Anon (Public) Key from **Project Settings → API**.

## Environment Variables
Create a `.env` file locally (or add them in Vercel/Netlify project settings):

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
```

*(If omitted, the app cleanly runs in transparent Preview Mode backed by browser `localStorage` with clearly labeled illustrative Ahmedabad sample data.)*

## Local Development & Build
```bash
npm install
npm run dev
npm run build
```

## Deploy to Free-Tier Hosting
- **Vercel**: Connect this repo or run `npx vercel --prod` with `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` set.
- **Netlify**: Connect this repo (build command: `npm run build`, publish dir: `dist`) or run `npx netlify deploy --prod --dir=dist`.
