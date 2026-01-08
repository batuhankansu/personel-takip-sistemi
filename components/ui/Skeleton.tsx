// Skeleton loaders for mobile-first UI
"use client"

import { cn } from "@/lib/utils"

interface SkeletonProps {
  className?: string
  variant?: "text" | "circular" | "rectangular"
}

export function Skeleton({ className, variant = "rectangular" }: SkeletonProps) {
  const baseStyles = "animate-pulse bg-gray-200"
  
  const variants = {
    text: "h-4 rounded",
    circular: "rounded-full",
    rectangular: "rounded-lg",
  }

  return (
    <div
      className={cn(baseStyles, variants[variant], className)}
      aria-label="Loading..."
    />
  )
}

// Pre-built skeleton components
export function SkeletonCard() {
  return (
    <div className="bg-white rounded-xl p-4 space-y-3">
      <Skeleton className="h-6 w-3/4" variant="text" />
      <Skeleton className="h-4 w-full" variant="text" />
      <Skeleton className="h-4 w-2/3" variant="text" />
    </div>
  )
}

export function SkeletonList({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  )
}

export function SkeletonButton() {
  return <Skeleton className="h-14 w-full rounded-xl" />
}

export function SkeletonHeader() {
  return (
    <div className="space-y-2">
      <Skeleton className="h-8 w-2/3" variant="text" />
      <Skeleton className="h-4 w-1/2" variant="text" />
    </div>
  )
}
