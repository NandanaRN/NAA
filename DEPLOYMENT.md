# Natyakshetra Arts Academy deployment

The website uses React, Vite and Supabase Auth, Postgres, Realtime and Storage. Only the Supabase project URL and public anon/publishable key belong in the browser. Never add a service-role key to a `VITE_` variable.

## 1. Configure Supabase

1. Create a Supabase project and back it up before changing an existing project.
2. Inspect existing tables, then run [`supabase/schema.sql`](./supabase/schema.sql) in the Supabase SQL Editor as the project owner. It creates admin authorization, content, news, registration and storage policies while retaining the existing public blog/review tables.
3. In **Authentication → Settings → User Signups**, disable public sign-ups.
4. In **Authentication → Users**, create the administrator with the email `admin@natyakshetra.com` through this trusted process. Set a temporary password privately; do not share it in chat or source control. Do not add a public sign-up form.
5. In SQL Editor, authorize that existing Auth account:

   ```sql
   insert into public.admin_profiles (id, email, name, role, password_last_changed)
   select id, email, 'Natyakshetra Administrator', 'admin', now() - interval '181 days'
   from auth.users
   where lower(email) = lower('admin@natyakshetra.com');
   ```

   Confirm that one profile row was inserted. The old timestamp forces a password change on first sign-in; the Auth password-change trigger then records future changes. Use `founder` as the role only for a separately authorized founder account.
6. Copy the Project URL and anon/publishable key from **Project Settings → API**.
7. On the first authorized dashboard visit, review and save the starter art forms, journey entries and team members to initialize the managed content.
8. Configure registration event details and keep registration closed until payment instructions have been checked.

## 2. Configure the website

For local development, copy `.env.example` to `.env` and set:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-public-anon-or-publishable-key
```

In Vercel, add those same variables to the project, then use:

- Build command: `npm run build`
- Output directory: `dist`

### Trial enquiry emails

The "Book a Trial" form saves each enquiry to `public.trial_requests` (re-run `supabase/schema.sql`) and emails it via `/api/trial-request` (Vercel function `api/trial-request.js`, or Express with `npm start`). Add these server-side variables in Vercel (and `.env` locally):

```env
RESEND_API_KEY=re_...                       # from resend.com
ENQUIRY_TO_EMAIL=natyakshetraartsacademy.naa@gmail.com
ENQUIRY_FROM_EMAIL=NAA Website <onboarding@resend.dev>
```

Until a domain is verified in Resend, `onboarding@resend.dev` can only deliver to the email address of the Resend account owner. Verify a domain and change `ENQUIRY_FROM_EMAIL` to send to any inbox.

`vercel.json` rewrites direct routes such as `/login`, `/admin` and `/register` to the SPA entry point.

## 3. Run locally

```sh
npm ci
npm run dev
```

The Vite server prints its local URL. Admin login is at `/login`; the protected editor is at `/admin`. Supabase is required for sign-in and persistent updates.

## 4. Security and operations

- Admin role and password age are checked against `admin_profiles`. Database policies reject dashboard access when the password is older than 180 days.
- Admins are provisioned in Supabase Auth and explicitly authorized in `admin_profiles`; public account creation must stay disabled.
- `public-content` contains public website images. `payment-screenshots` is private; only authorized admins can read short-lived signed URLs.
- Registration inserts are accepted only while the configured registration is open, and new records are constrained to `Pending Verification`. The database also checks that the referenced screenshot exists in the private bucket and is stored under that registration's UUID. Payment review is manual.
- Admin dashboard content is stored in `art_forms`, `journey_items` and `team_members`; public sections subscribe to Realtime updates and refetch at page load.
- `server/api.js` exposes only a health endpoint. Supabase owns authentication, persistence and access policies.

## 5. Release verification

Verify in the configured Supabase project:

1. Unauthorized users cannot access `/admin`; authorized admin and founder accounts can.
2. Expired accounts must change their password before dashboard use. Voluntary password changes and logout work.
3. CRUD, ordering, active toggles, image uploads and Realtime updates work for art forms, journey, team and news.
4. Registration is blocked while closed and can be submitted while open. UTR and screenshot persist; screenshot URLs are not public.
5. Admins can inspect evidence, update verification status and export filtered registration data.
6. Test desktop and mobile layouts and direct route loading after deployment.

Live Auth, RLS, Storage and payment/WhatsApp flows require the real Supabase project and cannot be verified from a local build alone.
