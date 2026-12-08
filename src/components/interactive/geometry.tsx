import { useMemo, useState } from 'react'
import { positiveFactorReport } from '../../engine/arithmetic/integer.ts'
import { Button, NumberField, SliderField, StatusPill } from '../common/Controls.tsx'
import { MathText } from '../mathematics/MathText.tsx'
import { FunctionPlot, NumberLine, Panel, sampleCurve } from '../visualisations/Plots.tsx'

export function ConstantAreaRectangle() {
  return <AreaLink />
}

export function SumDimensionGraph() {
  return <AreaLink />
}

function AreaLink() {
  const [area, setArea] = useState(24)
  const [width, setWidth] = useState(4)
  const safeArea = area > 0 ? area : 1
  const safeWidth = width > 0 ? width : 0.5
  const height = safeArea / safeWidth
  const sum = safeWidth + height
  const difference = Math.abs(safeWidth - height)
  const perimeter = 2 * sum
  const ratio = safeWidth / height
  const domainMin = Math.min(0.4, Math.sqrt(safeArea) / 3)
  const domainMax = Math.max(safeWidth * 1.8, Math.sqrt(safeArea) * 4)
  const points = useMemo(
    () => sampleCurve((value) => value + safeArea / value, domainMin, domainMax),
    [domainMax, domainMin, safeArea],
  )
  const markers = Number.isInteger(safeArea) && safeArea <= 10000
    ? positiveFactorReport(BigInt(safeArea)).pairs.map((pair) => ({
        x: Number(pair.smaller),
        y: Number(pair.sum),
        label: `${pair.smaller}+${pair.larger}`,
        color: 'var(--relation)',
      }))
    : []
  return (
    <Panel
      title="Constant area, changing perimeter"
      actions={
        <Button variant="secondary" onClick={() => { setArea(24); setWidth(4) }}>
          Reset
        </Button>
      }
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <NumberField label="Area, P" value={area} min={0.5} step={0.5} onChange={(value) => setArea(Math.max(0.5, value))} />
        <Button onClick={() => setWidth(Math.sqrt(safeArea))}>Make both dimensions equal</Button>
      </div>
      <SliderField label="Width, a" value={safeWidth} min={0.5} max={Math.max(12, safeArea)} step={0.1} onChange={setWidth} />
      <svg viewBox="0 0 360 220" role="img" aria-label={`Rectangle of width ${safeWidth.toFixed(2)} and height ${height.toFixed(2)}`} className="w-full rounded-xl border border-line bg-canvas">
        <rect
          x="40"
          y={180 - Math.min(140, (height / Math.max(safeWidth, height)) * 140)}
          width={Math.min(280, (safeWidth / Math.max(safeWidth, height)) * 280)}
          height={Math.min(140, (height / Math.max(safeWidth, height)) * 140)}
          fill="var(--unknown-a)"
          opacity="0.8"
        />
      </svg>
      <dl className="grid gap-2 text-sm sm:grid-cols-3">
        <div><dt className="text-soft">Width</dt><dd>{safeWidth.toFixed(3)}</dd></div>
        <div><dt className="text-soft">Height</dt><dd>{height.toFixed(3)}</dd></div>
        <div><dt className="text-soft">Area</dt><dd>{safeArea.toFixed(3)}</dd></div>
        <div><dt className="text-soft">Perimeter</dt><dd>{perimeter.toFixed(3)}</dd></div>
        <div><dt className="text-soft">Sum of dimensions</dt><dd>{sum.toFixed(3)}</dd></div>
        <div><dt className="text-soft">Absolute difference</dt><dd>{difference.toFixed(3)}</dd></div>
        <div><dt className="text-soft">Aspect ratio</dt><dd>{ratio.toFixed(3)}</dd></div>
      </dl>
      <p>For a fixed positive area, the sum of the dimensions falls as the absolute difference falls. The least sum is the square.</p>
      <FunctionPlot
        xMin={domainMin}
        xMax={domainMax}
        yMin={Math.sqrt(safeArea) * 1.5}
        yMax={Math.max(...points.map((point) => point.y).filter(Number.isFinite), sum) * 1.05}
        series={[{ id: 'sum', label: 'S = a + P/a', color: 'var(--unknown-a)', points }]}
        markers={[...markers.filter((marker) => marker.x >= domainMin && marker.x <= domainMax), { x: safeWidth, y: sum, label: 'selected', color: 'var(--unknown-b)' }]}
        onPick={(x) => setWidth(Math.max(0.5, Math.round(x * 10) / 10))}
        label="Graph of the sum of dimensions against one dimension"
        summary={`The selected width is ${safeWidth.toFixed(2)}, the other dimension is ${height.toFixed(2)}, and their sum is ${sum.toFixed(2)}. The minimum is near ${Math.sqrt(safeArea).toFixed(2)}.`}
      />
    </Panel>
  )
}

export function AmGmExplorer() {
  const [a, setA] = useState(3)
  const [b, setB] = useState(8)
  const left = Math.max(0.1, a)
  const right = Math.max(0.1, b)
  const arithmetic = (left + right) / 2
  const geometric = Math.sqrt(left * right)
  return (
    <Panel title="Arithmetic and geometric means" actions={<Button variant="secondary" onClick={() => { setA(3); setB(8) }}>Reset</Button>}>
      <SliderField label="First positive number" value={left} min={0.1} max={20} onChange={setA} />
      <SliderField label="Second positive number" value={right} min={0.1} max={20} onChange={setB} />
      <p>
        <MathText latex={`\\dfrac{a+b}{2} = ${arithmetic.toFixed(3)}`} /> and <MathText latex={`\\sqrt{ab} = ${geometric.toFixed(3)}`} />.
      </p>
      <StatusPill ok={arithmetic + 0.0001 >= geometric}>
        {Math.abs(left - right) < 0.05 ? 'Equality holds because the numbers are equal.' : 'The arithmetic mean is greater than the geometric mean.'}
      </StatusPill>
      <div className="space-y-2" aria-hidden="true">
        <Bar label="Arithmetic mean" value={arithmetic} max={20} color="var(--relation)" />
        <Bar label="Geometric mean" value={geometric} max={20} color="var(--derived)" />
      </div>
    </Panel>
  )
}

function Bar({ label, value, max, color }: { label: string; value: number; max: number; color: string }) {
  return (
    <div>
      <div className="mb-1 text-sm">{label}: {value.toFixed(3)}</div>
      <div className="h-4 rounded-full bg-muted">
        <div className="h-4 rounded-full" style={{ width: `${(value / max) * 100}%`, background: color }} />
      </div>
    </div>
  )
}

export function SignExplorer() {
  const [a, setA] = useState(4)
  const [b, setB] = useState(-6)
  const sum = a + b
  const product = a * b
  const explanation =
    product < 0
      ? 'The product is negative, so the numbers have opposite signs. The sum has the sign of the number with greater absolute value.'
      : product > 0
        ? 'The product is positive, so the numbers have the same sign. The sum has that shared sign, unless both are zero.'
        : 'The product is zero, so at least one of the numbers is zero. The sign rules for a non-zero product do not apply.'
  return (
    <Panel title="Sign explorer" actions={<Button variant="secondary" onClick={() => { setA(4); setB(-6) }}>Reset</Button>}>
      <SliderField label="First number" value={a} min={-12} max={12} step={1} onChange={setA} />
      <SliderField label="Second number" value={b} min={-12} max={12} step={1} onChange={setB} />
      <NumberLine
        label="The two signed numbers"
        points={[
          { value: a, label: `a = ${a}`, color: 'var(--unknown-a)' },
          { value: b, label: `b = ${b}`, color: 'var(--unknown-b)' },
        ]}
      />
      <dl className="grid gap-2 text-sm sm:grid-cols-2">
        <div><dt className="text-soft">Sum</dt><dd>{sum}</dd></div>
        <div><dt className="text-soft">Product</dt><dd>{product}</dd></div>
        <div><dt className="text-soft">Absolute values</dt><dd>{Math.abs(a)} and {Math.abs(b)}</dd></div>
        <div><dt className="text-soft">Greater magnitude</dt><dd>{Math.abs(a) === Math.abs(b) ? 'They are equal.' : Math.abs(a) > Math.abs(b) ? 'The first number' : 'The second number'}</dd></div>
      </dl>
      <p>{explanation}</p>
    </Panel>
  )
}

export function MidpointExplorer() {
  const [midpoint, setMidpoint] = useState(5.5)
  const [distance, setDistance] = useState(2.5)
  const radius = Math.max(0, distance)
  const larger = midpoint + radius
  const smaller = midpoint - radius
  const product = midpoint * midpoint - radius * radius
  return (
    <Panel title="Midpoint and difference" actions={<Button variant="secondary" onClick={() => { setMidpoint(5.5); setDistance(2.5) }}>Reset</Button>}>
      <SliderField label="Midpoint, m" value={midpoint} min={-10} max={10} step={0.5} onChange={setMidpoint} />
      <SliderField label="Distance from midpoint, r" value={radius} min={0} max={10} step={0.5} onChange={setDistance} />
      <NumberLine
        label="Numbers equally spaced about the midpoint"
        points={[
          { value: smaller, label: `smaller ${smaller}`, color: 'var(--unknown-b)' },
          { value: midpoint, label: `midpoint ${midpoint}`, color: 'var(--relation)' },
          { value: larger, label: `larger ${larger}`, color: 'var(--unknown-a)' },
        ]}
      />
      <p>
        <MathText latex={`a = m + r = ${larger},\\quad b = m - r = ${smaller}`} />
      </p>
      <p>
        <MathText latex={`S = 2m = ${2 * midpoint},\\quad P = m^2 - r^2 = ${product}`} />
      </p>
      <p>The midpoint and the distance determine one unordered pair. Changing only the sign of the distance swaps the labels and leaves the pair unchanged.</p>
    </Panel>
  )
}
