// Soft delete utilities for Prisma models
// All models with deletedAt field support soft deletion

import { prisma } from "./prisma"

/**
 * Soft delete a record by setting deletedAt timestamp
 * Also creates an audit log entry
 */
export async function softDelete<T extends { deletedAt: Date | null }>(
  model: string,
  id: string,
  userId: string,
  businessEntityId?: string
): Promise<T> {
  // Map model name to Prisma model
  const modelMap: Record<string, any> = {
    User: prisma.user,
    Employee: prisma.employee,
    Manager: prisma.manager,
    Attendance: prisma.attendance,
    Payroll: prisma.payroll,
    Payment: prisma.payment,
    WorkCategory: prisma.workCategory,
    SalaryRule: prisma.salaryRule,
    BusinessEntity: prisma.businessEntity,
  }

  const prismaModel = modelMap[model]
  if (!prismaModel) {
    throw new Error(`Unknown model: ${model}`)
  }

  // Get the record before deletion
  const before = await prismaModel.findUnique({
    where: { id },
  })

  if (!before) {
    throw new Error(`Record not found: ${id}`)
  }

  // Soft delete
  const after = await prismaModel.update({
    where: { id },
    data: { deletedAt: new Date() },
  })

  // Create audit log
  await prisma.auditLog.create({
    data: {
      userId,
      businessEntityId: businessEntityId || (before as any).businessEntityId,
      action: "DELETE",
      entityType: model,
      entityId: id,
      changes: {
        before: { deletedAt: before.deletedAt },
        after: { deletedAt: after.deletedAt },
      },
    },
  })

  return after as T
}

/**
 * Restore a soft-deleted record
 */
export async function restore<T extends { deletedAt: Date | null }>(
  model: string,
  id: string,
  userId: string,
  businessEntityId?: string
): Promise<T> {
  const modelMap: Record<string, any> = {
    User: prisma.user,
    Employee: prisma.employee,
    Manager: prisma.manager,
    Attendance: prisma.attendance,
    Payroll: prisma.payroll,
    Payment: prisma.payment,
    WorkCategory: prisma.workCategory,
    SalaryRule: prisma.salaryRule,
    BusinessEntity: prisma.businessEntity,
  }

  const prismaModel = modelMap[model]
  if (!prismaModel) {
    throw new Error(`Unknown model: ${model}`)
  }

  const before = await prismaModel.findUnique({
    where: { id },
  })

  if (!before) {
    throw new Error(`Record not found: ${id}`)
  }

  const after = await prismaModel.update({
    where: { id },
    data: { deletedAt: null },
  })

  await prisma.auditLog.create({
    data: {
      userId,
      businessEntityId: businessEntityId || (before as any).businessEntityId,
      action: "RESTORE",
      entityType: model,
      entityId: id,
      changes: {
        before: { deletedAt: before.deletedAt },
        after: { deletedAt: after.deletedAt },
      },
    },
  })

  return after as T
}

/**
 * Create audit log entry
 */
export async function createAuditLog(
  userId: string | null,
  action: string,
  entityType: string,
  entityId: string | null,
  changes: { before?: any; after?: any },
  businessEntityId?: string | null,
  metadata?: Record<string, any>
) {
  return await prisma.auditLog.create({
    data: {
      userId,
      businessEntityId: businessEntityId || undefined,
      action,
      entityType,
      entityId: entityId || undefined,
      changes,
      metadata: metadata || undefined,
    },
  })
}

/**
 * Get audit trail for an entity
 */
export async function getAuditTrail(
  entityType: string,
  entityId: string,
  limit: number = 50
) {
  return await prisma.auditLog.findMany({
    where: {
      entityType,
      entityId,
    },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          name: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
    take: limit,
  })
}
