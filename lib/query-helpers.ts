// Query helpers for soft-delete enabled models
// Ensures all queries filter out soft-deleted records

import { Prisma } from "@prisma/client"

/**
 * Add soft delete filter to where clause
 */
export function withSoftDelete<T extends Prisma.Enumerable<any>>(
  where: T
): T & { deletedAt: null } {
  return {
    ...where,
    deletedAt: null,
  }
}

/**
 * Query builder for active records only
 */
export const activeOnly = {
  deletedAt: null,
}

/**
 * Query builder for deleted records only
 */
export const deletedOnly = {
  deletedAt: { not: null },
}

/**
 * Query builder for all records (including deleted)
 */
export const allRecords = {}

/**
 * Common where clauses for business entity scoping
 */
export function withBusinessEntity(
  businessEntityId: string,
  additionalWhere: any = {}
) {
  return {
    businessEntityId,
    deletedAt: null,
    ...additionalWhere,
  }
}

/**
 * Date range filter helper
 */
export function dateRange(startDate: Date, endDate: Date) {
  return {
    gte: startDate,
    lte: endDate,
  }
}

/**
 * Pagination helper
 */
export function paginate(page: number = 1, limit: number = 20) {
  const skip = (page - 1) * limit
  return {
    skip,
    take: limit,
  }
}
