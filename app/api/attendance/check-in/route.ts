// POST /api/attendance/check-in
// Check in for today (UTC)
// Prevents double check-in
// Stateless, compatible with Vercel serverless

import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAuth } from "@/lib/jwt"
import { getTodayUTC, getCurrentUTC } from "@/lib/attendance-utils"
import { z } from "zod"
import { createAuditLog } from "@/lib/soft-delete"

const checkInSchema = z.object({
  workCategoryId: z.string().optional(),
  location: z.string().optional(),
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
    const data = checkInSchema.parse(body)

    const today = getTodayUTC()
    const checkInTime = getCurrentUTC()

    // Check if employee exists and is active
    const employee = await prisma.employee.findUnique({
      where: { id: user.employeeId },
    })

    if (!employee || employee.deletedAt || employee.status !== "ACTIVE") {
      return NextResponse.json(
        { error: "Employee not found or inactive" },
        { status: 404 }
      )
    }

    // Check if already checked in today (prevent double check-in)
    const existingAttendance = await prisma.attendance.findUnique({
      where: {
        employeeId_date: {
          employeeId: user.employeeId,
          date: today,
        },
      },
    })

    if (existingAttendance) {
      // If already checked in and not checked out, return existing record
      if (existingAttendance.checkIn && !existingAttendance.checkOut) {
        return NextResponse.json(
          {
            error: "Already checked in today",
            attendance: {
              id: existingAttendance.id,
              checkIn: existingAttendance.checkIn,
              date: existingAttendance.date,
            },
          },
          { status: 409 } // Conflict
        )
      }

      // If checked out, update with new check-in
      const updated = await prisma.attendance.update({
        where: { id: existingAttendance.id },
        data: {
          checkIn: checkInTime,
          checkOut: null, // Reset check-out
          totalHours: null, // Reset hours
          status: "PRESENT",
          workCategoryId: data.workCategoryId || existingAttendance.workCategoryId,
          location: data.location || existingAttendance.location,
          notes: data.notes || existingAttendance.notes,
          deletedAt: null, // Restore if was soft-deleted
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
          before: existingAttendance,
          after: updated,
        },
        user.businessEntityId
      )

      return NextResponse.json({
        message: "Checked in successfully",
        attendance: {
          id: updated.id,
          date: updated.date,
          checkIn: updated.checkIn,
          status: updated.status,
          workCategory: updated.workCategory,
        },
      })
    }

    // Create new attendance record
    const attendance = await prisma.attendance.create({
      data: {
        employeeId: user.employeeId,
        businessEntityId: user.businessEntityId,
        date: today,
        checkIn: checkInTime,
        status: "PRESENT",
        workCategoryId: data.workCategoryId,
        location: data.location,
        notes: data.notes,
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
      "CREATE",
      "Attendance",
      attendance.id,
      {
        after: attendance,
      },
      user.businessEntityId
    )

    return NextResponse.json(
      {
        message: "Checked in successfully",
        attendance: {
          id: attendance.id,
          date: attendance.date,
          checkIn: attendance.checkIn,
          status: attendance.status,
          workCategory: attendance.workCategory,
        },
      },
      { status: 201 }
    )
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

    console.error("Check-in error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
