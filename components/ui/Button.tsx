// Large CTA button for mobile-first, one-hand usage
"use client"

import { ButtonHTMLAttributes, ReactNode } from "react"
import { cn } from "@/lib/utils"

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode
  variant?: "primary" | "secondary" | "danger" | "outline"
  size?: "lg" | "md" | "sm"
  fullWidth?: boolean
  loading?: boolean
}

export function Button({
  children,
  variant = "primary",
  size = "lg",
  fullWidth = true,
  loading = false,
  className,
  disabled,
  ...props
}: ButtonProps) {
  const baseStyles = "font-semibold rounded-xl transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
  
  const variants = {
    primary: "bg-primary-600 text-white hover:bg-primary-700 active:bg-primary-800",
    secondary: "bg-gray-200 text-gray-900 hover:bg-gray-300 active:bg-gray-400",
    danger: "bg-red-600 text-white hover:bg-red-700 active:bg-red-800",
    outline: "border-2 border-primary-600 text-primary-600 hover:bg-primary-50 active:bg-primary-100",
  }

  const sizes = {
    lg: "py-4 px-6 text-lg min-h-[56px]", // Large for one-hand usage
    md: "py-3 px-5 text-base min-h-[48px]",
    sm: "py-2 px-4 text-sm min-h-[40px]",
  }

  return (
    <button
      className={cn(
        baseStyles,
        variants[variant],
        sizes[size],
        fullWidth && "w-full",
        className
      )}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <span className="flex items-center justify-center gap-2">
          <span className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin" />
          <span>Yükleniyor...</span>
        </span>
      ) : (
        children
      )}
    </button>
  )
}
