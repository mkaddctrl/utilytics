export function Logo() {
  return (
    <div className="flex items-center gap-2.5">
      <svg aria-hidden viewBox="0 0 24 24" className="size-6 shrink-0">
        <rect x="1" y="1" width="22" height="22" fill="none" stroke="var(--color-border-strong)" />
        <path d="M6 5v8a6 6 0 0 0 12 0V5" fill="none" stroke="var(--color-accent)" strokeWidth="2.25" />
        <circle cx="12" cy="13" r="1.6" fill="var(--color-foreground)" />
      </svg>
      <span className="font-display text-lg leading-none font-bold tracking-[0.14em] text-foreground">
        UTILYTICS
      </span>
    </div>
  )
}
