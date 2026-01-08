import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAuth, requireRole } from "@/lib/middleware"
import { z } from "zod"
import { calculateHours } from "@/lib/utils"

const updateAttendanceSchema = z.object({
  checkIn: z.string().transform((str) => new Date(str)).optional(),
  checkOut: z.string().transform((str) => new Date(str)).optional(),
  breakDuration: z.number().int().min(0).optional(),
  status: z.enum(["PRESENT", "ABSENT", "LATE", "EARLY_LEAVE", "HALF_DAY", "ON_LEAVE"]).optional(),
  notes: z.string().optional(),
  location: z.string().optional(),
})

// GET /api/attendance/[id] - Get attendance by ID
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await requireAuth(request)
    if (session instanceof NextResponse) return session

    const attendance = await prisma.attendance.findUnique({
      where: { id: params.id },
      include: {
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

    if (!attendance) {
      return NextResponse.json(
        { error: "Attendance record not found" },
        { status: 404 }
      )
    }

    return NextResponse.json(attendance)
  } catch (error) {
    console.error("Error fetching attendance:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

// PATCH /api/attendance/[id] - Update attendance
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await requireAuth(request)
    if (session instanceof NextResponse) return session

    const body = await request.json()
    const data = updateAttendanceSchema.parse(body)

    // Get existing attendance
    const existing = await prisma.attendance.findUnique({
      where: { id: params.id },
    })

    if (!existing) {
      return NextResponse.json(
        { error: "Attendance record not found" },
        { status: 404 }
      )
    }

    // Check permissions - employees can only update their own records
    const userRole = (session.user as any)?.role
    if (userRole === "EMPLOYEE" && existing.employeeId !== (session.user as any)?.employeeId) {
      return NextResponse.json(
        { error: "Forbidden" },
        { status: 403 }
      )
    }

    // Calculate total hours if both checkIn and checkOut are present
    let totalHours = existing.totalHours
    const checkIn = data.checkIn ? new Date(data.checkIn) : existing.checkIn
    const checkOut = data.checkOut ? new Date(data.checkOut) : existing.checkOut
    const breakDuration = data.breakDuration ?? existing.breakDuration

    if (checkIn && checkOut) {
      totalHours = calculateHours(checkIn, checkOut, breakDuration)
    }

    const updated = await prisma.attendance.update({
      where: { id: params.id },
      data: {
        ...data,
        totalHours,
      },
      include: {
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

    return NextResponse.json(updated)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", details: error.errors },
        { status: 400 }
      )
    }
    console.error("Error updating attendance:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

// DELETE /api/attendance/[id] - Delete attendance
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await requireRole(request, ["ADMIN", "HR", "MANAGER"])
    if (session instanceof NextResponse) return session

    await prisma.attendance.delete({
      where: { id: params.id },
    })

    return NextResponse.json({ message: "Attendance record deleted successfully" })
  } catch (error) {
    console.error("Error deleting attendance:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
