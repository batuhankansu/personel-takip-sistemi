// Manager employee detail page - mobile-first
"use client"

import { useEffect, useState } from "react"
import { useRouter, useParams } from "next/navigation"
import Link from "next/link"
import { MobileLayout } from "@/components/layout/MobileLayout"
import { SkeletonCard, SkeletonHeader } from "@/components/ui/Skeleton"
import { Button } from "@/components/ui/Button"

interface Employee {
  id: string
  employeeId: string
  firstName: string
  lastName: string
  email: string
  phone: string | null
  department: string
  position: string
  status: string
  hireDate: string
  salary: number
}

interface AttendanceSummary {
  summary: {
    statistics: {
      totalDays: number
      presentDays: number
      absentDays: number
      lateDays: number
      totalHours: number
      averageHoursPerDay: number
    }
  }
}

export default function EmployeeDetailPage() {
  const router = useRouter()
  const params = useParams()
  const employeeId = params.id as string

  const [loading, setLoading] = useState(true)
  const [employee, setEmployee] = useState<Employee | null>(null)
  const [summary, setSummary] = useState<AttendanceSummary | null>(null)
  const [activeTab, setActiveTab] = useState<"info" | "attendance">("info")

  useEffect(() => {
    if (employeeId) {
      loadEmployee()
      loadSummary()
    }
  }, [employeeId])

  const loadEmployee = async () => {
    try {
      const token = localStorage.getItem("token")
      if (!token) {
        router.push("/login")
        return
      }

      const response = await fetch(`/api/employees/${employeeId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.status === 401) {
        router.push("/login")
        return
      }

      const data = await response.json()
      setEmployee(data)
    } catch (error) {
      console.error("Error loading employee:", error)
    } finally {
      setLoading(false)
    }
  }

  const loadSummary = async () => {
    try {
      const token = localStorage.getItem("token")
      const now = new Date()
      const startDate = new Date(now.getFullYear(), now.getMonth(), 1)
      const endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0)

      const response = await fetch(
        `/api/attendance/summary?employeeId=${employeeId}&startDate=${startDate.toISOString()}&endDate=${endDate.toISOString()}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      if (response.ok) {
        const data = await response.json()
        setSummary(data)
      }
    } catch (error) {
      console.error("Error loading summary:", error)
    }
  }

  if (loading) {
    return (
      <MobileLayout showBottomNav={false}>
        <div className="px-4 pt-4 space-y-4">
          <SkeletonHeader />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      </MobileLayout>
    )
  }

  if (!employee) {
    return (
      <MobileLayout showBottomNav={false}>
        <div className="px-4 pt-4">
          <div className="bg-white rounded-xl p-8 text-center">
            <p className="text-gray-500">Personel bulunamadı</p>
            <Link href="/manager">
              <Button variant="outline" className="mt-4">
                Geri Dön
              </Button>
            </Link>
          </div>
        </div>
      </MobileLayout>
    )
  }

  return (
    <MobileLayout showBottomNav={false}>
      <div className="px-4 pt-4 space-y-4">
        {/* Back Button */}
        <Link href="/manager">
          <button className="flex items-center gap-2 text-gray-600 mb-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            <span className="font-medium">Geri</span>
          </button>
        </Link>

        {/* Employee Header */}
        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
              <span className="text-primary-700 font-bold text-2xl">
                {employee.firstName[0]}{employee.lastName[0]}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <h1 className="text-2xl font-bold text-gray-900">
                {employee.firstName} {employee.lastName}
              </h1>
              <p className="text-gray-600">{employee.position}</p>
              <p className="text-sm text-gray-500">{employee.employeeId}</p>
            </div>
            <span
              className={`px-3 py-1 rounded-lg text-sm font-medium ${
                employee.status === "ACTIVE"
                  ? "bg-green-100 text-green-700"
                  : "bg-gray-100 text-gray-700"
              }`}
            >
              {employee.status}
            </span>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-xl p-1 shadow-sm flex gap-1">
          <button
            onClick={() => setActiveTab("info")}
            className={`flex-1 py-3 px-4 rounded-lg font-medium transition-colors ${
              activeTab === "info"
                ? "bg-primary-600 text-white"
                : "text-gray-600 hover:bg-gray-50"
            }`}
          >
            Bilgiler
          </button>
          <button
            onClick={() => setActiveTab("attendance")}
            className={`flex-1 py-3 px-4 rounded-lg font-medium transition-colors ${
              activeTab === "attendance"
                ? "bg-primary-600 text-white"
                : "text-gray-600 hover:bg-gray-50"
            }`}
          >
            Yoklama
          </button>
        </div>

        {/* Tab Content */}
        {activeTab === "info" ? (
          <div className="space-y-3">
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <h3 className="font-semibold text-gray-900 mb-3">İletişim Bilgileri</h3>
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  <span className="text-gray-700">{employee.email}</span>
                </div>
                {employee.phone && (
                  <div className="flex items-center gap-3">
                    <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                    </svg>
                    <span className="text-gray-700">{employee.phone}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white rounded-xl p-4 shadow-sm">
              <h3 className="font-semibold text-gray-900 mb-3">İş Bilgileri</h3>
              <div className="space-y-2">
                <div>
                  <p className="text-sm text-gray-600">Departman</p>
                  <p className="font-medium text-gray-900">{employee.department}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Pozisyon</p>
                  <p className="font-medium text-gray-900">{employee.position}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">İşe Başlama</p>
                  <p className="font-medium text-gray-900">
                    {new Date(employee.hireDate).toLocaleDateString("tr-TR")}
                  </p>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {summary ? (
              <>
                <div className="bg-white rounded-xl p-4 shadow-sm">
                  <h3 className="font-semibold text-gray-900 mb-4">Bu Ay İstatistikleri</h3>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-gray-50 rounded-lg p-3">
                      <p className="text-sm text-gray-600">Toplam Gün</p>
                      <p className="text-2xl font-bold text-gray-900">{summary.summary.statistics.totalDays}</p>
                    </div>
                    <div className="bg-green-50 rounded-lg p-3">
                      <p className="text-sm text-green-700">Gelen Gün</p>
                      <p className="text-2xl font-bold text-green-900">{summary.summary.statistics.presentDays}</p>
                    </div>
                    <div className="bg-red-50 rounded-lg p-3">
                      <p className="text-sm text-red-700">Gelmeyen</p>
                      <p className="text-2xl font-bold text-red-900">{summary.summary.statistics.absentDays}</p>
                    </div>
                    <div className="bg-yellow-50 rounded-lg p-3">
                      <p className="text-sm text-yellow-700">Geç Gelen</p>
                      <p className="text-2xl font-bold text-yellow-900">{summary.summary.statistics.lateDays}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-xl p-4 shadow-sm">
                  <h3 className="font-semibold text-gray-900 mb-4">Saat Bilgileri</h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <span className="text-gray-700">Toplam Saat</span>
                      <span className="text-xl font-bold text-gray-900">
                        {summary.summary.statistics.totalHours.toFixed(1)}s
                      </span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <span className="text-gray-700">Ortalama Günlük</span>
                      <span className="text-xl font-bold text-gray-900">
                        {summary.summary.statistics.averageHoursPerDay.toFixed(1)}s
                      </span>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <SkeletonCard />
            )}
          </div>
        )}
      </div>
    </MobileLayout>
  )
}
