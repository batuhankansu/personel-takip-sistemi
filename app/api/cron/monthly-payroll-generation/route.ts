import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

// Vercel Cron Job: Monthly payroll generation
// Runs on the 1st of each month at 9:00 AM UTC
// Generates payroll records for the previous month

export async function GET(request: NextRequest) {
  try {
    // Verify cron secret
    const authHeader = request.headers.get("authorization")
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    // Calculate previous month period
    const now = new Date()
    const periodStart = new Date(now.getFullYear(), now.getMonth() - 1, 1)
    const periodEnd = new Date(now.getFullYear(), now.getMonth(), 0)

    // Get all active employees
    const employees = await prisma.employee.findMany({
      where: {
        status: "ACTIVE",
      },
    })

    const payrollsCreated = []

    for (const employee of employees) {
      // Check if payroll already exists for this period
      const existing = await prisma.payroll.findUnique({
        where: {
          employeeId_periodStart_periodEnd: {
            employeeId: employee.id,
            periodStart,
            periodEnd,
          },
        },
      })

      if (existing) {
        continue // Skip if already exists
      }

      // Calculate hours worked from attendance records
      const attendances = await prisma.attendance.findMany({
        where: {
          employeeId: employee.id,
          date: {
            gte: periodStart,
            lte: periodEnd,
          },
          status: "PRESENT",
        },
      })

      const totalHours = attendances.reduce((sum, att) => {
        return sum + Number(att.totalHours || 0)
      }, 0)

      // Calculate overtime (assuming 40 hours/week = 160 hours/month)
      const standardHours = 160
      const overtimeHours = Math.max(0, totalHours - standardHours)
      const hourlyRate = Number(employee.salary) / standardHours
      const overtimePay = overtimeHours * hourlyRate * 1.5 // 1.5x for overtime

      const grossPay = Number(employee.salary) + overtimePay
      const netPay = grossPay // Add deductions logic here if needed

      const payroll = await prisma.payroll.create({
        data: {
          employeeId: employee.id,
          periodStart,
          periodEnd,
          baseSalary: employee.salary,
          hoursWorked: totalHours,
          overtimeHours,
          overtimePay,
          bonuses: 0,
          deductions: 0,
          grossPay,
          netPay,
          status: "PENDING",
        },
      })

      payrollsCreated.push(payroll.id)
    }

    return NextResponse.json({
      success: true,
      message: "Monthly payroll generation completed",
      periodStart: periodStart.toISOString(),
      periodEnd: periodEnd.toISOString(),
      payrollsCreated: payrollsCreated.length,
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error("Error in monthly payroll generation:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

export const POST = GET
