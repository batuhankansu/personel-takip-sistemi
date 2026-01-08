// Manager dashboard - employee list with mobile-first design
"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { MobileLayout, UsersIcon, ClockIcon, ChartIcon } from "@/components/layout/BottomNav"
import { SkeletonList } from "@/components/ui/Skeleton"

interface Employee {
  id: string
  employeeId: string
  firstName: string
  lastName: string
  department: string
  position: string
  status: string
}

export default function ManagerPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [employees, setEmployees] = useState<Employee[]>([])
  const [searchQuery, setSearchQuery] = useState("")

  useEffect(() => {
    loadEmployees()
  }, [])

  const loadEmployees = async () => {
    try {
      const token = localStorage.getItem("token")
      if (!token) {
        router.push("/login")
        return
      }

      const response = await fetch("/api/employees", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.status === 401) {
        router.push("/login")
        return
      }

      const data = await response.json()
      setEmployees(data.employees || [])
    } catch (error) {
      console.error("Error loading employees:", error)
    } finally {
      setLoading(false)
    }
  }

  const filteredEmployees = employees.filter((emp) =>
    `${emp.firstName} ${emp.lastName} ${emp.employeeId} ${emp.department}`
      .toLowerCase()
      .includes(searchQuery.toLowerCase())
  )

  const managerNavItems = [
    { href: "/manager", label: "Personeller", icon: <UsersIcon className="w-full h-full" /> },
    { href: "/manager/attendance", label: "Yoklama", icon: <ClockIcon className="w-full h-full" /> },
    { href: "/manager/reports", label: "Raporlar", icon: <ChartIcon className="w-full h-full" /> },
  ]

  return (
    <MobileLayout bottomNavItems={managerNavItems}>
      <div className="px-4 pt-4 space-y-4">
        {/* Header */}
        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Personeller</h1>
          <p className="text-gray-600">{employees.length} personel</p>
        </div>

        {/* Search */}
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <div className="relative">
            <svg
              className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder="Personel ara..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            />
          </div>
        </div>

        {/* Employee List */}
        {loading ? (
          <SkeletonList count={5} />
        ) : filteredEmployees.length === 0 ? (
          <div className="bg-white rounded-xl p-8 text-center">
            <p className="text-gray-500">Personel bulunamadı</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredEmployees.map((employee) => (
              <Link
                key={employee.id}
                href={`/manager/employee/${employee.id}`}
                className="block bg-white rounded-xl p-4 shadow-sm active:bg-gray-50 transition-colors"
              >
                <div className="flex items-center gap-4">
                  {/* Avatar */}
                  <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-primary-700 font-semibold text-lg">
                      {employee.firstName[0]}{employee.lastName[0]}
                    </span>
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="text-base font-semibold text-gray-900 truncate">
                        {employee.firstName} {employee.lastName}
                      </h3>
                      <span
                        className={`px-2 py-1 rounded-lg text-xs font-medium ${
                          employee.status === "ACTIVE"
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {employee.status}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 truncate">
                      {employee.position} • {employee.department}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">{employee.employeeId}</p>
                  </div>

                  {/* Arrow */}
                  <svg
                    className="w-5 h-5 text-gray-400 flex-shrink-0"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </MobileLayout>
  )
}
