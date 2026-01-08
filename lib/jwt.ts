// JWT utilities for stateless authentication
// Compatible with Vercel serverless execution

import jwt from "jsonwebtoken"
import { prisma } from "./prisma"

const JWT_SECRET = process.env.JWT_SECRET || process.env.NEXTAUTH_SECRET || "fallback-secret-change-in-production"
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "7d" // 7 days default

export interface JWTPayload {
  userId: string
  email: string
  role: string
  employeeId?: string
  businessEntityId?: string
  iat?: number
  exp?: number
}

/**
 * Generate JWT token for user
 */
export function generateToken(payload: Omit<JWTPayload, "iat" | "exp">): string {
  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
  })
}

/**
 * Verify and decode JWT token
 */
export function verifyToken(token: string): JWTPayload | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as JWTPayload
    return decoded
  } catch (error) {
    return null
  }
}

/**
 * Extract token from Authorization header
 */
export function extractToken(request: Request): string | null {
  const authHeader = request.headers.get("authorization")
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return null
  }
  return authHeader.substring(7) // Remove "Bearer " prefix
}

/**
 * Get current user from request (stateless)
 */
export async function getCurrentUser(request: Request): Promise<JWTPayload | null> {
  const token = extractToken(request)
  if (!token) {
    return null
  }

  const payload = verifyToken(token)
  if (!payload) {
    return null
  }

  // Optionally verify user still exists and is active
  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    include: { employee: true },
  })

  if (!user || user.deletedAt || !user.isActive) {
    return null
  }

  return {
    ...payload,
    employeeId: user.employee?.id || payload.employeeId,
    businessEntityId: user.employee?.businessEntityId || payload.businessEntityId,
  }
}

/**
 * Require authentication middleware
 */
export async function requireAuth(request: Request): Promise<JWTPayload> {
  const user = await getCurrentUser(request)
  if (!user) {
    throw new Error("Unauthorized")
  }
  return user
}
