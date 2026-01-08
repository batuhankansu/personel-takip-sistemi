# 🚀 Vercel Deployment Checklist

## Pre-Deployment Checklist

### ✅ Environment Variables
- [ ] `DATABASE_URL` - PostgreSQL connection string
- [ ] `NEXTAUTH_URL` - Production URL (update after deploy)
- [ ] `NEXTAUTH_SECRET` - JWT signing secret
- [ ] `CRON_SECRET` - Cron job protection secret
- [ ] `JWT_SECRET` - JWT token secret

### ✅ Database & Migrations
- [ ] Prisma migrations in `prisma/migrations/`
- [ ] Migration lock file (`migration_lock.toml`)
- [ ] Schema optimized for serverless

### ✅ Build Configuration
- [ ] `vercel.json` with correct build command
- [ ] `next.config.js` optimized for serverless
- [ ] `package.json` build scripts configured

### ✅ Cron Jobs
- [ ] Daily attendance reminder (`0 8 * * *`)
- [ ] Monthly payroll generation (`0 9 1 * *`)
- [ ] Weekly reports (`0 9 * * 1`)

### ✅ API Routes
- [ ] All routes use Node.js runtime (Prisma requirement)
- [ ] Authentication middleware in place
- [ ] Error handling implemented

## Environment Variables Setup

### Generate Secrets
```bash
# Generate NEXTAUTH_SECRET, CRON_SECRET, JWT_SECRET
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

### Vercel Environment Variables
| Variable | Production | Preview | Development |
|----------|------------|---------|-------------|
| `DATABASE_URL` | Prod DB | Preview DB | Local DB |
| `NEXTAUTH_URL` | `https://your-app.vercel.app` | Auto-set | `http://localhost:3000` |
| `NEXTAUTH_SECRET` | Secret | Secret | Secret |
| `CRON_SECRET` | Secret | Secret | Secret |
| `JWT_SECRET` | Secret | Secret | Secret |

## Deployment Steps

### 1. Prepare Repository
```bash
git add .
git commit -m "Ready for Vercel deployment"
git push origin main
```

### 2. Create Vercel Postgres
1. Vercel Dashboard → Storage → Create Database
2. Select PostgreSQL
3. Choose region (iad1 recommended)
4. Copy connection string

### 3. Connect to Vercel
1. Vercel Dashboard → Add New Project
2. Import Git repository
3. Vercel auto-detects Next.js

### 4. Configure Environment Variables
In Vercel Project Settings:
- Add all required environment variables
- Set different values for Production/Preview
- Generate secure secrets

### 5. Deploy
1. Click "Deploy"
2. First build takes ~3-5 minutes
3. Get your production URL

### 6. Update NEXTAUTH_URL
After first deployment:
1. Copy actual Vercel URL
2. Update `NEXTAUTH_URL` in environment variables
3. Redeploy

### 7. Verify Deployment
- [ ] App loads at production URL
- [ ] Authentication works
- [ ] API routes respond
- [ ] Cron jobs scheduled
- [ ] Database migrations applied

## Build Process

### Build Command
```bash
prisma generate && prisma migrate deploy && next build
```

**What it does:**
1. Generates Prisma Client
2. Applies database migrations
3. Builds Next.js application

### Build Optimizations
- ✅ Standalone output mode
- ✅ SWC minification
- ✅ Console removal in production
- ✅ Webpack optimizations
- ✅ Serverless function optimization

## Cron Jobs

### Daily Attendance Reminder
- **Path:** `/api/cron/daily-attendance-reminder`
- **Schedule:** `0 8 * * *` (8:00 AM UTC daily)
- **Purpose:** Reminds employees who haven't checked in

### Monthly Payroll Generation
- **Path:** `/api/cron/monthly-payroll-generation`
- **Schedule:** `0 9 1 * *` (9:00 AM UTC on 1st of month)
- **Purpose:** Generates payroll records for previous month

### Weekly Reports
- **Path:** `/api/cron/weekly-reports`
- **Schedule:** `0 9 * * 1` (9:00 AM UTC every Monday)
- **Purpose:** Generates weekly attendance/payroll summaries

## Runtime Configuration

### Edge vs Serverless Functions

**Decision: Node.js Runtime (Serverless)**

**Why Node.js:**
- ✅ Prisma ORM requires Node.js
- ✅ Database connections
- ✅ bcrypt password hashing
- ✅ Full Node.js API

**Edge Runtime not used:**
- ❌ Prisma incompatible
- ❌ Limited database access
- ❌ No bcrypt support

**All API routes use:** `runtime: 'nodejs'` (default)

## Troubleshooting

### Build Fails
**"Prisma Client not generated"**
- Check build command includes `prisma generate`
- Verify `DATABASE_URL` set

**"Migration failed"**
- Check database connection
- Verify migrations exist
- Check migration SQL syntax

### Runtime Errors
**"Database connection failed"**
- Verify `DATABASE_URL`
- Check SSL enabled (`?sslmode=require`)

**"NEXTAUTH_SECRET not set"**
- Add environment variable
- Redeploy

**"Unauthorized cron job"**
- Verify `CRON_SECRET` set
- Check authorization header

### Performance Issues
**Slow API responses:**
- Check database indexes
- Monitor connection pooling
- Review query patterns

**Cold start delays:**
- Normal for serverless (~500ms-2s)
- Consider keeping functions warm

## Post-Deployment

### Monitoring
- Vercel Analytics for function performance
- Database monitoring
- Error tracking (Sentry recommended)

### Scaling
- Automatic horizontal scaling
- Vercel handles load balancing
- Database scaling via Vercel Postgres

### Backups
- Configure automatic database backups
- Export data regularly
- Test restore procedures

## Success Metrics

- ✅ Application loads successfully
- ✅ Authentication works
- ✅ API routes respond (200 status)
- ✅ Cron jobs execute (check Vercel dashboard)
- ✅ Database migrations applied
- ✅ Environment variables configured
- ✅ Performance acceptable (<2s response times)

---

**Status:** Ready for Vercel Deployment