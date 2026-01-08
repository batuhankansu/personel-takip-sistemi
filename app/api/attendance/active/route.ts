// GET /api/attendance/active
// Get active check-in for today (UTC)
// Returns current attendance status
// Stateless, compatible with Vercel serverless

import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAuth } from "@/lib/jwt"
import { getTodayUTC } from "@/lib/attendance-utils"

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

    const today = getTodayUTC()

    // Find today's attendance record
    const attendance = await prisma.attendance.findUnique({
      where: {
        employeeId_date: {
          employeeId: user.employeeId,
          date: today,
        },
      },
      include: {
        workCategory: {
          select: {
            id: true,
            name: true,
            code: true,
          },
        },
        employee: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            employeeId: true,
          },
        },
      },
    })

    // If no attendance record, return not checked in
    if (!attendance || attendance.deletedAt) {
      return NextResponse.json({
        isCheckedIn: false,
        isCheckedOut: false,
        attendance: null,
      })
    }

    // Return attendance status
    return NextResponse.json({
      isCheckedIn: !!attendance.checkIn,
      isCheckedOut: !!attendance.checkOut,
      attendance: {
        id: attendance.id,
        date: attendance.date,
        checkIn: attendance.checkIn,
        checkOut: attendance.checkOut,
        breakDuration: attendance.breakDuration,
        totalHours: attendance.totalHours,
        status: attendance.status,
        location: attendance.location,
        notes: attendance.notes,
        workCategory: attendance.workCategory,
        employee: attendance.employee,
        createdAt: attendance.createdAt,
        updatedAt: attendance.updatedAt,
      },
    })
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    console.error("Get active attendance error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
