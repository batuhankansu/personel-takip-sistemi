# Vercel Deployment Guide

Complete step-by-step guide for deploying the Employee Attendance & Payroll Tracking System to Vercel.

## 📋 Prerequisites

- GitHub, GitLab, or Bitbucket account
- Vercel account (free tier works)
- PostgreSQL database (Vercel Postgres recommended)

## 🚀 Step-by-Step Deployment

### Step 1: Prepare Your Repository

1. **Initialize Git** (if not already done):
```bash
git init
git add .
git commit -m "Initial commit - Ready for Vercel deployment"
```

2. **Push to GitHub/GitLab**:
```bash
git remote add origin <your-repo-url>
git push -u origin main
```

### Step 2: Create Vercel Postgres Database

1. Go to [Vercel Dashboard](https://vercel.com/dashboard)
2. Navigate to **Storage** → **Create Database**
3. Select **Postgres**
4. Choose a name for your database
5. Select a region (recommended: `iad1` - US East)
6. Click **Create**
7. **Copy the connection string** - you'll need this in Step 4

### Step 3: Connect Repository to Vercel

1. Go to [Vercel Dashboard](https://vercel.com/dashboard)
2. Click **Add New Project**
3. Import your Git repository
4. Vercel will auto-detect Next.js framework
5. **Don't deploy yet** - we need to configure environment variables first

### Step 4: Configure Environment Variables

In Vercel project settings → **Environment Variables**, add:

#### Required Variables

| Variable | Value | Description |
|----------|-------|-------------|
| `DATABASE_URL` | `postgresql://...` | Your Vercel Postgres connection string |
| `NEXTAUTH_URL` | `https://your-app.vercel.app` | Your production URL (update after first deploy) |
| `NEXTAUTH_SECRET` | `your-secret-key` | Generate with: `openssl rand -base64 32` |
| `CRON_SECRET` | `your-cron-secret` | Secret for protecting cron jobs (generate random string) |

#### Environment-Specific Variables

**Production:**
- `DATABASE_URL` - Production database
- `NEXTAUTH_URL` - Production URL
- `NEXTAUTH_SECRET` - Production secret
- `CRON_SECRET` - Production cron secret

**Preview:**
- `DATABASE_URL` - Preview database (optional, can use same as production)
- `NEXTAUTH_URL` - Preview URL (auto-set by Vercel)
- `NEXTAUTH_SECRET` - Preview secret
- `CRON_SECRET` - Preview cron secret

**Development:**
- Same as preview (optional)

#### Generate Secrets

**NEXTAUTH_SECRET:**
```bash
# Linux/Mac
openssl rand -base64 32

# Windows PowerShell
[Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Minimum 0 -Maximum 256 }))
```

**CRON_SECRET:**
```bash
# Use any random string generator or:
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

### Step 5: Configure Build Settings

Vercel should auto-detect these from `vercel.json`, but verify:

- **Framework Preset:** Next.js
- **Build Command:** `prisma generate && prisma migrate deploy && next build`
- **Output Directory:** `.next` (default)
- **Install Command:** `npm install`
- **Root Directory:** `./` (default)

### Step 6: Deploy

1. Click **Deploy** in Vercel dashboard
2. Wait for build to complete (first build takes ~3-5 minutes)
3. Note your deployment URL: `https://your-app.vercel.app`

### Step 7: Update NEXTAUTH_URL

After first deployment:

1. Go to **Settings** → **Environment Variables**
2. Update `NEXTAUTH_URL` to your actual deployment URL
3. Redeploy (or wait for automatic redeploy)

### Step 8: Run Database Migrations

Migrations run automatically during build (`prisma migrate deploy`), but you can verify:

1. Go to Vercel project → **Deployments**
2. Click on the latest deployment
3. Check build logs for:
   ```
   Running Prisma Migrate...
   ✅ Applied migration: 20240101000000_init
   ```

### Step 9: Seed Database (Optional)

To seed initial data, you can:

**Option A: Use Vercel CLI**
```bash
npm i -g vercel
vercel login
vercel env pull .env.local
npm run db:seed
```

**Option B: Create a one-time API route**
Create `app/api/admin/seed/route.ts` (temporary, delete after use):
```typescript
import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
// ... seed logic
```

**Option C: Use Prisma Studio**
```bash
vercel env pull .env.local
npx prisma studio
```

### Step 10: Verify Deployment

1. **Check Application:**
   - Visit `https://your-app.vercel.app`
   - Should redirect to `/auth/signin`

2. **Check API Routes:**
   - `https://your-app.vercel.app/api/auth/[...nextauth]`
   - Should return NextAuth configuration

3. **Check Database:**
   - Tables should be created
   - Can verify via Prisma Studio or database dashboard

4. **Test Authentication:**
   - Sign in with seeded user
   - Should redirect to dashboard

## 🔧 Runtime Configuration

### Edge vs Serverless Functions

**Current Setup: Node.js Runtime (Default)**

All API routes use Node.js runtime because:
- ✅ Prisma requires Node.js runtime
- ✅ Full database access
- ✅ bcrypt password hashing
- ✅ Complete Node.js API

**Edge Runtime** is not used because:
- ❌ Prisma doesn't support Edge runtime
- ❌ Limited Node.js APIs
- ❌ No database connections

**If you need Edge runtime** for specific routes:
```typescript
// app/api/simple-route/route.ts
export const runtime = 'edge' // Only for non-database routes
```

## ⏰ Cron Jobs Configuration

Cron jobs are configured in `vercel.json`:

1. **Daily Attendance Reminder**
   - Schedule: `0 8 * * *` (8:00 AM UTC daily)
   - Endpoint: `/api/cron/daily-attendance-reminder`

2. **Monthly Payroll Generation**
   - Schedule: `0 9 1 * *` (9:00 AM UTC on 1st of month)
   - Endpoint: `/api/cron/monthly-payroll-generation`

3. **Weekly Reports**
   - Schedule: `0 9 * * 1` (9:00 AM UTC every Monday)
   - Endpoint: `/api/cron/weekly-reports`

### Setting Up Cron Jobs in Vercel

1. Go to **Settings** → **Cron Jobs** (or use `vercel.json`)
2. Vercel will automatically detect cron jobs from `vercel.json`
3. Ensure `CRON_SECRET` environment variable is set
4. Cron jobs will run automatically

### Testing Cron Jobs

**Manual trigger:**
```bash
curl -X GET "https://your-app.vercel.app/api/cron/daily-attendance-reminder" \
  -H "Authorization: Bearer YOUR_CRON_SECRET"
```

## 🏗️ Build Optimization

### Current Optimizations

1. **Standalone Output:**
   - `output: 'standalone'` in `next.config.js`
   - Reduces bundle size
   - Faster cold starts

2. **SWC Minification:**
   - Enabled by default
   - Faster than Terser
   - Better tree-shaking

3. **Console Removal:**
   - Production builds remove console.log
   - Keeps console.error and console.warn

4. **Prisma Optimizations:**
   - Connection pooling (automatic)
   - Migrations run during build
   - Client generated during build

### Build Process

```
1. Install dependencies (npm install)
2. Generate Prisma Client (prisma generate)
3. Run migrations (prisma migrate deploy)
4. Build Next.js (next build)
5. Create serverless functions
6. Deploy to Vercel Edge Network
```

### Build Time Optimization

- **First Build:** ~3-5 minutes (includes Prisma generation)
- **Subsequent Builds:** ~1-2 minutes (cached dependencies)
- **Incremental Builds:** ~30-60 seconds (only changed files)

## 🔒 Security Best Practices

### Environment Variables

- ✅ Never commit `.env` files
- ✅ Use different secrets for production/preview
- ✅ Rotate secrets periodically
- ✅ Use Vercel's environment variable encryption

### Database Security

- ✅ Use SSL connections (`?sslmode=require`)
- ✅ Connection pooling (automatic with Prisma)
- ✅ Parameterized queries (Prisma handles this)
- ✅ Role-based access control (application level)

### API Security

- ✅ JWT tokens with expiration
- ✅ HTTPS only (Vercel enforces)
- ✅ Cron job secret protection
- ✅ Input validation with Zod
- ✅ SQL injection protection (Prisma)

## 📊 Monitoring & Debugging

### Vercel Analytics

1. Go to **Analytics** tab in Vercel dashboard
2. Enable Web Analytics (free tier available)
3. Monitor:
   - Page views
   - Function execution times
   - Error rates

### Function Logs

1. Go to **Deployments** → Select deployment
2. Click **Functions** tab
3. View real-time logs
4. Filter by function name

### Database Monitoring

1. Go to **Storage** → Your Postgres database
2. View:
   - Connection count
   - Query performance
   - Storage usage

### Error Tracking

Consider integrating:
- **Sentry** - Error tracking
- **LogRocket** - Session replay
- **Datadog** - Full observability

## 🔄 Continuous Deployment

### Automatic Deployments

- **Production:** Deploys on push to `main` branch
- **Preview:** Deploys on push to other branches
- **Pull Requests:** Creates preview deployments

### Deployment Hooks

You can add deployment hooks in `vercel.json`:
```json
{
  "git": {
    "deploymentEnabled": {
      "main": true
    }
  }
}
```

## 🐛 Troubleshooting

### Build Fails

**Error: "Prisma Client not generated"**
- Check build command includes `prisma generate`
- Verify `DATABASE_URL` is set

**Error: "Migration failed"**
- Check database connection
- Verify migrations exist in `prisma/migrations/`
- Check migration SQL syntax

**Error: "Module not found"**
- Check `package.json` dependencies
- Run `npm install` locally to verify

### Runtime Errors

**Error: "Database connection failed"**
- Verify `DATABASE_URL` is correct
- Check database is accessible
- Verify SSL is enabled

**Error: "NEXTAUTH_SECRET not set"**
- Add environment variable in Vercel
- Redeploy after adding

**Error: "Cron job unauthorized"**
- Verify `CRON_SECRET` is set
- Check authorization header in cron job code

### Performance Issues

**Slow API responses:**
- Check database indexes
- Review query patterns
- Consider caching

**Cold start delays:**
- Normal for serverless (first request)
- Consider keeping functions warm
- Use Edge runtime where possible (non-database routes)

## 📝 Post-Deployment Checklist

- [ ] Environment variables configured
- [ ] Database migrations applied
- [ ] Initial data seeded (if needed)
- [ ] Authentication working
- [ ] API routes responding
- [ ] Cron jobs configured
- [ ] Custom domain configured (optional)
- [ ] SSL certificate active (automatic)
- [ ] Analytics enabled
- [ ] Error tracking set up (optional)

## 🎉 Success!

Your application should now be live at:
`https://your-app.vercel.app`

### Next Steps

1. **Custom Domain:** Add in Vercel settings
2. **Monitoring:** Set up error tracking
3. **Backups:** Configure database backups
4. **Scaling:** Monitor usage and scale as needed

## 📚 Additional Resources

- [Vercel Documentation](https://vercel.com/docs)
- [Next.js Deployment](https://nextjs.org/docs/deployment)
- [Prisma with Vercel](https://www.prisma.io/docs/guides/deployment/deployment-guides/deploying-to-vercel)
- [Vercel Postgres](https://vercel.com/docs/storage/vercel-postgres)
