# DoseAI Waitlist

Premium Vite + React landing page for the DoseAI waitlist.

## Local setup

1. Install dependencies:

```bash
npm install
```

2. Create a local env file:

```bash
cp .env.example .env
```

3. Add the required Supabase values:

```bash
VITE_SUPABASE_URL=your-project-url
VITE_SUPABASE_ANON_KEY=your-anon-key
```

4. Create the waitlist table and insert policy in Supabase using:

`supabase/waitlist_signups.sql`

5. Start the site:

```bash
npm run dev
```

## Production deployment

Target platform: Vercel

1. Import this folder as a Vercel project.
2. Set these environment variables in Vercel:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
3. Deploy.

Vercel will detect the Vite app automatically. No server runtime is required.

## Current behavior

- Waitlist signups are stored in Supabase only.
- Duplicate signups show a friendly success message.
- Public users can insert rows, but the site does not expose the list for reading.
- If env vars are missing, development shows a setup hint while production shows a generic temporary-unavailable state.
