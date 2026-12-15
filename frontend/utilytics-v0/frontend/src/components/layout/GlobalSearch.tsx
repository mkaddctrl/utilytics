import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { useNavigate } from 'react-router'
import { Search } from 'lucide-react'
import { useData } from '@/context/DataContext'
import { cn } from '@/utils/format'

interface SearchResult {
  id: string
  group: 'Match' | 'Team' | 'Player' | 'Agent' | 'Map'
  label: string
  meta: string
  href: string
}

export function GlobalSearch() {
  const index = useData()
  const navigate = useNavigate()
  const listId = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)

  const all = useMemo<SearchResult[]>(() => {
    const { dataset, teamById, mapById } = index
    return [
      ...dataset.matches.map((m) => ({
        id: m.id,
        group: 'Match' as const,
        label: `${teamById.get(m.teamAId)?.tag} vs ${teamById.get(m.teamBId)?.tag}`,
        meta: `${mapById.get(m.mapId)?.name} · ${m.scoreA}–${m.scoreB} · ${m.id}`,
        href: `/matches?id=${m.id}`,
      })),
      ...dataset.teams.map((t) => ({
        id: t.id,
        group: 'Team' as const,
        label: t.name,
        meta: `${t.tag} · ${t.region}`,
        href: `/scouting?team=${t.id}`,
      })),
      ...dataset.players.map((p) => ({
        id: p.id,
        group: 'Player' as const,
        label: p.handle,
        meta: `${teamById.get(p.teamId)?.tag} · ${p.role}`,
        href: `/map?team=${p.teamId}&player=${p.id}`,
      })),
      ...dataset.agents.map((a) => ({
        id: a.id,
        group: 'Agent' as const,
        label: a.name,
        meta: a.role,
        href: `/map?agent=${a.id}`,
      })),
      ...dataset.maps.map((m) => ({
        id: m.id,
        group: 'Map' as const,
        label: m.name,
        meta: `${m.sites.length} sites`,
        href: `/map?map=${m.id}`,
      })),
    ]
  }, [index])

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return []
    return all.filter((r) => `${r.label} ${r.meta}`.toLowerCase().includes(q)).slice(0, 8)
  }, [all, query])

  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        inputRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const go = (result: SearchResult) => {
    navigate(result.href)
    setQuery('')
    setOpen(false)
    inputRef.current?.blur()
  }

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((i) => Math.min(results.length - 1, i + 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((i) => Math.max(0, i - 1))
    } else if (e.key === 'Enter') {
      if (e.nativeEvent.isComposing || e.keyCode === 229) return
      if (results[active]) go(results[active])
    } else if (e.key === 'Escape') {
      setOpen(false)
      inputRef.current?.blur()
    }
  }

  const showList = open && query.trim().length > 0

  return (
    <div className="relative w-full max-w-md">
      <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-subtle" />
      <input
        ref={inputRef}
        type="search"
        role="combobox"
        aria-expanded={showList}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-label="Search matches, teams, players, agents and maps"
        placeholder="Search matches, teams, players…"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value)
          setActive(0)
          setOpen(true)
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 120)}
        onKeyDown={onKeyDown}
        className="h-9 w-full rounded-sm border border-border bg-background pr-14 pl-9 text-sm text-foreground placeholder:text-subtle hover:border-border-strong focus:border-accent focus:outline-none"
      />
      <kbd className="pointer-events-none absolute top-1/2 right-2.5 hidden -translate-y-1/2 rounded-sm border border-border px-1.5 font-sans text-[10px] text-subtle sm:block">
        Ctrl K
      </kbd>
      {showList && (
        <ul
          id={listId}
          role="listbox"
          className="absolute top-full right-0 left-0 z-50 mt-1 max-h-80 overflow-auto border border-border-strong bg-panel-raised py-1 shadow-2xl shadow-black/50"
        >
          {results.length === 0 ? (
            <li className="px-3 py-3 text-sm text-muted">No results for &ldquo;{query}&rdquo;</li>
          ) : (
            results.map((r, i) => (
              <li
                key={`${r.group}-${r.id}`}
                role="option"
                aria-selected={i === active}
                onMouseDown={(e) => {
                  e.preventDefault()
                  go(r)
                }}
                onMouseEnter={() => setActive(i)}
                className={cn(
                  'flex cursor-pointer items-center justify-between gap-3 px-3 py-2 text-sm',
                  i === active && 'bg-border',
                )}
              >
                <span className="flex min-w-0 items-baseline gap-2">
                  <span className="truncate text-foreground">{r.label}</span>
                  <span className="truncate text-xs text-muted">{r.meta}</span>
                </span>
                <span className="label-caps shrink-0 text-subtle">{r.group}</span>
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  )
}
