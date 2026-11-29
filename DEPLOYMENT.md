# 🚀 Deployment Guide - Natyakshetra Arts Academy

Complete guide for deploying your Natyakshetra Arts Academy app to Vercel with Supabase.

## 📋 Prerequisites

- GitHub account
- Vercel account (sign up at [vercel.com](https://vercel.com))
- Supabase project (your existing project)

## 🚀 Deployment Steps

### 1. Prepare Supabase

Your Supabase project should already have:

- Authentication enabled
- `blogs` and `reviews` tables created
- Admin user created

Get your Supabase credentials:

1. Go to your Supabase project settings
2. API Settings → Copy:
   - Project URL
   - `anon` public key

### 2. Update Environment Variables

Update your `.env` file with Supabase credentials:

```env
# Supabase Configuration
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here

# API URL - for local development
VITE_API_URL=/api
```

### 3. Push to GitHub

```bash
git add .
git commit -m "Ready for deployment"
git push origin main
```

### 4. Deploy to Vercel

1. Go to [vercel.com](https://vercel.com) and sign in
2. Click "Add New" → "Project"
3. Import your GitHub repository `natyakshetra-academy`
4. Configure project:

   - **Framework Preset**: Vite
   - **Root Directory**: `./` (default)
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`

5. **Add Environment Variables** (click "Environment Variables"):

   ```
   VITE_SUPABASE_URL = https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY = your-anon-key-here
   VITE_API_URL = /api
   ```

6. Click "Deploy" and wait for deployment to complete

### 5. Verify Deployment

After deployment completes:

1. Vercel will provide your deployment URL: `https://your-app.vercel.app`
2. Test the following:
   - Homepage loads correctly
   - Navigation works
   - Blogs section displays
   - Reviews section displays
   - Admin login button appears when scrolling to contact section

### 6. Test Admin Login

1. Scroll to the contact section
2. Click the settings icon (admin button)
3. Login with your Supabase admin credentials
4. Verify you can:
   - Create/edit/delete blogs
   - Create/edit/delete reviews
   - Upload images

## 🏃 Local Development

### Start Development Server

```bash
# Install dependencies (first time only)
npm install

# Start Vite dev server
npm run dev
```

Visit: `http://localhost:5173`

### Start Backend Server (for testing locally)

```bash
# In a new terminal
cd server
npm install
node server.js
```

Update `.env` to use local API:

```env
VITE_API_URL=http://localhost:5000/api
```

## 🎯 Architecture

```
Frontend (Vite/React)
    ↓
Vercel Serverless Functions (/api/*)
    ↓
Supabase (Database + Auth)
```

**Components:**

- **Frontend**: React + Vite (hosted on Vercel)
- **Backend**: Vercel Serverless Functions (in `/api` folder)
- **Database**: Supabase PostgreSQL
- **Authentication**: Supabase Auth
- **Storage**: Supabase Storage (for images)

**Cost**: FREE! ✨

## 🔧 Common Issues

### API Routes Not Working

- Check that `/api` folder exists in your repository
- Verify `vercel.json` is correctly configured
- Check Vercel function logs in deployment dashboard

### Supabase Connection Errors

- Verify environment variables are set correctly in Vercel
- Check that Supabase URL and anon key are valid
- Ensure Supabase project is active

### Login Not Working

- Make sure admin user exists in Supabase Auth
- Check browser console for errors
- Verify API routes are accessible
- For local development, ensure backend server is running

### Images Not Uploading

- Check Supabase Storage bucket is created
- Verify bucket permissions allow authenticated uploads
- Check file size limits

## 📝 Environment Variables Reference

### Production (Vercel)

```env
VITE_SUPABASE_URL=https://xxx.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_API_URL=/api
```

### Local Development

```env
VITE_SUPABASE_URL=https://xxx.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_API_URL=http://localhost:5000/api  # If using local server
# OR
VITE_API_URL=/api  # If using Vercel functions locally
```

## 🎉 You're All Set!

Your Natyakshetra Arts Academy app is now deployed and live! Share your Vercel URL with others.
