// Employee dashboard - mobile-first, one-hand usage
"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { MobileLayout } from "@/components/layout/MobileLayout"
import { Button } from "@/components/ui/Button"
import { Skeleton, SkeletonCard } from "@/components/ui/Skeleton"

interface AttendanceStatus {
  isCheckedIn: boolean
  isCheckedOut: boolean
  attendance: {
    id: string
    checkIn: string | null
    checkOut: string | null
    totalHours: number | null
    status: string
  } | null
}

export default function EmployeePage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [attendance, setAttendance] = useState<AttendanceStatus | null>(null)
  const [checking, setChecking] = useState(false)

  useEffect(() => {
    loadAttendance()
  }, [])

  const loadAttendance = async () => {
    try {
      const token = localStorage.getItem("token")
      if (!token) {
        router.push("/login")
        return
      }

      const response = await fetch("/api/attendance/active", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.status === 401) {
        router.push("/login")
        return
      }

      const data = await response.json()
      setAttendance(data)
    } catch (error) {
      console.error("Error loading attendance:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleCheckIn = async () => {
    setChecking(true)
    try {
      const token = localStorage.getItem("token")
      const response = await fetch("/api/attendance/check-in", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({}),
      })

      if (response.ok) {
        await loadAttendance()
      } else {
        const data = await response.json()
        alert(data.error || "Giriş yapılamadı")
      }
    } catch (error) {
      alert("Bir hata oluştu")
    } finally {
      setChecking(false)
    }
  }

  const handleCheckOut = async () => {
    setChecking(true)
    try {
      const token = localStorage.getItem("token")
      const response = await fetch("/api/attendance/check-out", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ breakDuration: 0 }),
      })

      if (response.ok) {
        await loadAttendance()
      } else {
        const data = await response.json()
        alert(data.error || "Çıkış yapılamadı")
      }
    } catch (error) {
      alert("Bir hata oluştu")
    } finally {
      setChecking(false)
    }
  }

  const formatTime = (dateString: string | null) => {
    if (!dateString) return "--:--"
    const date = new Date(dateString)
    return date.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" })
  }

  return (
    <MobileLayout>
      <div className="px-4 pt-4 space-y-6">
        {/* Header */}
        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Hoş Geldiniz</h1>
          <p className="text-gray-600">Bugün: {new Date().toLocaleDateString("tr-TR", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</p>
        </div>

        {/* Attendance Status Card */}
        {loading ? (
          <SkeletonCard />
        ) : (
          <div className="bg-white rounded-2xl p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Yoklama Durumu</h2>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                <div>
                  <p className="text-sm text-gray-600">Giriş</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {formatTime(attendance?.attendance?.checkIn || null)}
                  </p>
                </div>
                <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                  <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>

              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                <div>
                  <p className="text-sm text-gray-600">Çıkış</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {formatTime(attendance?.attendance?.checkOut || null)}
                  </p>
                </div>
                <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
                  <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>

              {attendance?.attendance?.totalHours && (
                <div className="flex items-center justify-between p-4 bg-primary-50 rounded-xl">
                  <div>
                    <p className="text-sm text-primary-700">Toplam Süre</p>
                    <p className="text-2xl font-bold text-primary-900">
                      {attendance.attendance.totalHours.toFixed(1)} saat
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Action Buttons - Large CTA for one-hand usage */}
        <div className="space-y-3">
          {!attendance?.isCheckedIn ? (
            <Button
              onClick={handleCheckIn}
              loading={checking}
              className="shadow-lg"
            >
              <div className="flex items-center justify-center gap-3">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>Giriş Yap</span>
              </div>
            </Button>
          ) : !attendance.isCheckedOut ? (
            <Button
              onClick={handleCheckOut}
              loading={checking}
              variant="danger"
              className="shadow-lg"
            >
              <div className="flex items-center justify-center gap-3">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>Çıkış Yap</span>
              </div>
            </Button>
          ) : (
            <div className="bg-green-50 border-2 border-green-200 rounded-xl p-4 text-center">
              <p className="text-green-800 font-semibold">Bugün tamamlandı!</p>
              <p className="text-sm text-green-600 mt-1">Yarın görüşmek üzere</p>
            </div>
          )}
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white rounded-xl p-4 shadow-sm">
            <p className="text-sm text-gray-600 mb-1">Bu Hafta</p>
            <p className="text-2xl font-bold text-gray-900">32.5s</p>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm">
            <p className="text-sm text-gray-600 mb-1">Bu Ay</p>
            <p className="text-2xl font-bold text-gray-900">142s</p>
          </div>
        </div>
      </div>
    </MobileLayout>
  )
}
