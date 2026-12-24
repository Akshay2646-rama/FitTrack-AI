import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

const axis = { stroke: 'rgb(var(--muted))', fontSize: 11, tickLine: false, axisLine: false }
const grid = <CartesianGrid stroke="rgb(var(--line))" strokeDasharray="3 4" vertical={false} />

function Tip({ active, payload, label, unit }: { active?: boolean; payload?: { value: number; name: string; color?: string }[]; label?: string; unit?: string }) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-lg border border-line bg-card px-3 py-2 text-xs shadow-xl">
      {label && <div className="mb-1 font-semibold">{label}</div>}
      {payload.map((p) => (
        <div key={p.name} className="flex items-center gap-2 text-muted">
          <span className="h-2 w-2 rounded-full" style={{ background: p.color ?? '#B6F34A' }} />
          <span className="num font-semibold text-fg">{p.value.toLocaleString('en-IN')}</span> {unit ?? p.name}
        </div>
      ))}
    </div>
  )
}

export function BarsChart<T extends Record<string, unknown>>({ data, x, y, unit, height = 220, highlightLast }: {
  data: T[]; x: keyof T & string; y: keyof T & string; unit?: string; height?: number; highlightLast?: boolean
}) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
        {grid}
        <XAxis dataKey={x} {...axis} />
        <YAxis {...axis} allowDecimals={false} />
        <Tooltip cursor={{ fill: 'rgb(var(--line) / .35)' }} content={<Tip unit={unit} />} />
        <Bar dataKey={y} radius={[6, 6, 2, 2]} maxBarSize={38}>
          {data.map((_, i) => (
            <Cell key={i} fill={highlightLast && i === data.length - 1 ? '#B6F34A' : 'rgb(182 243 74 / .45)'} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}

export function TrendChart<T extends Record<string, unknown>>({ data, x, y, unit, height = 220, color = '#B6F34A', id }: {
  data: T[]; x: keyof T & string; y: keyof T & string; unit?: string; height?: number; color?: string; id: string
}) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.35} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        {grid}
        <XAxis dataKey={x} {...axis} minTickGap={16} />
        <YAxis {...axis} allowDecimals={false} />
        <Tooltip content={<Tip unit={unit} />} />
        <Area type="monotone" dataKey={y} stroke={color} strokeWidth={2.2} fill={`url(#${id})`} dot={false} activeDot={{ r: 4, fill: color }} />
      </AreaChart>
    </ResponsiveContainer>
  )
}

export function DonutChart({ data, valueKey, height = 220 }: {
  data: { label: string; color: string; [k: string]: unknown }[]; valueKey: string; height?: number
}) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <PieChart>
        <Tooltip content={({ active, payload }) => active && payload?.length ? (
          <div className="rounded-lg border border-line bg-card px-3 py-2 text-xs shadow-xl">
            <span className="font-semibold">{String(payload[0].payload.label)}</span>: <span className="num">{String(payload[0].value)}</span>
          </div>
        ) : null} />
        <Pie data={data} dataKey={valueKey} nameKey="label" innerRadius="62%" outerRadius="90%" paddingAngle={2} stroke="none">
          {data.map((d) => <Cell key={d.label} fill={d.color} />)}
        </Pie>
      </PieChart>
    </ResponsiveContainer>
  )
}
