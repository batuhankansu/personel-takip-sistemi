# 🔧 Deployment Troubleshooting Guide

## Common Issues & Solutions

### Build Fails

#### Issue: "Prisma Client not generated"
```
Error: Prisma Client not generated
```

**Solutions:**
1. Check build command includes `prisma generate`
2. Verify `DATABASE_URL` is set in environment variables
3. Check Prisma schema syntax
4. Run locally: `npm run db:generate`

#### Issue: "Migration failed"
```
Error: Migration failed
```

**Solutions:**
1. Check database connection string
2. Verify database exists and is accessible
3. Check migration SQL syntax in `prisma/migrations/`
4. Test locally: `npm run db:migrate:deploy`

#### Issue: "Module not found"
```
Error: Cannot find module 'jsonwebtoken'
```

**Solutions:**
1. Check `package.json` includes all dependencies
2. Run `npm install` locally
3. Verify Vercel build logs for installation errors

### Runtime Errors

#### Issue: "Database connection failed"
```
Error: Can't reach database server
```

**Solutions:**
1. Verify `DATABASE_URL` format:
   ```
   postgresql://user:pass@host:port/db?sslmode=require
   ```
2. Check database is running (for Vercel Postgres, always available)
3. Verify SSL mode (`?sslmode=require`)
4. Check connection limits (Vercel Postgres has limits)

#### Issue: "NEXTAUTH_SECRET not set"
```
Error: NEXTAUTH_SECRET environment variable is not set
```

**Solutions:**
1. Add `NEXTAUTH_SECRET` in Vercel environment variables
2. Generate with: `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"`
3. Redeploy after adding

#### Issue: "JWT_SECRET not set"
```
Error: JWT_SECRET not found
```

**Solutions:**
1. Add `JWT_SECRET` in Vercel environment variables
2. Generate with: `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"`
3. Different secret from `NEXTAUTH_SECRET`

#### Issue: "Unauthorized cron job"
```
Error: Unauthorized
```

**Solutions:**
1. Verify `CRON_SECRET` is set in environment variables
2. Check cron job is calling correct endpoint
3. Verify Vercel cron job configuration
4. Test manually with correct Authorization header

### Performance Issues

#### Issue: Slow cold starts
- **Expected:** Serverless functions have cold starts (~500ms-2s)
- **Solutions:**
  - Normal behavior, not an error
  - Consider warming functions (not usually needed)
  - Optimize bundle size

#### Issue: Slow API responses
**Symptoms:** API calls taking >2 seconds

**Solutions:**
1. Check database indexes
2. Review query patterns (N+1 queries)
3. Add pagination for large datasets
4. Use `select` to limit returned fields
5. Monitor Vercel function logs

#### Issue: High memory usage
**Symptoms:** Functions timing out or hitting memory limits

**Solutions:**
1. Optimize database queries
2. Use streaming for large data
3. Batch operations
4. Consider Vercel Pro plan for higher limits

### Environment Issues

#### Issue: Wrong environment variables
**Symptoms:** Different behavior in production vs development

**Solutions:**
1. Check Vercel environment variable scopes:
   - Production: Live environment
   - Preview: Branch deployments
   - Development: Local development
2. Verify variable names match exactly
3. Check for typos in variable names

#### Issue: NEXTAUTH_URL wrong
**Symptoms:** Authentication redirects fail

**Solutions:**
1. After first deployment, copy actual Vercel URL
2. Update `NEXTAUTH_URL` to: `https://your-app.vercel.app`
3. Redeploy

### Cron Job Issues

#### Issue: Cron jobs not running
**Symptoms:** Cron jobs don't execute

**Solutions:**
1. Check Vercel dashboard for cron job status
2. Verify `CRON_SECRET` is set
3. Check cron schedule format (CRON syntax)
4. Test manually with curl:
   ```bash
   curl -X GET "https://your-app.vercel.app/api/cron/daily-attendance-reminder" \
     -H "Authorization: Bearer YOUR_CRON_SECRET"
   ```

#### Issue: Cron job timing wrong
**Symptoms:** Cron runs at unexpected times

**Solutions:**
1. Remember: All times are UTC
2. Check timezone conversion
3. Test with different timezones
4. Use https://crontab.guru/ to verify cron syntax

### Database Issues

#### Issue: Migration lock
```
Error: Migration lock is held
```

**Solutions:**
1. Check if another migration is running
2. Wait for completion or force unlock
3. Check Vercel deployment status
4. Run locally to debug

#### Issue: Connection pool exhausted
```
Error: Connection pool exhausted
```

**Solutions:**
1. Check concurrent connections
2. Optimize queries (reduce connection time)
3. Add connection pooling parameters
4. Consider upgrading database plan

### Deployment Issues

#### Issue: Deployment stuck
**Symptoms:** Deployment doesn't complete

**Solutions:**
1. Check build logs in Vercel dashboard
2. Look for timeout errors
3. Check database connectivity during build
4. Consider breaking large builds into smaller ones

#### Issue: Functions timeout
**Symptoms:** Functions return 504 errors

**Solutions:**
1. Optimize function code (reduce execution time)
2. Check database query performance
3. Add pagination for large datasets
4. Consider Vercel Pro for longer timeouts

## Debugging Tools

### Vercel Dashboard
- **Functions:** View execution logs
- **Deployments:** Check build logs
- **Storage:** Database monitoring

### Local Testing
```bash
# Test database connection
npx prisma db push

# Test API routes locally
curl http://localhost:3000/api/auth/login

# Check environment variables
echo $DATABASE_URL
```

### Database Debugging
```bash
# Connect to database
npx prisma studio

# Check migration status
npx prisma migrate status

# Reset for testing
npx prisma migrate reset
```

## Prevention Best Practices

### Before Deployment
- [ ] Test locally with `npm run build`
- [ ] Run `npm run db:migrate:deploy` locally
- [ ] Check all environment variables set
- [ ] Test API routes manually
- [ ] Verify cron jobs work locally

### After Deployment
- [ ] Monitor first few requests
- [ ] Check Vercel analytics
- [ ] Verify cron jobs execute
- [ ] Test all user flows
- [ ] Monitor database performance

### Ongoing Maintenance
- [ ] Keep dependencies updated
- [ ] Monitor error rates
- [ ] Check database usage
- [ ] Update secrets periodically
- [ ] Backup database regularly

## Support Resources

- **Vercel Docs:** https://vercel.com/docs
- **Prisma Docs:** https://www.prisma.io/docs
- **Next.js Docs:** https://nextjs.org/docs
- **Vercel Community:** https://vercel.community
- **Prisma Community:** https://www.prisma.io/community

---

**Last Updated:** Ready for deployment