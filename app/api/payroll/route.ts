import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAuth, requireRole } from "@/lib/middleware"
import { z } from "zod"

const payrollSchema = z.object({
  employeeId: z.string(),
  periodStart: z.string().transform((str) => new Date(str)),
  periodEnd: z.string().transform((str) => new Date(str)),
  baseSalary: z.number().positive(),
  hoursWorked: z.number().nonnegative(),
  overtimeHours: z.number().nonnegative().default(0),
  overtimePay: z.number().nonnegative().default(0),
  bonuses: z.number().nonnegative().default(0),
  deductions: z.number().nonnegative().default(0),
  notes: z.string().optional(),
})

// Calculate payroll amounts
function calculatePayroll(data: z.infer<typeof payrollSchema>) {
  const grossPay = Number(data.baseSalary) + Number(data.overtimePay) + Number(data.bonuses)
  const netPay = grossPay - Number(data.deductions)
  return { grossPay, netPay }
}

// GET /api/payroll - List payroll records
export async function GET(request: NextRequest) {
  try {
    const session = await requireAuth(request)
    if (session instanceof NextResponse) return session

    const { searchParams } = new URL(request.url)
    const employeeId = searchParams.get("employeeId")
    const startDate = searchParams.get("startDate")
    const endDate = searchParams.get("endDate")
    const status = searchParams.get("status")
    const page = parseInt(searchParams.get("page") || "1")
    const limit = parseInt(searchParams.get("limit") || "20")
    const skip = (page - 1) * limit

    const where: any = {}
    if (employeeId) where.employeeId = employeeId
    if (status) where.status = status
    if (startDate || endDate) {
      where.periodStart = {}
      if (startDate) where.periodStart.gte = new Date(startDate)
      if (endDate) where.periodEnd = { lte: new Date(endDate) }
    }

    // If user is employee, only show their own records
    const userRole = (session.user as any)?.role
    if (userRole === "EMPLOYEE" && (session.user as any)?.employeeId) {
      where.employeeId = (session.user as any).employeeId
    }

    const [payrolls, total] = await Promise.all([
      prisma.payroll.findMany({
        where,
        skip,
        take: limit,
        orderBy: { periodStart: "desc" },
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
      prisma.payroll.count({ where }),
    ])

    return NextResponse.json({
      payrolls,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error("Error fetching payroll:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

// POST /api/payroll - Create payroll record
export async function POST(request: NextRequest) {
  try {
    const session = await requireRole(request, ["ADMIN", "HR"])
    if (session instanceof NextResponse) return session

    const body = await request.json()
    const data = payrollSchema.parse(body)

    const { grossPay, netPay } = calculatePayroll(data)

    const payroll = await prisma.payroll.create({
      data: {
        ...data,
        grossPay,
        netPay,
        status: "PENDING",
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

    return NextResponse.json(payroll, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", details: error.errors },
        { status: 400 }
      )
    }
    console.error("Error creating payroll:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
