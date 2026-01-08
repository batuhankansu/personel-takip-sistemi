// Mobile-first layout wrapper with bottom navigation
"use client"

import { ReactNode } from "react"
import { BottomNav, HomeIcon, ClockIcon, UsersIcon, ChartIcon, UserIcon } from "./BottomNav"

interface MobileLayoutProps {
  children: ReactNode
  bottomNavItems?: Array<{
    href: string
    label: string
    icon: React.ReactNode
  }>
  showBottomNav?: boolean
}

export function MobileLayout({ 
  children, 
  bottomNavItems,
  showBottomNav = true 
}: MobileLayoutProps) {
  const defaultNavItems = bottomNavItems || [
    { href: "/employee", label: "Ana Sayfa", icon: <HomeIcon className="w-full h-full" /> },
    { href: "/employee/attendance", label: "Yoklama", icon: <ClockIcon className="w-full h-full" /> },
    { href: "/employee/summary", label: "Özet", icon: <ChartIcon className="w-full h-full" /> },
    { href: "/employee/profile", label: "Profil", icon: <UserIcon className="w-full h-full" /> },
  ]

  return (
    <div className="min-h-screen bg-gray-50 pb-20 safe-area-inset-bottom">
      <main className="pb-4">
        {children}
      </main>
      {showBottomNav && <BottomNav items={defaultNavItems} />}
    </div>
  )
}
