import { NavLink } from 'react-router'
import { X } from 'lucide-react'
import { cn } from '@/utils/format'
import { Logo } from './Logo'
import { NAV_ITEMS } from './navigation'

interface SidebarProps {
  open: boolean
  onClose: () => void
}

export function Sidebar({ open, onClose }: SidebarProps) {
  return (
    <>
      <div
        aria-hidden
        onClick={onClose}
        className={cn(
          'fixed inset-0 z-30 bg-background/70 transition-opacity lg:hidden',
          open ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
      />
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 flex w-60 flex-col border-r border-border bg-panel transition-transform lg:static lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex h-14 items-center justify-between border-b border-border px-4">
          <Logo />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className="rounded-sm p-1 text-muted hover:text-foreground lg:hidden"
          >
            <X className="size-4" />
          </button>
        </div>

        <nav aria-label="Primary" className="flex flex-1 flex-col gap-0.5 p-2">
          <span className="label-caps px-3 pt-2 pb-2 text-subtle">Workspace</span>
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={onClose}
              className={({ isActive }) =>
                cn(
                  'group relative flex h-9 items-center gap-3 rounded-sm px-3 text-sm transition-colors',
                  isActive ? 'bg-panel-raised text-foreground' : 'text-muted hover:bg-panel-raised/60 hover:text-foreground',
                )
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    aria-hidden
                    className={cn('absolute inset-y-1.5 left-0 w-0.5 bg-accent transition-opacity', isActive ? 'opacity-100' : 'opacity-0')}
                  />
                  <Icon aria-hidden className={cn('size-4', isActive ? 'text-accent' : 'text-subtle group-hover:text-muted')} />
                  {label}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-border p-4 text-xs leading-relaxed text-subtle">
          <p className="label-caps mb-1 text-muted">Prototype build</p>
          All teams, players and statistics in this build are fictional demonstration data.
        </div>
      </aside>
    </>
  )
}
