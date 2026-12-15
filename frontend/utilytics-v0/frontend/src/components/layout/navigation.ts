import { Crosshair, LayoutDashboard, ScanSearch, Settings, Swords, type LucideIcon } from 'lucide-react'

export interface NavItem {
  to: string
  label: string
  icon: LucideIcon
}

export const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/map', label: 'Map Analyzer', icon: Crosshair },
  { to: '/matches', label: 'Match Analysis', icon: Swords },
  { to: '/scouting', label: 'Scouting Insights', icon: ScanSearch },
  { to: '/settings', label: 'Settings', icon: Settings },
]

export function titleForPath(pathname: string): string {
  const match = NAV_ITEMS.filter((i) => i.to !== '/').find((i) => pathname.startsWith(i.to))
  return match?.label ?? 'Dashboard'
}
