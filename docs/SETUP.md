# Setting up WatchDesk (first beta)

Two free accounts are needed. Nothing here costs money.

## 1. Supabase (database, login, photos)

1. Go to https://supabase.com and sign up (free plan).
2. **New project**: name `watchdesk`, region **Southeast Asia (Singapore)**, make a strong database password and save it in your password manager.
3. Then either let Claude do the rest in the Claude app's browser (you only sign in), or do it yourself:
   - **SQL Editor** → paste all of `supabase/migrations/20261210000000_beta.sql` → **Run**.
   - **Authentication → Sign In / Providers → Email**: keep "Confirm email" on. Minimum password length 8.
   - **Authentication → URL Configuration**: Site URL = the app's address (from Vercel, step 2). Add `http://localhost:3000/**` and the Vercel address with `/**` to Redirect URLs.
   - **Authentication → Emails → Templates**: on the free plan, templates can only be edited after setting up custom SMTP. Until then the default emails work: sign-up links confirm the email from any browser, but a password-reset link must be opened in the same browser where it was asked for. Once custom SMTP is set up, paste `supabase/templates/confirmation.html` into "Confirm signup" and `supabase/templates/recovery.html` into "Reset password" so links work in any browser.
   - **Project Settings → API**: copy the Project URL and the publishable (anon) key into Vercel (step 2). The secret/service-role key is **not** needed by the app; never paste it anywhere.

Free-plan limits to know: the built-in email sender sends only a few emails per hour, enough for 2–3 beta dealers. Before inviting more, connect a free email service (custom SMTP). Free projects pause after a week with no use; any visit wakes them.

## 2. Vercel (hosting)

1. Go to https://vercel.com, sign up with GitHub (free Hobby plan).
2. Import the `watchdesk` repository. Add environment variables `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
3. Deploy only after Franklin says go. Turn on **Deployment Protection** so previews need a Vercel login.

## Developing locally

Needs Docker and the Supabase CLI.

```bash
npm install
supabase start          # local database, login, storage and a fake inbox at http://127.0.0.1:54324
cp .env.example .env.local   # URL http://127.0.0.1:54321 and the publishable key from `supabase status`
npm run dev
npm test                # money and rules (no database needed)
npm run test:db         # tenant isolation and sales rules against the local Supabase
```

## Current setup (2026-12-10)
- Supabase project `watchdesk` (free, Tokyo region). Beta migration applied through the SQL editor. Confirm email on, minimum password 8. Site URL `https://watchdesk-ten.vercel.app`; redirect URLs: that address, `https://*-watch-desk.vercel.app/**` (previews) and `http://localhost:3000/**`.
- Vercel project `watchdesk` (Hobby), production branch `main`, address https://watchdesk-ten.vercel.app. Environment variables set for Production and Preview.
