// POST /api/attendance/check-out
// Check out for today (UTC)
// Calculates total hours automatically
// Stateless, compatible with Vercel serverless

import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAuth } from "@/lib/jwt"
import { getTodayUTC, getCurrentUTC, calculateHoursUTC } from "@/lib/attendance-utils"
import { z } from "zod"
import { createAuditLog } from "@/lib/soft-delete"

const checkOutSchema = z.object({
  breakDuration: z.number().int().min(0).optional().default(0), // minutes
  notes: z.string().optional(),
})

export async function POST(request: NextRequest) {
  try {
    // Authenticate user
    const user = await requireAuth(request)

    if (!user.employeeId || !user.businessEntityId) {
      return NextResponse.json(
        { error: "User must be associated with an employee" },
        { status: 403 }
      )
    }

    // Parse request body
    const body = await request.json().catch(() => ({}))
    const data = checkOutSchema.parse(body)

    const today = getTodayUTC()
    const checkOutTime = getCurrentUTC()

    // Find today's attendance record
    const attendance = await prisma.attendance.findUnique({
      where: {
        employeeId_date: {
          employeeId: user.employeeId,
          date: today,
        },
      },
    })

    if (!attendance) {
      return NextResponse.json(
        { error: "No check-in found for today" },
        { status: 404 }
      )
    }

    if (attendance.deletedAt) {
      return NextResponse.json(
        { error: "Attendance record not found" },
        { status: 404 }
      )
    }

    if (!attendance.checkIn) {
      return NextResponse.json(
        { error: "Check-in time not found" },
        { status: 400 }
      )
    }

    if (attendance.checkOut) {
      return NextResponse.json(
        {
          error: "Already checked out today",
          attendance: {
            id: attendance.id,
            checkIn: attendance.checkIn,
            checkOut: attendance.checkOut,
            totalHours: attendance.totalHours,
          },
        },
        { status: 409 } // Conflict
      )
    }

    // Calculate total hours
    const totalHours = calculateHoursUTC(
      attendance.checkIn,
      checkOutTime,
      data.breakDuration
    )

    // Update attendance record
    const updated = await prisma.attendance.update({
      where: { id: attendance.id },
      data: {
        checkOut: checkOutTime,
        breakDuration: data.breakDuration,
        totalHours,
        notes: data.notes || attendance.notes,
      },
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

    // Create audit log
    await createAuditLog(
      user.userId,
      "UPDATE",
      "Attendance",
      updated.id,
      {
        before: attendance,
        after: updated,
      },
      user.businessEntityId
    )

    return NextResponse.json({
      message: "Checked out successfully",
      attendance: {
        id: updated.id,
        date: updated.date,
        checkIn: updated.checkIn,
        checkOut: updated.checkOut,
        breakDuration: updated.breakDuration,
        totalHours: updated.totalHours,
        status: updated.status,
        workCategory: updated.workCategory,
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

    console.error("Check-out error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
