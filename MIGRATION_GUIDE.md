# Migration Guide: Updating to New Schema

## Overview

The schema has been redesigned with:
- Soft deletes on all main models
- Audit log tracking
- Business entity (multi-tenant)
- Work categories
- Salary rules
- Separate payments model
- Manager hierarchy

## Migration Steps

### Option 1: Fresh Start (Recommended for New Projects)

If you haven't deployed to production yet:

```bash
# 1. Delete existing migrations
rm -rf prisma/migrations

# 2. Reset database (WARNING: Deletes all data)
npx prisma migrate reset

# 3. Create new migration
npx prisma migrate dev --name complete_schema

# 4. Seed database
npm run db:seed
```

### Option 2: Incremental Migration (For Existing Data)

If you have existing data, create a migration:

```bash
# 1. Create migration
npx prisma migrate dev --name add_soft_deletes_and_new_models

# 2. Review migration SQL
# Edit prisma/migrations/XXXXX_add_soft_deletes/migration.sql if needed

# 3. Apply migration
npx prisma migrate deploy
```

### Option 3: Manual Migration (For Production)

1. **Backup Database:**
   ```bash
   pg_dump your_database > backup.sql
   ```

2. **Add Soft Delete Columns:**
   ```sql
   ALTER TABLE users ADD COLUMN deleted_at TIMESTAMP;
   ALTER TABLE employees ADD COLUMN deleted_at TIMESTAMP;
   ALTER TABLE attendances ADD COLUMN deleted_at TIMESTAMP;
   ALTER TABLE payrolls ADD COLUMN deleted_at TIMESTAMP;
   -- Add to all other tables
   ```

3. **Create Indexes:**
   ```sql
   CREATE INDEX idx_users_deleted_at ON users(deleted_at);
   CREATE INDEX idx_employees_deleted_at ON employees(deleted_at);
   -- Add indexes for all tables
   ```

4. **Create New Tables:**
   ```sql
   -- BusinessEntity
   CREATE TABLE business_entities (...);
   
   -- Manager
   CREATE TABLE managers (...);
   
   -- WorkCategory
   CREATE TABLE work_categories (...);
   
   -- SalaryRule
   CREATE TABLE salary_rules (...);
   
   -- Payment
   CREATE TABLE payments (...);
   
   -- AuditLog
   CREATE TABLE audit_logs (...);
   ```

5. **Add Foreign Keys:**
   ```sql
   ALTER TABLE employees ADD COLUMN business_entity_id TEXT;
   ALTER TABLE employees ADD CONSTRAINT fk_employees_business_entity 
     FOREIGN KEY (business_entity_id) REFERENCES business_entities(id);
   -- Add other foreign keys
   ```

6. **Migrate Existing Data:**
   ```sql
   -- Create default business entity
   INSERT INTO business_entities (id, name, country, created_at, updated_at)
   VALUES ('default-entity-id', 'Default Company', 'TR', NOW(), NOW());
   
   -- Update existing records
   UPDATE employees SET business_entity_id = 'default-entity-id';
   UPDATE attendances SET business_entity_id = 'default-entity-id';
   -- Update all other tables
   ```

## Schema Changes Summary

### New Models
- ✅ BusinessEntity
- ✅ Manager
- ✅ WorkCategory
- ✅ SalaryRule
- ✅ Payment
- ✅ AuditLog

### Modified Models
- ✅ User - Added `deletedAt`, `isActive`, `lastLoginAt`
- ✅ Employee - Added `deletedAt`, `businessEntityId`, `managerId`, `salaryRuleId`
- ✅ Attendance - Added `deletedAt`, `businessEntityId`, `workCategoryId`, `approvedBy`, `approvedAt`
- ✅ Payroll - Added `deletedAt`, `businessEntityId`, `approvedBy`, `approvedAt`

### New Fields
- `deletedAt` - Soft delete timestamp (all main models)
- `businessEntityId` - Multi-tenant scoping (all data models)
- `isActive` - Active status flag (User, Manager, WorkCategory, SalaryRule, BusinessEntity)
- `approvedBy` / `approvedAt` - Approval tracking (Attendance, Payroll)

### New Enums
- ManagerLevel
- SalaryRuleType
- PaymentType
- PaymentMethod
- PaymentStatus

## Code Updates Required

### 1. Update API Routes

**Before:**
```typescript
const employees = await prisma.employee.findMany({
  where: { status: 'ACTIVE' },
})
```

**After:**
```typescript
import { withBusinessEntity } from '@/lib/query-helpers'

const employees = await prisma.employee.findMany({
  where: withBusinessEntity(businessEntityId, { status: 'ACTIVE' }),
})
```

### 2. Add Soft Delete to Deletes

**Before:**
```typescript
await prisma.employee.delete({ where: { id } })
```

**After:**
```typescript
import { softDelete } from '@/lib/soft-delete'

await softDelete('Employee', id, userId, businessEntityId)
```

### 3. Add Audit Logging

**Before:**
```typescript
await prisma.employee.update({
  where: { id },
  data: { salary: newSalary },
})
```

**After:**
```typescript
import { createAuditLog } from '@/lib/soft-delete'

const before = await prisma.employee.findUnique({ where: { id } })
const after = await prisma.employee.update({
  where: { id },
  data: { salary: newSalary },
})

await createAuditLog(
  userId,
  'UPDATE',
  'Employee',
  id,
  { before, after },
  businessEntityId
)
```

### 4. Add Business Entity Scoping

All queries should include `businessEntityId`:
```typescript
const where = {
  businessEntityId,
  deletedAt: null,
  // ... other filters
}
```

## Testing Migration

1. **Test Soft Deletes:**
   ```typescript
   // Delete
   await softDelete('Employee', id, userId)
   
   // Verify deleted
   const employee = await prisma.employee.findUnique({ where: { id } })
   expect(employee.deletedAt).not.toBeNull()
   
   // Restore
   await restore('Employee', id, userId)
   ```

2. **Test Audit Logs:**
   ```typescript
   // Perform action
   await updateEmployee(id, data)
   
   // Check audit log
   const logs = await getAuditTrail('Employee', id)
   expect(logs[0].action).toBe('UPDATE')
   ```

3. **Test Business Entity Isolation:**
   ```typescript
   // Create employee in entity A
   const empA = await createEmployee(entityA, data)
   
   // Try to access from entity B
   const empB = await prisma.employee.findUnique({
     where: { id: empA.id, businessEntityId: entityB },
   })
   expect(empB).toBeNull()
   ```

## Rollback Plan

If migration fails:

1. **Restore from Backup:**
   ```bash
   psql your_database < backup.sql
   ```

2. **Revert Migration:**
   ```bash
   npx prisma migrate resolve --rolled-back migration_name
   ```

3. **Fix Issues and Retry:**
   - Review error logs
   - Fix schema issues
   - Re-run migration

## Post-Migration Checklist

- [ ] All soft deletes working
- [ ] Audit logs being created
- [ ] Business entity scoping enforced
- [ ] All queries filter by `deletedAt`
- [ ] Indexes created successfully
- [ ] Foreign keys working
- [ ] Existing data migrated
- [ ] API routes updated
- [ ] Tests passing
- [ ] Performance acceptable

## Support

For issues during migration:
1. Check Prisma migration logs
2. Review database logs
3. Verify connection string
4. Check index creation
5. Verify foreign key constraints
