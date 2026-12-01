# Natyakshetra Arts Academy

Responsive academy website with a Supabase-backed administration area for public content, news and event registrations.

## Features

- Existing public website sections with managed art forms, journey and team content.
- Protected `/login` and `/admin` routes for explicitly authorized administrators.
- News & Updates publishing with drafts, pinning and category filters.
- Public event registration, UPI payment instructions and private screenshot collection.
- Admin-side manual payment verification and CSV export.
- Supabase RLS and separate public/private Storage buckets.

## Local setup

```sh
npm ci
Copy-Item .env.example .env
npm run dev
```

Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `.env`. For a project and admin account setup, see [DEPLOYMENT.md](./DEPLOYMENT.md).

## Admin access

Public sign-up is intentionally unavailable. Create accounts through Supabase Auth, then authorize them with a row in `admin_profiles`. `/admin` redirects to `/login` unless the active Auth user is authorized and has a current password.
