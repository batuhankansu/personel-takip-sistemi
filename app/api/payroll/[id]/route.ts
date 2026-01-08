import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAuth, requireRole } from "@/lib/middleware"
import { z } from "zod"

const updatePayrollSchema = z.object({
  baseSalary: z.number().positive().optional(),
  hoursWorked: z.number().nonnegative().optional(),
  overtimeHours: z.number().nonnegative().optional(),
  overtimePay: z.number().nonnegative().optional(),
  bonuses: z.number().nonnegative().optional(),
  deductions: z.number().nonnegative().optional(),
  status: z.enum(["PENDING", "CALCULATED", "APPROVED", "PAID", "CANCELLED"]).optional(),
  paymentDate: z.string().transform((str) => new Date(str)).optional(),
  notes: z.string().optional(),
})

// Calculate payroll amounts
function calculatePayroll(data: {
  baseSalary: number
  overtimePay: number
  bonuses: number
  deductions: number
}) {
  const grossPay = Number(data.baseSalary) + Number(data.overtimePay) + Number(data.bonuses)
  const netPay = grossPay - Number(data.deductions)
  return { grossPay, netPay }
}

// GET /api/payroll/[id] - Get payroll by ID
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await requireAuth(request)
    if (session instanceof NextResponse) return session

    const payroll = await prisma.payroll.findUnique({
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

    if (!payroll) {
      return NextResponse.json(
        { error: "Payroll record not found" },
        { status: 404 }
      )
    }

    return NextResponse.json(payroll)
  } catch (error) {
    console.error("Error fetching payroll:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

// PATCH /api/payroll/[id] - Update payroll
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await requireRole(request, ["ADMIN", "HR"])
    if (session instanceof NextResponse) return session

    const body = await request.json()
    const data = updatePayrollSchema.parse(body)

    const existing = await prisma.payroll.findUnique({
      where: { id: params.id },
    })

    if (!existing) {
      return NextResponse.json(
        { error: "Payroll record not found" },
        { status: 404 }
      )
    }

    // Recalculate if financial fields changed
    const baseSalary = data.baseSalary ?? Number(existing.baseSalary)
    const overtimePay = data.overtimePay ?? Number(existing.overtimePay)
    const bonuses = data.bonuses ?? Number(existing.bonuses)
    const deductions = data.deductions ?? Number(existing.deductions)

    const { grossPay, netPay } = calculatePayroll({
      baseSalary,
      overtimePay,
      bonuses,
      deductions,
    })

    const updated = await prisma.payroll.update({
      where: { id: params.id },
      data: {
        ...data,
        grossPay,
        netPay,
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
    console.error("Error updating payroll:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

// DELETE /api/payroll/[id] - Delete payroll
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await requireRole(request, ["ADMIN", "HR"])
    if (session instanceof NextResponse) return session

    await prisma.payroll.delete({
      where: { id: params.id },
    })

    return NextResponse.json({ message: "Payroll record deleted successfully" })
  } catch (error) {
    console.error("Error deleting payroll:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
