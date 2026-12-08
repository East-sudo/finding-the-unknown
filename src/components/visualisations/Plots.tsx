import type { ReactNode } from 'react'

export interface PlotPoint {
  x: number
  y: number
}

export interface PlotSeries {
  id: string
  label: string
  color: string
  points: PlotPoint[]
}

export interface PlotMarker {
  x: number
  y: number
  label: string
  color: string
}

export function FunctionPlot({
  xMin,
  xMax,
  yMin,
  yMax,
  series,
  markers = [],
  onPick,
  label,
  summary,
  height = 320,
}: {
  xMin: number
  xMax: number
  yMin: number
  yMax: number
  series: PlotSeries[]
  markers?: PlotMarker[]
  onPick?: (x: number, y: number) => void
  label: string
  summary: string
  height?: number
}) {
  const width = 640
  const pad = 42
  const sx = (x: number) => pad + ((x - xMin) / (xMax - xMin || 1)) * (width - pad * 2)
  const sy = (y: number) => height - pad - ((y - yMin) / (yMax - yMin || 1)) * (height - pad * 2)
  const ticks = [0, 0.25, 0.5, 0.75, 1]
  return (
    <figure className="space-y-2">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={label}
        className="w-full rounded-xl border border-line bg-elevated"
        onClick={(event) => {
          if (!onPick) return
          const rect = event.currentTarget.getBoundingClientRect()
          const px = ((event.clientX - rect.left) / rect.width) * width
          const py = ((event.clientY - rect.top) / rect.height) * height
          const x = xMin + ((px - pad) / (width - pad * 2)) * (xMax - xMin)
          const y = yMin + ((height - pad - py) / (height - pad * 2)) * (yMax - yMin)
          if (Number.isFinite(x) && Number.isFinite(y)) onPick(x, y)
        }}
      >
        {ticks.map((tick) => {
          const x = xMin + tick * (xMax - xMin)
          const y = yMin + tick * (yMax - yMin)
          return (
            <g key={tick} stroke="var(--line)" strokeWidth="1">
              <line x1={sx(x)} y1={pad} x2={sx(x)} y2={height - pad} />
              <line x1={pad} y1={sy(y)} x2={width - pad} y2={sy(y)} />
            </g>
          )
        })}
        {yMin < 0 && yMax > 0 ? <line x1={pad} y1={sy(0)} x2={width - pad} y2={sy(0)} stroke="var(--ink)" strokeWidth="1.4" /> : null}
        {xMin < 0 && xMax > 0 ? <line x1={sx(0)} y1={pad} x2={sx(0)} y2={height - pad} stroke="var(--ink)" strokeWidth="1.4" /> : null}
        {series.map((item) => (
          <polyline
            key={item.id}
            fill="none"
            stroke={item.color}
            strokeWidth="2.5"
            points={item.points
              .filter((point) => Number.isFinite(point.y))
              .map((point) => `${sx(point.x)},${sy(point.y)}`)
              .join(' ')}
          >
            <title>{item.label}</title>
          </polyline>
        ))}
        {markers.map((marker) => (
          <g key={marker.label}>
            <circle cx={sx(marker.x)} cy={sy(marker.y)} r="6" fill={marker.color} stroke="var(--bg-elevated)" strokeWidth="2" />
            <text x={sx(marker.x) + 8} y={sy(marker.y) - 8} fontSize="13" fill="var(--ink)">
              {marker.label}
            </text>
          </g>
        ))}
        <text x={width / 2} y={height - 12} textAnchor="middle" fontSize="13" fill="var(--ink-soft)">
          horizontal axis
        </text>
        <text x="16" y="20" fontSize="13" fill="var(--ink-soft)">
          vertical axis
        </text>
      </svg>
      <figcaption className="text-sm text-soft">{summary}</figcaption>
    </figure>
  )
}

export function NumberLine({
  points,
  label,
}: {
  points: { value: number; label: string; color: string }[]
  label: string
}) {
  const values = points.map((point) => point.value)
  const min = Math.min(-1, ...values) - 1
  const max = Math.max(1, ...values) + 1
  const x = (value: number) => ((value - min) / (max - min)) * 100
  return (
    <figure className="space-y-2">
      <div className="relative h-20" role="img" aria-label={label}>
        <div className="absolute top-10 right-2 left-2 h-0.5 bg-ink" />
        <div className="absolute top-8 left-2 text-xs text-soft">{min.toFixed(1)}</div>
        <div className="absolute top-8 right-2 text-xs text-soft">{max.toFixed(1)}</div>
        {points.map((point) => (
          <div key={point.label} className="absolute top-6" style={{ left: `calc(${x(point.value)}% - 0.6rem)` }}>
            <div className="h-8 w-3 rounded-full" style={{ background: point.color }} />
            <div className="mt-1 text-xs font-semibold" style={{ color: point.color }}>
              {point.label}
            </div>
          </div>
        ))}
      </div>
      <figcaption className="text-sm text-soft">
        {points.map((point) => `${point.label} is at ${point.value.toFixed(3)}`).join('. ')}.
      </figcaption>
    </figure>
  )
}

export function Panel({ title, children, actions }: { title: string; children: ReactNode; actions?: ReactNode }) {
  return (
    <section className="space-y-4 rounded-2xl border border-line bg-elevated p-4 shadow-[var(--shadow)] sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-lg font-semibold">{title}</h3>
        {actions}
      </div>
      {children}
    </section>
  )
}

export function sampleCurve(fn: (x: number) => number, xMin: number, xMax: number, count = 160): PlotPoint[] {
  const points: PlotPoint[] = []
  for (let index = 0; index <= count; index += 1) {
    const x = xMin + ((xMax - xMin) * index) / count
    const y = fn(x)
    points.push({ x, y: Number.isFinite(y) ? y : Number.NaN })
  }
  return points
}
