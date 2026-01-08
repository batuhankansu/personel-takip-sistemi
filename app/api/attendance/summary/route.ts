// GET /api/attendance/summary
// Get attendance summary for date range (UTC)
// Returns statistics and summary data
// Stateless, compatible with Vercel serverless

import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAuth } from "@/lib/jwt"
import { z } from "zod"

const summaryQuerySchema = z.object({
  startDate: z.string().optional().transform((str) => str ? new Date(str) : undefined),
  endDate: z.string().optional().transform((str) => str ? new Date(str) : undefined),
  employeeId: z.string().optional(),
})

export async function GET(request: NextRequest) {
  try {
    // Authenticate user
    const user = await requireAuth(request)

    if (!user.employeeId || !user.businessEntityId) {
      return NextResponse.json(
        { error: "User must be associated with an employee" },
        { status: 403 }
      )
    }

    // Parse query parameters
    const { searchParams } = new URL(request.url)
    const query = summaryQuerySchema.parse({
      startDate: searchParams.get("startDate") || undefined,
      endDate: searchParams.get("endDate") || undefined,
      employeeId: searchParams.get("employeeId") || undefined,
    })

    // Default to current month if no dates provided
    const now = new Date()
    const startDate = query.startDate || new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1))
    const endDate = query.endDate || new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 0))

    // Determine employee ID (use query param or current user's employee)
    const employeeId = query.employeeId || user.employeeId

    // Check permissions - employees can only view their own summary
    if (user.role === "EMPLOYEE" && employeeId !== user.employeeId) {
      return NextResponse.json(
        { error: "Forbidden - can only view own summary" },
        { status: 403 }
      )
    }

    // Build where clause
    const where: any = {
      employeeId,
      businessEntityId: user.businessEntityId,
      deletedAt: null,
      date: {
        gte: startDate,
        lte: endDate,
      },
    }

    // Get all attendance records in date range
    const attendances = await prisma.attendance.findMany({
      where,
      orderBy: { date: "desc" },
      include: {
        workCategory: {
          select: {
            id: true,
            name: true,
            code: true,
          },
        },
      },
    })

    // Calculate statistics
    const totalDays = attendances.length
    const presentDays = attendances.filter((a) => a.status === "PRESENT").length
    const absentDays = attendances.filter((a) => a.status === "ABSENT").length
    const lateDays = attendances.filter((a) => a.status === "LATE").length
    const onLeaveDays = attendances.filter((a) => 
      ["ON_LEAVE", "SICK_LEAVE", "VACATION"].includes(a.status)
    ).length

    // Calculate total hours
    const totalHours = attendances.reduce((sum, att) => {
      return sum + Number(att.totalHours || 0)
    }, 0)

    // Calculate hours by work category
    const hoursByCategory = attendances.reduce((acc, att) => {
      const categoryName = att.workCategory?.name || "Uncategorized"
      const hours = Number(att.totalHours || 0)
      acc[categoryName] = (acc[categoryName] || 0) + hours
      return acc
    }, {} as Record<string, number>)

    // Get employee info
    const employee = await prisma.employee.findUnique({
      where: { id: employeeId },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        employeeId: true,
        department: true,
        position: true,
      },
    })

    return NextResponse.json({
      summary: {
        period: {
          startDate,
          endDate,
        },
        employee,
        statistics: {
          totalDays,
          presentDays,
          absentDays,
          lateDays,
          onLeaveDays,
          totalHours: Math.round(totalHours * 100) / 100, // Round to 2 decimals
          averageHoursPerDay: totalDays > 0 ? Math.round((totalHours / totalDays) * 100) / 100 : 0,
        },
        hoursByCategory,
        attendances: attendances.map((att) => ({
          id: att.id,
          date: att.date,
          checkIn: att.checkIn,
          checkOut: att.checkOut,
          totalHours: att.totalHours,
          status: att.status,
          workCategory: att.workCategory,
        })),
      },
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", details: error.errors },
        { status: 400 }
      )
    }

    if (error instanceof Error && error.message === "Unauthorized") {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    console.error("Get attendance summary error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
