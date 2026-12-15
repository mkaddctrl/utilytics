import { cn } from '@/utils/format'

interface RoundSelectorProps {
  maxRound: number
  selected: number[]
  onChange: (rounds: number[]) => void
  activity?: Map<number, number>
}

export function RoundSelector({ maxRound, selected, onChange, activity }: RoundSelectorProps) {
  const set = new Set(selected)
  const half = Math.min(12, maxRound)
  const toggle = (round: number) => {
    const next = new Set(set)
    if (next.has(round)) next.delete(round)
    else next.add(round)
    onChange([...next].sort((a, b) => a - b))
  }
  const range = (from: number, to: number) => Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => from + i)
  const presets: Array<{ label: string; rounds: number[] }> = [
    { label: 'All', rounds: [] },
    { label: 'Pistols', rounds: [1, 13].filter((r) => r <= maxRound) },
    { label: '1st half', rounds: range(1, half) },
    { label: '2nd half', rounds: range(13, maxRound) },
  ]
  const maxActivity = activity ? Math.max(1, ...activity.values()) : 1
  const isPreset = (rounds: number[]) =>
    rounds.length === selected.length && rounds.every((r, i) => r === selected[i])

  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="label-caps mb-1.5 text-muted">
        Rounds <span className="text-subtle normal-case">{selected.length ? `· ${selected.length} selected` : '· all'}</span>
      </legend>
      <div className="flex flex-wrap gap-1">
        {presets.map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => onChange(p.rounds)}
            disabled={p.label !== 'All' && p.rounds.length === 0}
            className={cn(
              'h-6 rounded-sm border px-2 text-[11px] transition-colors disabled:opacity-40',
              isPreset(p.rounds) ? 'border-accent/60 bg-accent-soft text-foreground' : 'border-border text-muted hover:border-border-strong hover:text-foreground',
            )}
          >
            {p.label}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-6 gap-1">
        {range(1, maxRound).map((round) => {
          const active = set.has(round)
          const level = activity ? (activity.get(round) ?? 0) / maxActivity : 0
          return (
            <button
              key={round}
              type="button"
              aria-pressed={active}
              aria-label={`Round ${round}${activity ? `, ${activity.get(round) ?? 0} events` : ''}`}
              onClick={() => toggle(round)}
              className={cn(
                'relative flex h-8 flex-col items-center justify-center overflow-hidden rounded-sm border text-xs tabular-nums transition-colors',
                active
                  ? 'border-accent bg-accent text-background font-semibold'
                  : 'border-border bg-panel-raised text-muted hover:border-border-strong hover:text-foreground',
                round === 13 && 'ml-0',
              )}
            >
              {round}
              {activity && !active && (
                <span aria-hidden className="absolute bottom-0 left-0 h-0.5 bg-accent/60" style={{ width: `${level * 100}%` }} />
              )}
            </button>
          )
        })}
      </div>
    </fieldset>
  )
}
