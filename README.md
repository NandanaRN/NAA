# Natyakshetra Arts Academy - Dance Academy Website 🎭

A modern, secure dance academy website with admin panel for managing blogs and reviews.

## ✨ Features

- 🎨 Beautiful, responsive design
- 📝 Blog + admin components (Supabase) ready to mount
- 🔒 Secure authentication with Supabase
- 📱 Mobile-friendly interface
- 🖼️ Optimised photo gallery and carousels
- ⭐ Student reviews section
- 🚀 Deployed on Vercel with serverless API

## 🛠️ Tech Stack

- **Frontend**: React + TypeScript + Vite
- **UI**: Tailwind CSS + shadcn/ui
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **API**: Vercel Serverless Functions
- **Hosting**: Vercel

## 🚀 Quick Start

### Local Development

```sh
# Step 1: Clone the repository
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory
cd natyakshetra-academy

# Step 3: Install dependencies
npm install

# Step 4: Setup environment variables
cp .env.example .env
# Edit .env with your Supabase credentials

# Step 5: Start development server
npm run dev
```

### Deploy to Production

See [DEPLOYMENT.md](./DEPLOYMENT.md) for step-by-step deployment instructions.

## 📚 Documentation

- [Deployment Guide](./DEPLOYMENT.md) - Supabase + Vercel deployment instructions

## 🔐 Admin panel (present, not mounted yet)

`src/components/AdminPanel.tsx` (Supabase login) and `src/components/Blogs.tsx`
(blog CRUD) are built, but the live entry `src/App.tsx` does not render them yet.
To enable them, import and mount both components in `src/App.tsx`.

## 📁 Project Structure

```
natyakshetra-academy/
├── public/                 # Photos served as-is (hero/, dance/, perform/, team/)
├── scripts/
│   └── optimize-images.mjs # Downscale + compress photos in place
├── server/
│   └── server.js           # Optional Express API (auth / blogs / reviews)
├── src/
│   ├── App.tsx             # Entry — renders every page section
│   ├── components/         # Section components (Hero, About, DanceForms, …)
│   │   ├── ui/             # shadcn/ui primitives
│   │   ├── Blogs.tsx       # Blog section (Supabase) — not mounted yet
│   │   └── AdminPanel.tsx  # Admin login panel — not mounted yet
│   └── lib/
│       ├── api.ts          # REST API client
│       ├── DanceData.ts    # Dance-form content
│       └── supabase.ts     # Supabase client setup
├── supabase/
│   └── schema.sql          # Database schema
└── index.html
```

## 🔒 Security

- ✅ Row Level Security (RLS) on Supabase
- ✅ JWT token authentication
- ✅ Secure API endpoints
- ✅ Environment variables for secrets
- ✅ Cannot be manipulated from browser console

## What technologies are used?

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS
- Supabase
- Vercel Serverless Functions
