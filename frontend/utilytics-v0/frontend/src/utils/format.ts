export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ')
}

export const formatNumber = (value: number) => new Intl.NumberFormat('en-US').format(value)

export const formatPercent = (value: number, digits = 0) => `${(value * 100).toFixed(digits)}%`

export function formatDate(iso: string): string {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export function formatClock(seconds: number): string {
  const remaining = Math.max(0, 100 - seconds)
  const m = Math.floor(remaining / 60)
  const s = remaining % 60
  return `${m}:${s.toString().padStart(2, '0')}`
}
