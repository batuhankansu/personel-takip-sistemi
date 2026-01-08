# System Architecture Documentation

## Overview

This document provides a detailed explanation of the system architecture, design decisions, and how components interact in the Employee Attendance & Payroll Tracking System.

## Architecture Pattern

### Serverless Architecture

The system is built using a **serverless architecture** pattern, optimized for Vercel's platform:

- **Stateless Functions**: Each API route is an independent serverless function
- **No Server State**: All state is stored in the database or JWT tokens
- **Auto-Scaling**: Functions scale automatically based on demand
- **Cold Start Optimization**: Minimal dependencies and fast initialization

### Request Flow

```
1. Client Request
   ↓
2. Next.js App Router (Edge/Node Runtime)
   ↓
3. API Route Handler (Serverless Function)
   ↓
4. Authentication Middleware (JWT Verification)
   ↓
5. Authorization Check (Role-Based)
   ↓
6. Business Logic
   ↓
7. Prisma ORM (Connection Pooling)
   ↓
8. PostgreSQL Database
   ↓
9. Response (JSON)
```

## Component Architecture

### 1. Frontend Layer (App Router)

**Location**: `app/`

- **Pages**: Server Components by default (React Server Components)
- **Client Components**: Marked with `"use client"` directive
- **Layouts**: Shared layouts with nested routing
- **Loading States**: Built-in loading.tsx support
- **Error Handling**: error.tsx for error boundaries

**Key Features**:
- Server-side rendering (SSR)
- Static generation where possible
- Client-side navigation
- Mobile-first responsive design

### 2. API Layer (Serverless Functions)

**Location**: `app/api/`

Each route file exports HTTP method handlers:
- `GET` - Read operations
- `POST` - Create operations
- `PATCH` - Update operations
- `DELETE` - Delete operations

**Function Structure**:
```typescript
export async function GET(request: NextRequest) {
  // 1. Authentication
  // 2. Authorization
  // 3. Business Logic
  // 4. Database Query
  // 5. Response
}
```

### 3. Authentication Layer

**Location**: `lib/auth.ts`, `app/api/auth/[...nextauth]/route.ts`

**Strategy**: JWT (JSON Web Tokens)

**Why JWT?**
- Stateless: No server-side session storage needed
- Serverless-friendly: Works across multiple function invocations
- Scalable: No shared state between functions
- Mobile-friendly: Token stored client-side

**Token Structure**:
```json
{
  "id": "user_id",
  "email": "user@example.com",
  "role": "EMPLOYEE",
  "employeeId": "employee_id",
  "iat": 1234567890,
  "exp": 1234567890
}
```

**Session Management**:
- Tokens stored in HTTP-only cookies (via NextAuth)
- 30-day expiration
- Automatic refresh on activity

### 4. Authorization Layer

**Location**: `lib/middleware.ts`

**Role-Based Access Control (RBAC)**:

| Role     | Employees | Attendance | Payroll | Own Data |
|----------|-----------|------------|---------|----------|
| ADMIN    | Full      | Full       | Full    | Full     |
| HR       | Full      | Full       | Full    | Full     |
| MANAGER  | View      | Manage     | View    | Full     |
| EMPLOYEE | None      | Own Only   | Own Only| Full     |

**Middleware Functions**:
- `requireAuth()` - Ensures user is authenticated
- `requireRole()` - Ensures user has required role

### 5. Data Access Layer

**Location**: `lib/prisma.ts`

**Prisma Client**:
- Singleton pattern for connection pooling
- Auto-generated from schema
- Type-safe database queries
- Connection pooling for serverless

**Connection Pooling**:
- Prisma automatically manages connection pools
- Optimized for serverless environments
- Handles connection lifecycle

### 6. Database Layer

**Location**: `prisma/schema.prisma`

**PostgreSQL**:
- Relational database
- ACID compliance
- Indexes for performance
- Foreign key constraints

**Schema Design**:
- Normalized structure
- Indexes on frequently queried fields
- Cascade deletes for data integrity
- Enums for type safety

## Data Flow Examples

### Example 1: Employee Check-In

```
1. Mobile App → POST /api/attendance
   Body: { employeeId, date, checkIn: "2024-01-15T09:00:00Z" }

2. API Route Handler
   - Verify JWT token
   - Check user role/permissions
   - Validate request body (Zod)
   - Check if attendance exists for today

3. Database Query (Prisma)
   - Find or create attendance record
   - Update checkIn timestamp
   - Calculate total hours (if checkOut exists)

4. Response
   - Return attendance record with calculated hours
```

### Example 2: View Payroll

```
1. Mobile App → GET /api/payroll?employeeId=xxx&startDate=2024-01-01

2. API Route Handler
   - Verify JWT token
   - If EMPLOYEE role, filter to own records
   - Parse query parameters
   - Build Prisma query

3. Database Query
   - Filter by employeeId, date range
   - Paginate results
   - Include employee relation

4. Response
   - Return paginated payroll records
```

## Vercel-Specific Optimizations

### 1. Serverless Function Configuration

**File**: `vercel.json`
- Build command includes Prisma generation
- Region configuration for low latency
- Framework detection

### 2. Database Connection

**Connection String Format**:
```
postgresql://user:password@host:port/database?sslmode=require&connection_limit=1&pool_timeout=20
```

**Vercel Postgres**:
- Automatic connection pooling
- SSL required
- Optimized for serverless

### 3. Environment Variables

**Required**:
- `DATABASE_URL` - PostgreSQL connection string
- `NEXTAUTH_URL` - Application URL
- `NEXTAUTH_SECRET` - JWT signing secret

**Best Practices**:
- Use Vercel's environment variable management
- Different values for preview/production
- Never commit secrets

## Performance Considerations

### 1. Database Queries

- **Indexes**: Added on frequently queried fields
- **Pagination**: All list endpoints support pagination
- **Selective Fields**: Only fetch needed fields
- **Connection Pooling**: Prisma handles this automatically

### 2. API Response Times

- **Cold Starts**: Minimized with small dependencies
- **Warm Functions**: Vercel keeps functions warm
- **Edge Caching**: Static assets cached at edge

### 3. Mobile Optimization

- **Small Payloads**: Only necessary data in responses
- **Pagination**: Limit initial data load
- **Lazy Loading**: Load data as needed

## Security Architecture

### 1. Authentication

- **Password Hashing**: bcrypt with salt rounds
- **JWT Signing**: HMAC SHA-256
- **Token Expiration**: 30 days with refresh
- **HTTP-Only Cookies**: Prevent XSS attacks

### 2. Authorization

- **Role-Based**: Four distinct roles
- **Resource-Level**: Employees can only access own data
- **Middleware**: Centralized authorization checks

### 3. Input Validation

- **Zod Schemas**: Type-safe validation
- **SQL Injection**: Prevented by Prisma
- **XSS Protection**: React auto-escapes
- **CSRF Protection**: NextAuth handles this

## Scalability

### Horizontal Scaling

- **Stateless Functions**: Can scale infinitely
- **Database**: PostgreSQL can be scaled (read replicas)
- **CDN**: Static assets served from edge

### Vertical Scaling

- **Function Memory**: Configurable in Vercel
- **Database**: Can upgrade PostgreSQL instance
- **Connection Pool**: Prisma manages efficiently

## Monitoring & Observability

### Recommended Tools

1. **Vercel Analytics**: Function performance
2. **Database Logs**: Query performance
3. **Error Tracking**: Sentry or similar
4. **Application Logs**: Console.log (Vercel logs)

### Key Metrics

- API response times
- Database query times
- Function cold start times
- Error rates
- Authentication success/failure rates

## Future Enhancements

### Potential Improvements

1. **Caching Layer**: Redis for frequently accessed data
2. **Real-time Updates**: WebSockets for live attendance
3. **File Storage**: S3 for documents/reports
4. **Background Jobs**: Queue system for payroll calculations
5. **Analytics**: Dashboard with charts and insights
6. **Mobile App**: Native React Native app
7. **Push Notifications**: Reminders for check-in/out

## Conclusion

This architecture is designed for:
- ✅ Serverless deployment (Vercel)
- ✅ Mobile-first experience
- ✅ Scalability and performance
- ✅ Security and compliance
- ✅ Developer experience
- ✅ Maintainability

The stateless, serverless design ensures the system can scale automatically while maintaining low operational overhead.
