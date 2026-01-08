# Quick Deployment Checklist

## 🚀 Fast Track to Production

### 1. Push to Git
```bash
git add .
git commit -m "Ready for Vercel deployment"
git push origin main
```

### 2. Create Vercel Postgres
- Vercel Dashboard → Storage → Create Postgres
- Copy connection string

### 3. Connect Repository
- Vercel Dashboard → Add New Project
- Import your Git repository

### 4. Set Environment Variables

**Required:**
```
DATABASE_URL=<from-vercel-postgres>
NEXTAUTH_URL=https://your-app.vercel.app (update after first deploy)
NEXTAUTH_SECRET=<generate-random-32-char-string>
CRON_SECRET=<generate-random-32-char-string>
```

**Generate Secrets:**
```bash
# NEXTAUTH_SECRET & CRON_SECRET
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

### 5. Deploy
- Click "Deploy" in Vercel
- Wait ~3-5 minutes for first build
- Get your URL: `https://your-app.vercel.app`

### 6. Update NEXTAUTH_URL
- Settings → Environment Variables
- Update `NEXTAUTH_URL` to your actual URL
- Redeploy

### 7. Seed Database (Optional)
```bash
vercel env pull .env.local
npm run db:seed
```

## ✅ Done!

Your app is live at: `https://your-app.vercel.app`

## 📚 Full Guide

See [VERCEL_DEPLOYMENT.md](./VERCEL_DEPLOYMENT.md) for detailed instructions.
