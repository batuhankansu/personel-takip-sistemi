# Prisma Schema Design Documentation

## Overview

This schema is designed for a Vercel-deployed Next.js application with focus on:
- **Serverless connection pooling** - Optimized indexes and queries
- **Soft deletes** - All main models support soft deletion
- **Audit logs** - Complete change tracking
- **Multi-tenant** - Business entity support
- **Flexible salary rules** - Configurable payment structures

## Key Design Decisions

### 1. Soft Deletes

All main models include `deletedAt` field:
- Allows data recovery
- Maintains referential integrity
- Enables audit trail
- Queries filter by `deletedAt IS NULL`

**Index Strategy:**
```prisma
@@index([deletedAt])
@@index([isActive, deletedAt]) // Compound for active records
```

### 2. Serverless Connection Pooling

**Indexes optimized for:**
- Fast lookups with soft delete filters
- Compound indexes on frequently queried fields
- Date range queries (attendance, payroll periods)
- Foreign key lookups with soft delete checks

**Connection Pooling:**
- Prisma automatically handles connection pooling
- For Vercel Postgres, use `?pgbouncer=true` in connection string
- Indexes reduce query time = less connection time

### 3. Audit Logs

**AuditLog model tracks:**
- User actions (CREATE, UPDATE, DELETE, LOGIN)
- Entity changes (before/after values)
- IP address and user agent
- Business entity context
- Timestamp for all actions

**Use Cases:**
- Compliance and regulatory requirements
- Debugging data issues
- User activity monitoring
- Change history

### 4. Business Entity (Multi-Tenant)

**Single schema, multiple businesses:**
- All data scoped to `businessEntityId`
- Enables white-label solutions
- Data isolation
- Shared infrastructure

**Indexes:**
- All queries include `businessEntityId`
- Compound indexes with business entity

### 5. Work Categories

**Flexible work tracking:**
- Categorize attendance by work type
- Optional hourly rates per category
- Billable vs non-billable tracking
- Business-specific categories

### 6. Salary Rules

**Flexible payment structures:**
- Multiple rule types (hourly, monthly, commission, etc.)
- Configurable overtime multipliers
- JSON fields for bonuses/deductions
- Effective date ranges
- Multiple rules per business entity

### 7. Payments vs Payroll

**Separation of concerns:**
- **Payroll**: Calculation and approval workflow
- **Payment**: Actual money transfer
- One payroll can have multiple payments
- Supports advances, reimbursements, etc.

## Model Relationships

```
BusinessEntity
  ├── Employees
  ├── Managers
  ├── WorkCategories
  ├── SalaryRules
  ├── Payments
  └── AuditLogs

User
  ├── Employee (optional)
  ├── Manager (optional)
  └── AuditLogs (actions)

Employee
  ├── User (authentication)
  ├── BusinessEntity
  ├── Manager (direct manager)
  ├── SalaryRule (current rule)
  ├── Attendances
  ├── Payrolls
  └── Payments

Manager
  ├── User (authentication)
  ├── BusinessEntity
  └── Employees (managed)

Attendance
  ├── Employee
  ├── BusinessEntity
  └── WorkCategory (optional)

Payroll
  ├── Employee
  └── BusinessEntity

Payment
  ├── BusinessEntity
  ├── Employee (optional)
  └── Payroll (optional)

SalaryRule
  ├── BusinessEntity
  └── Employees (many-to-many via employee.salaryRuleId)

WorkCategory
  ├── BusinessEntity
  └── Attendances
```

## Index Strategy

### Compound Indexes for Serverless

**Pattern: `[filterField, deletedAt]`**
- Most queries filter by `deletedAt IS NULL`
- Compound indexes speed up filtered queries
- Reduces connection time

**Examples:**
```prisma
@@index([employeeId, deletedAt])
@@index([businessEntityId, date, deletedAt])
@@index([status, deletedAt])
```

### Date Range Indexes

**For time-based queries:**
```prisma
@@index([date, deletedAt])           // Attendance
@@index([periodStart, periodEnd, deletedAt]) // Payroll
@@index([createdAt])                   // Audit logs
```

### Foreign Key Indexes

**All foreign keys indexed:**
- Faster joins
- Better query planning
- Reduced connection time

## Soft Delete Implementation

### Query Pattern

```typescript
// Always filter by deletedAt
const employees = await prisma.employee.findMany({
  where: {
    businessEntityId: entityId,
    deletedAt: null, // Active records only
  },
})
```

### Soft Delete Helper

```typescript
// lib/soft-delete.ts
export async function softDelete(
  model: string,
  id: string,
  userId: string
) {
  // Update deletedAt
  // Create audit log
  // Return updated record
}
```

### Restore Function

```typescript
export async function restore(
  model: string,
  id: string,
  userId: string
) {
  // Set deletedAt to null
  // Create audit log
  // Return restored record
}
```

## Audit Log Implementation

### Automatic Logging

```typescript
// Middleware to log all changes
export async function logChange(
  action: string,
  entityType: string,
  entityId: string,
  changes: { before: any; after: any },
  userId: string
) {
  await prisma.auditLog.create({
    data: {
      userId,
      action,
      entityType,
      entityId,
      changes,
      ipAddress: request.ip,
      userAgent: request.headers['user-agent'],
    },
  })
}
```

### Query Audit Trail

```typescript
// Get all changes for an entity
const auditTrail = await prisma.auditLog.findMany({
  where: {
    entityType: 'Employee',
    entityId: employeeId,
  },
  orderBy: { createdAt: 'desc' },
})
```

## Connection Pooling Best Practices

### Vercel Postgres

**Connection String Format:**
```
postgresql://user:pass@host:5432/db?sslmode=require&pgbouncer=true
```

**Benefits:**
- Reduced connection overhead
- Better resource utilization
- Faster query execution

### Prisma Configuration

**Already optimized:**
- Connection pooling handled automatically
- Query optimization via indexes
- Prepared statements

**Additional optimizations:**
- Use transactions for multiple operations
- Batch queries where possible
- Use `select` to limit fields

## Migration Strategy

### Initial Migration

```bash
npx prisma migrate dev --name init
```

### Adding Soft Deletes

If adding to existing schema:
```sql
ALTER TABLE table_name ADD COLUMN deleted_at TIMESTAMP;
CREATE INDEX idx_table_deleted_at ON table_name(deleted_at);
```

### Adding Audit Logs

Create audit log triggers (optional):
```sql
CREATE OR REPLACE FUNCTION audit_trigger()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO audit_logs (entity_type, entity_id, action, changes)
  VALUES (TG_TABLE_NAME, NEW.id, TG_OP, jsonb_build_object(
    'before', row_to_json(OLD),
    'after', row_to_json(NEW)
  ));
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
```

## Performance Considerations

### Query Optimization

1. **Always include deletedAt filter**
2. **Use compound indexes**
3. **Limit result sets (pagination)**
4. **Select only needed fields**
5. **Use transactions for multiple operations**

### Index Maintenance

- Monitor index usage
- Remove unused indexes
- Add indexes for slow queries
- Consider partial indexes for common filters

### Connection Pooling

- Monitor connection count
- Adjust pool size if needed
- Use read replicas for heavy read workloads
- Cache frequently accessed data

## Security Considerations

### Soft Deletes

- Prevent accidental data loss
- Maintain referential integrity
- Enable compliance requirements

### Audit Logs

- Track all data changes
- Monitor user activity
- Support compliance audits
- Debug data issues

### Multi-Tenant Isolation

- Always filter by `businessEntityId`
- Validate entity access in middleware
- Use row-level security (optional, PostgreSQL feature)

## Example Queries

### Get Active Employees

```typescript
const employees = await prisma.employee.findMany({
  where: {
    businessEntityId: entityId,
    deletedAt: null,
    status: 'ACTIVE',
  },
  include: {
    user: true,
    manager: true,
    salaryRule: true,
  },
})
```

### Get Attendance with Work Category

```typescript
const attendance = await prisma.attendance.findMany({
  where: {
    employeeId: employeeId,
    date: { gte: startDate, lte: endDate },
    deletedAt: null,
  },
  include: {
    workCategory: true,
  },
})
```

### Get Audit Trail

```typescript
const auditTrail = await prisma.auditLog.findMany({
  where: {
    entityType: 'Employee',
    entityId: employeeId,
    createdAt: { gte: startDate },
  },
  include: {
    user: true,
  },
  orderBy: { createdAt: 'desc' },
})
```

## Next Steps

1. **Generate Prisma Client:**
   ```bash
   npx prisma generate
   ```

2. **Create Migration:**
   ```bash
   npx prisma migrate dev --name add_soft_deletes_and_audit
   ```

3. **Update API Routes:**
   - Add soft delete filters
   - Implement audit logging
   - Add business entity scoping

4. **Create Helper Functions:**
   - Soft delete utilities
   - Audit log helpers
   - Query builders with soft delete
