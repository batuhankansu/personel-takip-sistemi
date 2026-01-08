# Personel Takip Sistemi
## Employee Attendance & Payroll Tracking System

A mobile-first employee attendance and payroll tracking system built with Next.js 14, optimized for Vercel serverless deployment.

## 🏗️ System Architecture

### Architecture Overview

This system follows a **serverless, stateless architecture** optimized for Vercel:

```
┌─────────────────────────────────────────────────────────┐
│                    Client (Mobile/Web)                   │
│              Next.js App Router (React)                  │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│              Next.js API Routes (Serverless)             │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌────────┐ │
│  │   Auth   │  │Employees │  │Attendance│  │Payroll │ │
│  └──────────┘  └──────────┘  └──────────┘  └────────┘ │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│              Prisma ORM (Connection Pooling)             │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│              PostgreSQL Database (Vercel Postgres)       │
└─────────────────────────────────────────────────────────┘
```

### Key Architectural Decisions

1. **Stateless Backend**: All API routes are stateless, using JWT for authentication
2. **Serverless Functions**: Each API route is a separate serverless function on Vercel
3. **Connection Pooling**: Prisma Client uses connection pooling for optimal database performance
4. **Mobile-First Design**: TailwindCSS with mobile-first breakpoints
5. **JWT Strategy**: Stateless authentication suitable for serverless environments

## 📁 Folder Structure

```
PersonelTakipSistemi/
│
├── app/                          # Next.js 14 App Router
│   ├── api/                      # API Routes (Serverless Functions)
│   │   ├── auth/
│   │   │   └── [...nextauth]/    # NextAuth.js handler
│   │   ├── employees/            # Employee CRUD operations
│   │   │   ├── route.ts          # GET (list), POST (create)
│   │   │   └── [id]/
│   │   │       └── route.ts      # GET, PATCH, DELETE
│   │   ├── attendance/           # Attendance tracking
│   │   │   ├── route.ts          # GET (list), POST (check-in)
│   │   │   └── [id]/
│   │   │       └── route.ts      # GET, PATCH, DELETE
│   │   └── payroll/              # Payroll management
│   │       ├── route.ts          # GET (list), POST (create)
│   │       └── [id]/
│   │           └── route.ts      # GET, PATCH, DELETE
│   │
│   ├── auth/
│   │   └── signin/               # Sign-in page
│   │       └── page.tsx
│   │
│   ├── dashboard/                # Main dashboard
│   │   └── page.tsx
│   │
│   ├── layout.tsx                # Root layout
│   ├── page.tsx                  # Home page (redirects)
│   ├── globals.css               # Global styles + Tailwind
│   └── providers.tsx             # Client providers (SessionProvider)
│
├── lib/                          # Shared utilities
│   ├── auth.ts                   # NextAuth configuration
│   ├── prisma.ts                 # Prisma Client singleton
│   ├── middleware.ts             # Auth middleware helpers
│   └── utils.ts                  # Utility functions
│
├── prisma/
│   └── schema.prisma             # Database schema
│
├── public/                       # Static assets
│
├── .env.example                  # Environment variables template
├── .gitignore
├── next.config.js                # Next.js configuration
├── package.json                  # Dependencies
├── postcss.config.js             # PostCSS configuration
├── tailwind.config.ts            # TailwindCSS configuration
├── tsconfig.json                 # TypeScript configuration
└── vercel.json                   # Vercel deployment config
```

## 🗄️ Database Schema

### Models

1. **User** - Authentication and user accounts
   - Links to Employee (optional)
   - Roles: ADMIN, HR, MANAGER, EMPLOYEE

2. **Employee** - Employee information
   - Personal details, department, position
   - Salary and status tracking
   - One-to-one with User (optional)

3. **Attendance** - Daily attendance records
   - Check-in/check-out timestamps
   - Break duration and total hours
   - Status tracking (PRESENT, ABSENT, LATE, etc.)

4. **Payroll** - Payroll records
   - Period-based calculations
   - Base salary, overtime, bonuses, deductions
   - Status workflow (PENDING → CALCULATED → APPROVED → PAID)

### Relationships

```
User ──(1:1)──> Employee
Employee ──(1:N)──> Attendance
Employee ──(1:N)──> Payroll
```

## 🔌 API Routes

### Authentication
- `POST /api/auth/[...nextauth]` - NextAuth.js handler
- `GET /api/auth/signout` - Sign out

### Employees
- `GET /api/employees` - List employees (with pagination, filters)
- `POST /api/employees` - Create employee (ADMIN/HR only)
- `GET /api/employees/[id]` - Get employee details
- `PATCH /api/employees/[id]` - Update employee (ADMIN/HR/MANAGER)
- `DELETE /api/employees/[id]` - Delete employee (ADMIN/HR only)

### Attendance
- `GET /api/attendance` - List attendance records (filtered by employee/date)
- `POST /api/attendance` - Create attendance (check-in) or update (check-out)
- `GET /api/attendance/[id]` - Get attendance record
- `PATCH /api/attendance/[id]` - Update attendance
- `DELETE /api/attendance/[id]` - Delete attendance (ADMIN/HR/MANAGER)

### Payroll
- `GET /api/payroll` - List payroll records (filtered by employee/period)
- `POST /api/payroll` - Create payroll record (ADMIN/HR only)
- `GET /api/payroll/[id]` - Get payroll details
- `PATCH /api/payroll/[id]` - Update payroll (ADMIN/HR only)
- `DELETE /api/payroll/[id]` - Delete payroll (ADMIN/HR only)

## 🔐 Authentication & Authorization

### Roles
- **ADMIN**: Full access to all features
- **HR**: Employee management, payroll, attendance
- **MANAGER**: View and manage team attendance/payroll
- **EMPLOYEE**: View own attendance and payroll

### JWT Strategy
- Stateless authentication using JWT tokens
- Session stored in JWT (no server-side session storage)
- Token includes: `id`, `email`, `role`, `employeeId`
- 30-day token expiration

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- PostgreSQL database (local or Vercel Postgres)
- npm or yarn

### Installation

1. **Clone and install dependencies:**
```bash
npm install
```

2. **Set up environment variables:**
```bash
cp .env.example .env
# Edit .env with your database URL and NextAuth secrets
```

3. **Set up database:**
```bash
# Push schema to database
npm run db:push

# Generate Prisma Client
npm run db:generate
```

4. **Run development server:**
```bash
npm run dev
```

5. **Create initial admin user:**
You'll need to create an admin user manually in the database or via a seed script.

## 📱 Mobile-First Design

- Responsive breakpoints: `sm:`, `md:`, `lg:`
- Touch-friendly UI elements
- Optimized for mobile browsers
- Container utilities for mobile-first layouts

## 🚢 Deployment to Vercel

### Quick Start

See **[DEPLOYMENT_QUICK_START.md](./DEPLOYMENT_QUICK_START.md)** for a fast-track checklist.

### Complete Guide

See **[VERCEL_DEPLOYMENT.md](./VERCEL_DEPLOYMENT.md)** for detailed step-by-step instructions including:
- Environment variables setup
- Database migrations
- Cron jobs configuration
- Build optimizations
- Runtime configuration (Edge vs Serverless)
- Troubleshooting

### Key Points

- **Migrations**: Run automatically during build (`prisma migrate deploy`)
- **Environment Variables**: Required: `DATABASE_URL`, `NEXTAUTH_URL`, `NEXTAUTH_SECRET`, `CRON_SECRET`
- **Cron Jobs**: Configured in `vercel.json` for automated tasks
- **Runtime**: Node.js (required for Prisma)
- **Build Time**: ~3-5 minutes first build, ~1-2 minutes subsequent

## 🛠️ Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run db:push` - Push schema changes to database
- `npm run db:studio` - Open Prisma Studio
- `npm run db:generate` - Generate Prisma Client

### Database Migrations

For production, use Prisma migrations:
```bash
npx prisma migrate dev --name migration_name
```

For Vercel deployment:
```bash
npx prisma migrate deploy
```

## 📝 Notes

- **Stateless Design**: All API routes are stateless, perfect for serverless
- **Connection Pooling**: Prisma handles connection pooling automatically
- **JWT Tokens**: No server-side session storage needed
- **Mobile-First**: All UI components are mobile-optimized
- **Type Safety**: Full TypeScript support throughout

## 🔒 Security Considerations

- Passwords are hashed with bcrypt
- JWT tokens are signed and verified
- Role-based access control (RBAC)
- Input validation with Zod
- SQL injection protection via Prisma

## 📄 License

MIT
