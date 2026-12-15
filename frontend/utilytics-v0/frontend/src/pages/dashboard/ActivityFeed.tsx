import { FileText, ScanSearch, UploadCloud } from 'lucide-react'
import { Panel } from '@/components/ui/Panel'
import { useData } from '@/context/DataContext'
import type { AnalysisActivity } from '@/types'

const ICONS: Record<AnalysisActivity['kind'], typeof FileText> = {
  ingest: UploadCloud,
  pattern: ScanSearch,
  report: FileText,
}

export function ActivityFeed() {
  const { dataset } = useData()
  return (
    <Panel title="Analysis activity" subtitle="Demo log">
      <ol className="flex flex-col">
        {dataset.activity.map((item, i) => {
          const Icon = ICONS[item.kind]
          return (
            <li key={item.id} className="relative flex gap-3 pb-4 last:pb-0">
              {i < dataset.activity.length - 1 && <span aria-hidden className="absolute top-7 bottom-0 left-3.5 w-px bg-border" />}
              <span className="flex size-7 shrink-0 items-center justify-center rounded-sm border border-border bg-panel-raised">
                <Icon aria-hidden className={item.kind === 'pattern' ? 'size-3.5 text-accent' : 'size-3.5 text-muted'} />
              </span>
              <div className="flex min-w-0 flex-col gap-0.5 pt-0.5">
                <p className="text-sm leading-snug text-pretty text-foreground">{item.message}</p>
                <span className="text-xs text-subtle">{item.time}</span>
              </div>
            </li>
          )
        })}
      </ol>
    </Panel>
  )
}
