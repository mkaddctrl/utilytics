import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

const AXIS = { stroke: '#5d636d', fontSize: 11, tickLine: false, axisLine: false } as const
const GRID = '#23272e'
const ATTACK = '#e5484d'
const DEFENSE = '#8fb3d1'

const tooltipProps = {
  cursor: { fill: '#ffffff08', stroke: '#343941' },
  contentStyle: {
    background: '#171a1f',
    border: '1px solid #343941',
    borderRadius: 2,
    fontSize: 12,
    color: '#e7e8ea',
  },
  labelStyle: { color: '#8b919b', marginBottom: 4 },
  itemStyle: { padding: 0 },
}

const legendProps = {
  iconType: 'square' as const,
  iconSize: 8,
  wrapperStyle: { fontSize: 11, color: '#8b919b', paddingTop: 4 },
}

export interface SideSeriesRow {
  label: string
  attack: number
  defense: number
}

export function SideAreaChart({ data, height = 220 }: { data: SideSeriesRow[]; height?: number }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
        <CartesianGrid stroke={GRID} vertical={false} />
        <XAxis dataKey="label" {...AXIS} interval="preserveStartEnd" />
        <YAxis {...AXIS} width={44} />
        <Tooltip {...tooltipProps} />
        <Legend {...legendProps} />
        <Area type="monotone" dataKey="attack" name="Attacking" stroke={ATTACK} fill={ATTACK} fillOpacity={0.12} strokeWidth={1.5} />
        <Area type="monotone" dataKey="defense" name="Defending" stroke={DEFENSE} fill={DEFENSE} fillOpacity={0.08} strokeWidth={1.5} />
      </AreaChart>
    </ResponsiveContainer>
  )
}

export function SideBarChart({
  data,
  height = 220,
  layout = 'horizontal',
  stacked = false,
}: {
  data: SideSeriesRow[]
  height?: number
  layout?: 'horizontal' | 'vertical'
  stacked?: boolean
}) {
  const vertical = layout === 'vertical'
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart
        data={data}
        layout={vertical ? 'vertical' : 'horizontal'}
        margin={{ top: 8, right: 8, left: vertical ? 8 : -18, bottom: 0 }}
        barGap={2}
      >
        <CartesianGrid stroke={GRID} vertical={vertical} horizontal={!vertical} />
        {vertical ? (
          <>
            <XAxis type="number" {...AXIS} />
            <YAxis type="category" dataKey="label" {...AXIS} width={96} />
          </>
        ) : (
          <>
            <XAxis dataKey="label" {...AXIS} interval={0} />
            <YAxis {...AXIS} width={44} />
          </>
        )}
        <Tooltip {...tooltipProps} />
        <Legend {...legendProps} />
        <Bar dataKey="attack" name="Attacking" fill={ATTACK} stackId={stacked ? 's' : undefined} maxBarSize={18} />
        <Bar dataKey="defense" name="Defending" fill={DEFENSE} stackId={stacked ? 's' : undefined} maxBarSize={18} />
      </BarChart>
    </ResponsiveContainer>
  )
}
