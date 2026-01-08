// Attendance utility functions
// All timestamps in UTC

/**
 * Get today's date in UTC (date only, no time)
 */
export function getTodayUTC(): Date {
  const now = new Date()
  const utcDate = new Date(Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate()
  ))
  return utcDate
}

/**
 * Get current UTC timestamp
 */
export function getCurrentUTC(): Date {
  return new Date()
}

/**
 * Check if date is today (UTC)
 */
export function isTodayUTC(date: Date): boolean {
  const today = getTodayUTC()
  const checkDate = new Date(Date.UTC(
    date.getUTCFullYear(),
    date.getUTCMonth(),
    date.getUTCDate()
  ))
  return checkDate.getTime() === today.getTime()
}

/**
 * Calculate hours between two UTC timestamps
 */
export function calculateHoursUTC(
  checkIn: Date,
  checkOut: Date,
  breakDurationMinutes: number = 0
): number {
  const diffMs = checkOut.getTime() - checkIn.getTime()
  const diffHours = diffMs / (1000 * 60 * 60)
  return Math.max(0, diffHours - breakDurationMinutes / 60)
}

/**
 * Format UTC date for display
 */
export function formatUTCDate(date: Date): string {
  return date.toISOString().split("T")[0] // YYYY-MM-DD
}

/**
 * Format UTC datetime for display
 */
export function formatUTCDatetime(date: Date): string {
  return date.toISOString()
}
