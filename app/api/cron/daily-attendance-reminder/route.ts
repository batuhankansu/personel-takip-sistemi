import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

// Vercel Cron Job: Daily attendance reminder
// Runs at 8:00 AM UTC daily
// Protected by Vercel Cron secret

export async function GET(request: NextRequest) {
  try {
    // Verify cron secret (Vercel automatically adds this header)
    const authHeader = request.headers.get("authorization")
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const today = new Date()
    today.setHours(0, 0, 0, 0)

    // Find employees who haven't checked in today
    const employees = await prisma.employee.findMany({
      where: {
        status: "ACTIVE",
      },
      include: {
        attendances: {
          where: {
            date: today,
          },
        },
      },
    })

    const employeesWithoutCheckIn = employees.filter(
      (emp) => emp.attendances.length === 0
    )

    // Here you would typically send notifications (email, SMS, push)
    // For now, we'll just log the results
    console.log(
      `Daily attendance reminder: ${employeesWithoutCheckIn.length} employees haven't checked in today`
    )

    return NextResponse.json({
      success: true,
      message: "Attendance reminder processed",
      employeesWithoutCheckIn: employeesWithoutCheckIn.length,
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error("Error in daily attendance reminder:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

// Allow POST for manual triggers
export const POST = GET
