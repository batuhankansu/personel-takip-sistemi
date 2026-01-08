# Vercel Configuration Summary

## 📦 Build Configuration

### Build Command
```bash
prisma generate && prisma migrate deploy && next build
```

**What it does:**
1. Generates Prisma Client (type-safe database client)
2. Runs database migrations (creates/updates tables)
3. Builds Next.js application

### Build Optimizations

**next.config.js:**
- ✅ Standalone output mode (smaller bundle)
- ✅ SWC minification (faster than Terser)
- ✅ Console removal in production (keeps errors/warnings)
- ✅ Webpack optimizations for serverless

**vercel.json:**
- ✅ Framework auto-detection (Next.js)
- ✅ Region configuration (iad1 - US East)
- ✅ Cron jobs configuration

## 🔧 Runtime Configuration

### Edge vs Serverless Functions

**Decision: Node.js Runtime (Serverless)**

All API routes use **Node.js runtime** because:

| Requirement | Edge Runtime | Node.js Runtime |
|------------|--------------|-----------------|
| Prisma ORM | ❌ Not supported | ✅ Full support |
| Database connections | ❌ Limited | ✅ Full support |
| bcrypt hashing | ❌ Not available | ✅ Available |
| File system | ❌ Read-only | ✅ Full access |
| NPM packages | ❌ Limited | ✅ All packages |

**Current Setup:**
- All routes: Node.js runtime (default)
- No Edge runtime routes (Prisma requirement)

**If you need Edge runtime** (for non-database routes):
```typescript
export const runtime = 'edge'
```

## ⏰ Cron Jobs

### Configuration

Defined in `vercel.json`:

```json
{
  "crons": [
    {
      "path": "/api/cron/daily-attendance-reminder",
      "schedule": "0 8 * * *"
    },
    {
      "path": "/api/cron/monthly-payroll-generation",
      "schedule": "0 9 1 * *"
    },
    {
      "path": "/api/cron/weekly-reports",
      "schedule": "0 9 * * 1"
    }
  ]
}
```

### Schedule Format (Cron)

```
┌───────────── minute (0 - 59)
│ ┌───────────── hour (0 - 23)
│ │ ┌───────────── day of month (1 - 31)
│ │ │ ┌───────────── month (1 - 12)
│ │ │ │ ┌───────────── day of week (0 - 6) (Sunday to Saturday)
│ │ │ │ │
* * * * *
```

**Examples:**
- `0 8 * * *` - Every day at 8:00 AM UTC
- `0 9 1 * *` - 1st of every month at 9:00 AM UTC
- `0 9 * * 1` - Every Monday at 9:00 AM UTC

### Security

All cron jobs require `CRON_SECRET` header:
```typescript
const authHeader = request.headers.get("authorization")
if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
}
```

Vercel automatically adds this header when calling cron jobs.

## 🔐 Environment Variables

### Required Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://user:pass@host:5432/db?sslmode=require` |
| `NEXTAUTH_URL` | Application URL | `https://your-app.vercel.app` |
| `NEXTAUTH_SECRET` | JWT signing secret | `base64-encoded-32-byte-string` |
| `CRON_SECRET` | Cron job authentication | `base64-encoded-32-byte-string` |

### Generating Secrets

**NEXTAUTH_SECRET:**
```bash
# Linux/Mac
openssl rand -base64 32

# Windows PowerShell
[Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Minimum 0 -Maximum 256 }))

# Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

**CRON_SECRET:**
```bash
# Same as above - use different value for security
```

### Environment-Specific

Set different values for:
- **Production** - Live environment
- **Preview** - Branch deployments
- **Development** - Local development (optional)

## 📊 Database Migrations

### Migration Strategy

**Development:**
```bash
npm run db:migrate  # Creates and applies migration
```

**Production (Vercel):**
```bash
prisma migrate deploy  # Applies pending migrations
```

### Migration Files

Located in `prisma/migrations/`:
- `20240101000000_init/` - Initial schema
- Future migrations will be auto-numbered

### Build Process

1. `prisma generate` - Generates Prisma Client
2. `prisma migrate deploy` - Applies migrations
3. `next build` - Builds application

**Note:** Migrations run automatically during Vercel build.

## 🚀 Deployment Flow

```
1. Git Push
   ↓
2. Vercel Detects Changes
   ↓
3. Install Dependencies (npm install)
   ↓
4. Generate Prisma Client (prisma generate)
   ↓
5. Run Migrations (prisma migrate deploy)
   ↓
6. Build Next.js (next build)
   ↓
7. Create Serverless Functions
   ↓
8. Deploy to Edge Network
   ↓
9. Application Live
```

## 📈 Performance Optimizations

### Build Time
- **First Build:** ~3-5 minutes
- **Subsequent:** ~1-2 minutes (cached deps)
- **Incremental:** ~30-60 seconds

### Runtime
- **Cold Start:** ~500ms-2s (first request)
- **Warm Start:** ~50-200ms (subsequent)
- **Database:** Connection pooling (automatic)

### Bundle Size
- Standalone output reduces size
- Tree-shaking removes unused code
- SWC minification optimizes output

## 🔍 Monitoring

### Vercel Dashboard
- Function execution times
- Error rates
- Request counts
- Build logs

### Database
- Connection count
- Query performance
- Storage usage

### Recommended Tools
- **Sentry** - Error tracking
- **Vercel Analytics** - Web analytics
- **LogRocket** - Session replay

## ✅ Checklist

Before deploying:

- [ ] Environment variables set in Vercel
- [ ] Database created (Vercel Postgres)
- [ ] Migrations exist in `prisma/migrations/`
- [ ] Cron secrets generated
- [ ] NEXTAUTH_SECRET generated
- [ ] Repository pushed to Git
- [ ] Vercel project connected
- [ ] Build command verified
- [ ] Cron jobs configured in `vercel.json`

After deployment:

- [ ] NEXTAUTH_URL updated with actual URL
- [ ] Database migrations applied
- [ ] Application accessible
- [ ] Authentication working
- [ ] API routes responding
- [ ] Cron jobs scheduled (check Vercel dashboard)

## 📚 Related Documentation

- [VERCEL_DEPLOYMENT.md](./VERCEL_DEPLOYMENT.md) - Complete deployment guide
- [DEPLOYMENT_QUICK_START.md](./DEPLOYMENT_QUICK_START.md) - Quick checklist
- [README.md](./README.md) - Project overview
- [ARCHITECTURE.md](./ARCHITECTURE.md) - System architecture
