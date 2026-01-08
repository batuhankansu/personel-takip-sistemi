# Prisma Schema Summary

## Complete Model List

### Core Models

1. **BusinessEntity** - Multi-tenant business organization
2. **User** - Authentication and user accounts
3. **Session** - NextAuth session management
4. **Employee** - Employee information and details
5. **Manager** - Manager hierarchy and permissions
6. **WorkCategory** - Work type categorization
7. **Attendance** - Daily attendance tracking
8. **SalaryRule** - Flexible salary calculation rules
9. **Payroll** - Payroll calculations and approvals
10. **Payment** - Actual payment transactions
11. **AuditLog** - Complete audit trail

## Key Features

### ✅ Soft Deletes
- All main models have `deletedAt` field
- Data recovery capability
- Maintains referential integrity
- Audit trail preserved

### ✅ Audit Logs
- Tracks all CREATE, UPDATE, DELETE actions
- Stores before/after values
- Includes user, IP, user agent
- Business entity scoped

### ✅ Serverless Optimized
- Compound indexes on frequently queried fields
- All indexes include `deletedAt` for filtering
- Foreign keys properly indexed
- Date range indexes for time-based queries

### ✅ Multi-Tenant
- All data scoped to `businessEntityId`
- Data isolation per business
- Shared infrastructure

### ✅ Flexible Salary Rules
- Multiple rule types (hourly, monthly, commission, etc.)
- Configurable overtime multipliers
- JSON fields for bonuses/deductions
- Effective date ranges

### ✅ Work Categories
- Categorize attendance by work type
- Optional hourly rates
- Billable tracking
- Business-specific

### ✅ Payments Separate from Payroll
- Payroll = calculation workflow
- Payment = actual money transfer
- Supports advances, reimbursements
- Multiple payment methods

## Index Strategy

### Pattern: `[filterField, deletedAt]`

All indexes follow this pattern for serverless optimization:
- Fast lookups with soft delete filter
- Reduced connection time
- Better query planning

### Examples:
```prisma
@@index([employeeId, deletedAt])
@@index([businessEntityId, date, deletedAt])
@@index([status, deletedAt])
```

## Relationships

```
BusinessEntity (1) ──→ (N) Employee
BusinessEntity (1) ──→ (N) Manager
BusinessEntity (1) ──→ (N) WorkCategory
BusinessEntity (1) ──→ (N) SalaryRule
BusinessEntity (1) ──→ (N) Payment
BusinessEntity (1) ──→ (N) AuditLog

User (1) ──→ (1) Employee (optional)
User (1) ──→ (1) Manager (optional)
User (1) ──→ (N) AuditLog

Employee (N) ──→ (1) Manager
Employee (N) ──→ (1) SalaryRule
Employee (1) ──→ (N) Attendance
Employee (1) ──→ (N) Payroll
Employee (1) ──→ (N) Payment

Attendance (N) ──→ (1) WorkCategory (optional)
Payroll (1) ──→ (N) Payment (optional)
```

## Enums

- **UserRole**: ADMIN, HR, MANAGER, EMPLOYEE
- **EmployeeStatus**: ACTIVE, INACTIVE, TERMINATED, ON_LEAVE, SUSPENDED
- **ManagerLevel**: SUPERVISOR, MANAGER, SENIOR_MANAGER, DIRECTOR, VP
- **AttendanceStatus**: PRESENT, ABSENT, LATE, EARLY_LEAVE, HALF_DAY, ON_LEAVE, SICK_LEAVE, VACATION, HOLIDAY
- **SalaryRuleType**: HOURLY, MONTHLY, ANNUAL, COMMISSION, PROJECT_BASED
- **PayrollStatus**: PENDING, CALCULATED, APPROVED, PAID, CANCELLED, REJECTED
- **PaymentType**: SALARY, BONUS, ADVANCE, REIMBURSEMENT, COMMISSION, OVERTIME, OTHER
- **PaymentMethod**: BANK_TRANSFER, CASH, CHECK, CREDIT_CARD, PAYPAL, OTHER
- **PaymentStatus**: PENDING, PROCESSING, COMPLETED, FAILED, CANCELLED, REFUNDED

## Next Steps

1. **Generate Prisma Client:**
   ```bash
   npx prisma generate
   ```

2. **Create Migration:**
   ```bash
   npx prisma migrate dev --name complete_schema_with_soft_deletes
   ```

3. **Update API Routes:**
   - Add soft delete filters
   - Implement audit logging
   - Add business entity scoping

4. **Use Helper Functions:**
   - `lib/soft-delete.ts` - Soft delete utilities
   - `lib/query-helpers.ts` - Query builders
