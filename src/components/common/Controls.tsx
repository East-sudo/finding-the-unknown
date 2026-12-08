import type { ReactNode } from 'react'

export function Button({
  children,
  onClick,
  type = 'button',
  variant = 'primary',
  disabled = false,
}: {
  children: ReactNode
  onClick?: () => void
  type?: 'button' | 'submit'
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
  disabled?: boolean
}) {
  const styles = {
    primary: 'bg-accent text-accent-ink hover:opacity-90',
    secondary: 'border border-line bg-elevated text-ink hover:bg-muted',
    ghost: 'text-ink hover:bg-muted',
    danger: 'border border-danger text-danger hover:bg-danger-bg',
  }[variant]
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex min-h-11 items-center justify-center rounded-lg px-4 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50 ${styles}`}
    >
      {children}
    </button>
  )
}

export function NumberField({
  label,
  value,
  onChange,
  min,
  max,
  step = 1,
  hint,
}: {
  label: string
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  step?: number
  hint?: string
}) {
  const id = label.toLowerCase().replace(/[^a-z0-9]+/g, '-')
  return (
    <label className="flex min-w-36 flex-1 flex-col gap-1 text-sm" htmlFor={id}>
      <span className="font-semibold">{label}</span>
      <input
        id={id}
        className="min-h-11 rounded-lg border border-line bg-elevated px-3 text-ink"
        type="number"
        inputMode="decimal"
        value={Number.isFinite(value) ? value : 0}
        min={min}
        max={max}
        step={step}
        onChange={(event) => {
          const next = Number(event.target.value)
          if (Number.isFinite(next)) onChange(next)
        }}
      />
      {hint ? <span className="text-xs text-soft">{hint}</span> : null}
    </label>
  )
}

export function SliderField({
  label,
  value,
  onChange,
  min,
  max,
  step = 0.1,
}: {
  label: string
  value: number
  onChange: (value: number) => void
  min: number
  max: number
  step?: number
}) {
  const id = `${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-slider`
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-end gap-3">
        <label className="min-w-40 flex-1 text-sm font-semibold" htmlFor={id}>
          {label}
          <input
            id={id}
            className="mt-2 w-full accent-[var(--accent)]"
            type="range"
            min={min}
            max={max}
            step={step}
            value={clamp(value, min, max)}
            onChange={(event) => onChange(roundTo(Number(event.target.value), step))}
          />
        </label>
        <NumberField label={`${label} value`} value={roundTo(value, step)} min={min} max={max} step={step} onChange={onChange} />
      </div>
    </div>
  )
}

export function StatusPill({ ok, children }: { ok: boolean; children: ReactNode }) {
  return (
    <span
      className={`inline-flex min-h-8 items-center gap-2 rounded-full px-3 text-sm font-semibold ${ok ? 'bg-success-bg text-success' : 'bg-danger-bg text-danger'}`}
    >
      <span aria-hidden="true">{ok ? '✓' : '✕'}</span>
      {children}
    </span>
  )
}

export function FieldNote({ children }: { children: ReactNode }) {
  return <p className="text-sm text-soft">{children}</p>
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

function roundTo(value: number, step: number): number {
  const places = step < 1 ? 2 : 0
  const factor = 10 ** places
  return Math.round(value * factor) / factor
}
