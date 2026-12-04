# NurseLearn Hub — student programmes and dashboard

## What's included
- Student registration with healthcare programme selection
- An optional custom programme field for students selecting "Other healthcare programme"
- Email confirmation and sign-in using Supabase Auth
- A basic student dashboard showing name, email and programme
- A `profiles` table with Row Level Security policies
- Placeholder cards for lessons, CBT, progress and clinical skills

## Deployment order
1. In Supabase Dashboard, open SQL Editor and run the complete contents of `setup.sql`.
2. Replace `index.html`, `styles.css` and `script.js` in the root of the GitHub repository.
3. Commit directly to the `main` branch and wait for GitHub Pages to publish.
4. Open the site and sign in with the existing confirmed student account. The profile row is created the first time the student signs in after the database table is ready.

## Supabase URL configuration
Site URL: `https://laushi994.github.io/nurselearn-hub/`
Redirect URL: `https://laushi994.github.io/nurselearn-hub/**`

## Security
The browser code contains only the Supabase project URL and publishable key. Never expose a secret/service-role key or database password. RLS restricts each authenticated student to their own profile row. Passwords are handled by Supabase Auth and are not stored in the profiles table.

## Current limits
This is an early student dashboard. Lessons, CBT question banks, progress tracking and administrative content publishing are not connected yet. Clinical material should be reviewed by qualified educators and must not replace supervised training or local protocols.
