import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAuth } from "@/lib/middleware"
import { z } from "zod"
import { calculateHours } from "@/lib/utils"

const attendanceSchema = z.object({
  employeeId: z.string(),
  date: z.string().transform((str) => new Date(str)),
  checkIn: z.string().transform((str) => new Date(str)).optional(),
  checkOut: z.string().transform((str) => new Date(str)).optional(),
  breakDuration: z.number().int().min(0).default(0),
  status: z.enum(["PRESENT", "ABSENT", "LATE", "EARLY_LEAVE", "HALF_DAY", "ON_LEAVE"]).optional(),
  notes: z.string().optional(),
  location: z.string().optional(),
})

// GET /api/attendance - List attendance records
export async function GET(request: NextRequest) {
  try {
    const session = await requireAuth(request)
    if (session instanceof NextResponse) return session

    const { searchParams } = new URL(request.url)
    const employeeId = searchParams.get("employeeId")
    const startDate = searchParams.get("startDate")
    const endDate = searchParams.get("endDate")
    const page = parseInt(searchParams.get("page") || "1")
    const limit = parseInt(searchParams.get("limit") || "20")
    const skip = (page - 1) * limit

    const where: any = {}
    if (employeeId) where.employeeId = employeeId
    if (startDate || endDate) {
      where.date = {}
      if (startDate) where.date.gte = new Date(startDate)
      if (endDate) where.date.lte = new Date(endDate)
    }

    // If user is employee, only show their own records
    const userRole = (session.user as any)?.role
    if (userRole === "EMPLOYEE" && (session.user as any)?.employeeId) {
      where.employeeId = (session.user as any).employeeId
    }

    const [attendances, total] = await Promise.all([
      prisma.attendance.findMany({
        where,
        skip,
        take: limit,
        orderBy: { date: "desc" },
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
      }),
      prisma.attendance.count({ where }),
    ])

    return NextResponse.json({
      attendances,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error("Error fetching attendance:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

// POST /api/attendance - Create attendance record (check-in)
export async function POST(request: NextRequest) {
  try {
    const session = await requireAuth(request)
    if (session instanceof NextResponse) return session

    const body = await request.json()
    const data = attendanceSchema.parse(body)

    // Use employeeId from session if user is employee
    const userRole = (session.user as any)?.role
    if (userRole === "EMPLOYEE") {
      data.employeeId = (session.user as any).employeeId
    }

    const today = new Date()
    today.setHours(0, 0, 0, 0)

    // Check if attendance already exists for today
    const existing = await prisma.attendance.findUnique({
      where: {
        employeeId_date: {
          employeeId: data.employeeId,
          date: data.date,
        },
      },
    })

    if (existing) {
      // Update existing record (check-out scenario)
      if (data.checkOut && existing.checkIn) {
        const totalHours = calculateHours(
          existing.checkIn,
          data.checkOut,
          data.breakDuration || existing.breakDuration
        )

        const updated = await prisma.attendance.update({
          where: { id: existing.id },
          data: {
            checkOut: data.checkOut,
            breakDuration: data.breakDuration || existing.breakDuration,
            totalHours,
            status: data.status || existing.status,
            notes: data.notes || existing.notes,
            location: data.location || existing.location,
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

        return NextResponse.json(updated, { status: 200 })
      }

      return NextResponse.json(
        { error: "Attendance record already exists for this date" },
        { status: 400 }
      )
    }

    // Create new attendance record
    const attendance = await prisma.attendance.create({
      data: {
        ...data,
        status: data.status || "PRESENT",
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

    return NextResponse.json(attendance, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", details: error.errors },
        { status: 400 }
      )
    }
    console.error("Error creating attendance:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
