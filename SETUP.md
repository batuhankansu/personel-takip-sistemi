# Setup Guide

This guide will help you set up the Employee Attendance & Payroll Tracking System from scratch.

## Prerequisites

- Node.js 18 or higher
- PostgreSQL database (local or cloud)
- npm or yarn package manager
- Git (optional, for version control)

## Step-by-Step Setup

### 1. Install Dependencies

```bash
npm install
```

This will install all required packages including:
- Next.js 14
- Prisma ORM
- NextAuth.js
- TailwindCSS
- TypeScript
- And other dependencies

### 2. Set Up Environment Variables

Create a `.env` file in the root directory:

```bash
cp .env.example .env
```

Edit `.env` and add your configuration:

```env
# Database Connection
DATABASE_URL="postgresql://username:password@localhost:5432/personel_takip?schema=public"

# NextAuth Configuration
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key-here"
```

**Generate NEXTAUTH_SECRET:**
```bash
# On Linux/Mac
openssl rand -base64 32

# On Windows (PowerShell)
[Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Minimum 0 -Maximum 256 }))
```

### 3. Set Up Database

#### Option A: Local PostgreSQL

1. Install PostgreSQL on your machine
2. Create a database:
```sql
CREATE DATABASE personel_takip;
```

3. Update `DATABASE_URL` in `.env` with your credentials

#### Option B: Vercel Postgres (Recommended for Production)

1. Go to Vercel Dashboard
2. Create a new Postgres database
3. Copy the connection string to `DATABASE_URL`

#### Option C: Other Cloud Providers

- Supabase
- Neon
- Railway
- Render
- Any PostgreSQL-compatible service

### 4. Initialize Database Schema

Push the Prisma schema to your database:

```bash
npm run db:push
```

This will:
- Create all tables
- Set up relationships
- Create indexes
- Set up enums

### 5. Generate Prisma Client

```bash
npm run db:generate
```

This generates the TypeScript client for type-safe database queries.

### 6. Seed Database (Optional)

Create initial admin and test users:

```bash
npm run db:seed
```

This creates:
- Admin user: `admin@example.com` / `admin123`
- Employee user: `employee@example.com` / `employee123`
- Sample employees

**⚠️ Change these passwords in production!**

### 7. Start Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 8. Verify Installation

1. Navigate to `/auth/signin`
2. Sign in with `admin@example.com` / `admin123`
3. You should see the dashboard

## Troubleshooting

### Database Connection Issues

**Error: "Can't reach database server"**
- Check if PostgreSQL is running
- Verify `DATABASE_URL` is correct
- Check firewall settings
- For cloud databases, ensure IP whitelist includes your IP

**Error: "relation does not exist"**
- Run `npm run db:push` to create tables
- Check if you're connected to the correct database

### Prisma Issues

**Error: "Prisma Client not generated"**
```bash
npm run db:generate
```

**Error: "Schema is out of sync"**
```bash
npm run db:push
```

### NextAuth Issues

**Error: "NEXTAUTH_SECRET is not set"**
- Make sure `.env` file exists
- Verify `NEXTAUTH_SECRET` is set
- Restart the dev server after adding environment variables

**Error: "Invalid credentials"**
- Check if user exists in database
- Verify password is hashed correctly
- Run seed script to create test users

### Port Already in Use

If port 3000 is already in use:
```bash
# Kill process on port 3000 (Linux/Mac)
lsof -ti:3000 | xargs kill

# Or use a different port
PORT=3001 npm run dev
```

## Production Setup

### Vercel Deployment

1. **Push to GitHub/GitLab**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin <your-repo-url>
   git push -u origin main
   ```

2. **Connect to Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Import your repository
   - Vercel will auto-detect Next.js

3. **Add Environment Variables**
   In Vercel Dashboard → Settings → Environment Variables:
   - `DATABASE_URL` - Your PostgreSQL connection string
   - `NEXTAUTH_URL` - Your production URL (e.g., `https://your-app.vercel.app`)
   - `NEXTAUTH_SECRET` - Generate a secure random string

4. **Deploy**
   - Vercel will automatically build and deploy
   - The build command includes `prisma generate`

5. **Run Migrations** (if using migrations instead of db:push)
   ```bash
   npx prisma migrate deploy
   ```

### Environment Variables for Production

```env
DATABASE_URL="postgresql://user:password@host:5432/db?sslmode=require"
NEXTAUTH_URL="https://your-app.vercel.app"
NEXTAUTH_SECRET="your-production-secret-key"
```

## Next Steps

After setup:

1. **Create Real Users**: Replace seed data with real employee data
2. **Configure Roles**: Set up proper user roles (ADMIN, HR, MANAGER, EMPLOYEE)
3. **Customize UI**: Modify TailwindCSS theme in `tailwind.config.ts`
4. **Add Features**: Extend API routes and pages as needed
5. **Set Up Monitoring**: Add error tracking and analytics

## Development Tips

### Database Studio

View and edit data directly:
```bash
npm run db:studio
```

Opens Prisma Studio at `http://localhost:5555`

### Type Safety

All database queries are type-safe thanks to Prisma:
```typescript
const employee = await prisma.employee.findUnique({
  where: { id: "xxx" }
})
// employee is fully typed!
```

### API Testing

Test API routes:
```bash
# Using curl
curl http://localhost:3000/api/employees

# Using a REST client (Postman, Insomnia, etc.)
GET http://localhost:3000/api/employees
Authorization: Bearer <token>
```

## Support

For issues or questions:
1. Check the [README.md](./README.md) for architecture details
2. Review [ARCHITECTURE.md](./ARCHITECTURE.md) for system design
3. Check Prisma documentation: https://www.prisma.io/docs
4. Check Next.js documentation: https://nextjs.org/docs
