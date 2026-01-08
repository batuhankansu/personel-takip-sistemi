import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

// Vercel Cron Job: Weekly reports
// Runs every Monday at 9:00 AM UTC
// Generates weekly attendance and payroll summaries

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

    // Calculate last week period
    const now = new Date()
    const weekStart = new Date(now)
    weekStart.setDate(now.getDate() - 7)
    weekStart.setHours(0, 0, 0, 0)

    const weekEnd = new Date(now)
    weekEnd.setHours(23, 59, 59, 999)

    // Get attendance statistics
    const attendanceStats = await prisma.attendance.groupBy({
      by: ["status"],
      where: {
        date: {
          gte: weekStart,
          lte: weekEnd,
        },
      },
      _count: {
        id: true,
      },
    })

    // Get total employees
    const totalEmployees = await prisma.employee.count({
      where: {
        status: "ACTIVE",
      },
    })

    // Get payroll statistics
    const payrollStats = await prisma.payroll.aggregate({
      where: {
        periodStart: {
          gte: weekStart,
        },
      },
      _sum: {
        grossPay: true,
        netPay: true,
      },
      _count: {
        id: true,
      },
    })

    // Here you would typically:
    // 1. Generate PDF/Excel reports
    // 2. Send email to admins/HR
    // 3. Store reports in cloud storage

    console.log("Weekly report generated:", {
      attendanceStats,
      totalEmployees,
      payrollStats,
    })

    return NextResponse.json({
      success: true,
      message: "Weekly reports generated",
      period: {
        start: weekStart.toISOString(),
        end: weekEnd.toISOString(),
      },
      statistics: {
        attendance: attendanceStats,
        totalEmployees,
        payroll: {
          totalGrossPay: payrollStats._sum.grossPay,
          totalNetPay: payrollStats._sum.netPay,
          recordCount: payrollStats._count.id,
        },
      },
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error("Error in weekly reports:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

export const POST = GET
