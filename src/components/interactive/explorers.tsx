import { useMemo, useState, type Dispatch, type SetStateAction } from 'react'
import {
  compositeSplits,
  positiveFactorReport,
  primeFactorisation,
  sortFactorPairs,
  type FactorPair,
  type PairSort,
} from '../../engine/arithmetic/integer.ts'
import { Button, FieldNote, NumberField, SliderField, StatusPill } from '../common/Controls.tsx'
import { MathText } from '../mathematics/MathText.tsx'
import { Panel } from '../visualisations/Plots.tsx'

export function ConstraintExplorer() {
  const [sum, setSum] = useState(11)
  const [product, setProduct] = useState(24)
  const [first, setFirst] = useState(5)
  const [prediction, setPrediction] = useState(false)
  const [guess, setGuess] = useState(20)
  const [revealed, setRevealed] = useState(false)
  const second = round2(sum - first)
  const actualProduct = round2(first * second)
  const productMet = Math.abs(actualProduct - product) < 0.001
  const sumMet = Math.abs(first + second - sum) < 0.001
  const reset = () => {
    setSum(11)
    setProduct(24)
    setFirst(5)
    setGuess(20)
    setRevealed(false)
  }
  const positive = first > 0 && second > 0
  return (
    <Panel
      title="Simultaneous constraint explorer"
      actions={<Button variant="secondary" onClick={reset}>Reset</Button>}
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <NumberField label="Target sum, S" value={sum} onChange={setSum} step={1} />
        <NumberField label="Target product, P" value={product} onChange={setProduct} step={1} />
      </div>
      <SliderField label="First unknown, a" value={first} min={sum - 20} max={sum + 20} step={0.1} onChange={setFirst} />
      <p>
        If the sum is fixed, the second number is determined: <MathText latex={`b = S - a = ${second}`} />.
      </p>
      {positive ? (
        <div className="flex h-12 overflow-hidden rounded-lg border border-line" aria-hidden="true">
          <div className="flex items-center justify-center text-sm font-semibold text-white" style={{ width: `${(first / (first + second)) * 100}%`, background: 'var(--unknown-a)' }}>
            a = {first}
          </div>
          <div className="flex items-center justify-center text-sm font-semibold text-white" style={{ width: `${(second / (first + second)) * 100}%`, background: 'var(--unknown-b)' }}>
            b = {second}
          </div>
        </div>
      ) : (
        <FieldNote>The bar is hidden when a number is not positive. The calculations below still show both constraints.</FieldNote>
      )}
      <div className="flex flex-wrap gap-2">
        <StatusPill ok={sumMet}>Sum {sumMet ? 'is' : 'is not'} {sum}</StatusPill>
        <StatusPill ok={!prediction || revealed ? productMet : false}>
          {prediction && !revealed ? 'Product hidden until you check the prediction' : `Product ${productMet ? 'is' : 'is not'} ${product}`}
        </StatusPill>
      </div>
      {prediction && !revealed ? (
        <div className="flex flex-wrap items-end gap-3">
          <NumberField label="Predicted product" value={guess} onChange={setGuess} step={0.1} />
          <Button onClick={() => setRevealed(true)}>Check prediction</Button>
        </div>
      ) : (
        <p>
          Live product: <MathText latex={`${first} \\times ${second} = ${actualProduct}`} />. Satisfying the sum fixes the second number, but it does not force the product to be {product}.
        </p>
      )}
      {revealed ? <p>{Math.abs(guess - actualProduct) < 0.001 ? 'The prediction matches the live product.' : `The live product is ${actualProduct}, not ${guess}.`}</p> : null}
      <label className="flex min-h-11 items-center gap-2 text-sm">
        <input type="checkbox" checked={prediction} onChange={(event) => { setPrediction(event.target.checked); setRevealed(false) }} />
        Prediction mode
      </label>
    </Panel>
  )
}

export function FactorPairExplorer() {
  const [raw, setRaw] = useState('24')
  const [sort, setSort] = useState<PairSort>('factor')
  const [target, setTarget] = useState(11)
  const [hide, setHide] = useState(false)
  const [predicted, setPredicted] = useState('')
  const parsed = useMemo(() => parsePositive(raw), [raw])
  const report = parsed.ok ? positiveFactorReport(parsed.value) : null
  const pairs = report?.status === 'ok' ? sortFactorPairs(report.pairs, sort) : []
  return (
    <Panel title="Factor-pair explorer" actions={<Button variant="secondary" onClick={() => { setRaw('24'); setTarget(11); setHide(false); setPredicted('') }}>Reset</Button>}>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-sm font-semibold">
          Positive integer
          <input className="mt-1 min-h-11 w-full rounded-lg border border-line bg-canvas px-3" value={raw} onChange={(event) => setRaw(event.target.value)} inputMode="numeric" />
        </label>
        <NumberField label="Target sum to highlight" value={target} onChange={setTarget} step={1} />
      </div>
      <FieldNote>Supported range: 1 to 1,000,000. The largest divisor that must be tested is the floor of the square root.</FieldNote>
      {!parsed.ok ? <p className="text-danger">{parsed.message}</p> : null}
      {report?.status === 'ok' ? (
        <>
          <p>
            {report.unit ? '1 is neither prime nor composite.' : report.prime ? `${raw} is prime.` : `${raw} is composite.`} The floor of the square root is {report.squareRootFloor?.toString()}.
            {report.perfectSquare ? ' The integer is a perfect square.' : ''}
          </p>
          <div className="flex flex-wrap gap-2">
            {(['factor', 'sum', 'difference'] as const).map((option) => (
              <Button key={option} variant={sort === option ? 'primary' : 'secondary'} onClick={() => setSort(option)}>
                Sort by {option}
              </Button>
            ))}
          </div>
          <label className="flex min-h-11 items-center gap-2 text-sm">
            <input type="checkbox" checked={hide} onChange={(event) => setHide(event.target.checked)} />
            Conceal pairs whose sum matches the target until I predict one
          </label>
          {hide ? (
            <label className="text-sm font-semibold">
              Predicted smaller factor
              <input className="mt-1 min-h-11 w-full rounded-lg border border-line px-3" value={predicted} onChange={(event) => setPredicted(event.target.value)} />
            </label>
          ) : null}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[36rem] border-collapse text-sm">
              <caption className="mb-2 text-left text-soft">Positive unordered factor pairs of {raw}</caption>
              <thead>
                <tr className="border-b border-line text-left">
                  <th className="py-2">Pair</th><th>Product</th><th>Sum</th><th>Difference</th><th>Match</th>
                </tr>
              </thead>
              <tbody>
                {pairs.map((pair) => {
                  const match = pair.sum === BigInt(Math.trunc(target))
                  const concealed = hide && match && predicted.trim() !== pair.smaller.toString()
                  return (
                    <tr key={`${pair.smaller}-${pair.larger}`} className="border-b border-line">
                      <td className="py-2">{concealed ? 'Hidden match' : `${pair.smaller} and ${pair.larger}`}</td>
                      <td>{pair.product.toString()}</td>
                      <td>{concealed ? '—' : pair.sum.toString()}</td>
                      <td>{pair.difference.toString()}</td>
                      <td>{match && !concealed ? 'Matches the target sum' : 'Does not match'}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </>
      ) : null}
    </Panel>
  )
}

export function FactorArray() {
  const [value, setValue] = useState(24)
  const [rotated, setRotated] = useState<Record<string, boolean>>({})
  const report = value >= 1 && value <= 10000 && Number.isInteger(value) ? positiveFactorReport(BigInt(value)) : null
  return (
    <Panel title="Factor arrays" actions={<Button variant="secondary" onClick={() => setValue(24)}>Reset</Button>}>
      <NumberField label="Positive integer up to 10,000" value={value} min={1} max={10000} step={1} onChange={(next) => setValue(Math.round(next))} />
      <FieldNote>Arrays with at most 80 cells are drawn as squares. Larger arrays are drawn to scale so the screen is not filled with thousands of marks.</FieldNote>
      <div className="grid gap-4 md:grid-cols-2">
        {report?.pairs.map((pair) => {
          const key = `${pair.smaller}x${pair.larger}`
          const flip = rotated[key] ?? false
          const width = flip ? pair.larger : pair.smaller
          const height = flip ? pair.smaller : pair.larger
          return (
            <article key={key} className="rounded-xl border border-line p-3">
              <div className="mb-2 flex items-center justify-between gap-2">
                <h4 className="font-semibold">{width.toString()} by {height.toString()}</h4>
                <Button variant="secondary" onClick={() => setRotated((current) => ({ ...current, [key]: !flip }))}>Rotate</Button>
              </div>
              <ArrayFigure width={Number(width)} height={Number(height)} />
            </article>
          )
        })}
      </div>
    </Panel>
  )
}

function ArrayFigure({ width, height }: { width: number; height: number }) {
  const cells = width * height
  if (cells <= 80) {
    return (
      <div className="grid gap-0.5" role="img" style={{ gridTemplateColumns: `repeat(${width}, minmax(0, 1fr))` }} aria-label={`${width} by ${height} array, ${cells} cells`}>
        {Array.from({ length: cells }, (_, index) => (
          <span key={index} className="aspect-square rounded-sm" style={{ background: index % width < width / 2 ? 'var(--unknown-a)' : 'var(--unknown-b)' }} />
        ))}
      </div>
    )
  }
  const max = Math.max(width, height)
  return (
    <svg viewBox="0 0 240 140" role="img" aria-label={`Scaled rectangle ${width} by ${height}`} className="w-full">
      <rect x="20" y="20" width={(width / max) * 200} height={(height / max) * 100} fill="var(--unknown-a)" opacity="0.85" />
      <text x="20" y="136" fontSize="14" fill="currentColor">{width} × {height}</text>
    </svg>
  )
}

interface TreeNode {
  id: string
  value: bigint
  left?: TreeNode
  right?: TreeNode
}

export function PrimeTree() {
  const [raw, setRaw] = useState('24')
  const [root, setRoot] = useState<TreeNode>({ id: 'root', value: 24n })
  const [selected, setSelected] = useState('root')
  const parsed = parsePositive(raw)
  const primes = parsed.ok ? primeFactorisation(parsed.value) : []
  const rebuild = () => {
    if (!parsed.ok || parsed.value > 100000n) return
    setRoot({ id: 'root', value: parsed.value })
    setSelected('root')
  }
  const chosen = findNode(root, selected)
  const splits = chosen && chosen.value > 1n && !chosen.left ? compositeSplits(chosen.value) : []
  return (
    <Panel title="Prime factorisation tree" actions={<Button variant="secondary" onClick={rebuild}>Reset</Button>}>
      <div className="flex flex-wrap items-end gap-3">
        <label className="text-sm font-semibold">
          Composite to factor
          <input className="mt-1 min-h-11 rounded-lg border border-line px-3" value={raw} onChange={(event) => setRaw(event.target.value)} />
        </label>
        <Button onClick={rebuild}>Start tree</Button>
      </div>
      <FieldNote>Choose a composite node, then a valid factor pair. Different legal trees produce the same prime factors.</FieldNote>
      {!parsed.ok ? <p className="text-danger">{parsed.message}</p> : null}
      {parsed.ok && parsed.value > 100000n ? <p className="text-danger">The interactive tree supports integers up to 100,000.</p> : null}
      <TreeView node={root} selected={selected} onSelect={setSelected} />
      {splits.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {splits.map((pair) => (
            <Button key={`${pair.smaller}-${pair.larger}`} variant="secondary" onClick={() => setRoot((current) => splitNode(current, selected, pair))}>
              Split into {pair.smaller.toString()} and {pair.larger.toString()}
            </Button>
          ))}
        </div>
      ) : <p className="text-sm text-soft">{chosen?.left ? 'This node has already been expanded.' : 'Prime and unit nodes are leaves.'}</p>}
      <p>
        Prime factorisation:{' '}
        {primes.length === 0 ? '1 has an empty prime factorisation.' : primes.map((factor) => `${factor.prime.toString()}${factor.exponent > 1 ? `^${factor.exponent}` : ''}`).join(' × ')}
      </p>
    </Panel>
  )
}

function TreeView({ node, selected, onSelect }: { node: TreeNode; selected: string; onSelect: (id: string) => void }) {
  const prime = node.value > 1n && compositeSplits(node.value).length === 0
  return (
    <div className="space-y-2">
      <button type="button" className={`min-h-11 rounded-lg border px-3 ${selected === node.id ? 'border-accent' : 'border-line'}`} onClick={() => onSelect(node.id)}>
        {node.value.toString()} {prime ? '(prime leaf)' : node.value === 1n ? '(unit)' : '(composite)'}
      </button>
      {node.left && node.right ? (
        <div className="grid gap-2 border-l border-line pl-4 sm:grid-cols-2">
          <TreeView node={node.left} selected={selected} onSelect={onSelect} />
          <TreeView node={node.right} selected={selected} onSelect={onSelect} />
        </div>
      ) : null}
    </div>
  )
}

function splitNode(node: TreeNode, id: string, pair: FactorPair): TreeNode {
  if (node.id === id && !node.left) {
    return {
      ...node,
      left: { id: `${id}-L`, value: pair.smaller },
      right: { id: `${id}-R`, value: pair.larger },
    }
  }
  return {
    ...node,
    left: node.left ? splitNode(node.left, id, pair) : undefined,
    right: node.right ? splitNode(node.right, id, pair) : undefined,
  }
}

function findNode(node: TreeNode, id: string): TreeNode | null {
  if (node.id === id) return node
  return (node.left && findNode(node.left, id)) || (node.right && findNode(node.right, id)) || null
}

export function EliminationTable() {
  const target = 24n
  const required = positiveFactorReport(target).pairs
  const [rows, setRows] = useState<{ smaller: string; larger: string; decision: string }[]>([
    { smaller: '', larger: '', decision: '' },
  ])
  const [message, setMessage] = useState('')
  const check = () => {
    const seen = new Set<string>()
    const problems: string[] = []
    for (const row of rows) {
      if (!row.smaller && !row.larger) continue
      if (!/^-?\d+$/.test(row.smaller.trim()) || !/^-?\d+$/.test(row.larger.trim())) {
        problems.push('Each factor must be a whole number.')
        continue
      }
      const a = BigInt(row.smaller.trim())
      const b = BigInt(row.larger.trim())
      if (a * b !== target) problems.push(`${row.smaller} and ${row.larger} do not multiply to 24.`)
      const key = a <= b ? `${a},${b}` : `${b},${a}`
      if (seen.has(key)) problems.push(`${key} repeats a reversed or duplicated pair.`)
      seen.add(key)
    }
    for (const pair of required) {
      const key = `${pair.smaller},${pair.larger}`
      if (!seen.has(key)) problems.push(`The pair ${pair.smaller} and ${pair.larger} is missing.`)
    }
    setMessage(problems.length === 0 ? 'The enumeration is complete: every unordered positive pair appears once.' : problems.join(' '))
  }
  return (
    <Panel title="Systematic elimination table" actions={<Button variant="secondary" onClick={() => { setRows([{ smaller: '', larger: '', decision: '' }]); setMessage('') }}>Reset</Button>}>
      <p>List the unordered positive factor pairs of 24, give each sum, and accept only the pair that adds to 11.</p>
      {rows.map((row, index) => (
        <div key={index} className="grid gap-2 sm:grid-cols-3">
          <input aria-label={`Smaller factor ${index + 1}`} className="min-h-11 rounded-lg border border-line px-3" value={row.smaller} onChange={(event) => updateRow(setRows, index, { smaller: event.target.value })} />
          <input aria-label={`Larger factor ${index + 1}`} className="min-h-11 rounded-lg border border-line px-3" value={row.larger} onChange={(event) => updateRow(setRows, index, { larger: event.target.value })} />
          <input aria-label={`Decision ${index + 1}`} className="min-h-11 rounded-lg border border-line px-3" placeholder="Accept or reject, and why" value={row.decision} onChange={(event) => updateRow(setRows, index, { decision: event.target.value })} />
        </div>
      ))}
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" onClick={() => setRows((current) => [...current, { smaller: '', larger: '', decision: '' }])}>Add pair</Button>
        <Button onClick={check}>Check completeness</Button>
      </div>
      {message ? <p role="status">{message}</p> : null}
      <FieldNote>A reversed copy such as 8 and 3 is the same unordered pair as 3 and 8.</FieldNote>
    </Panel>
  )
}

function updateRow(
  setRows: Dispatch<SetStateAction<{ smaller: string; larger: string; decision: string }[]>>,
  index: number,
  patch: Partial<{ smaller: string; larger: string; decision: string }>,
) {
  setRows((current) => current.map((row, rowIndex) => (rowIndex === index ? { ...row, ...patch } : row)))
}

function parsePositive(raw: string): { ok: true; value: bigint } | { ok: false; message: string } {
  if (!/^\d+$/.test(raw.trim())) return { ok: false, message: 'Enter a positive whole number.' }
  try {
    const value = BigInt(raw.trim())
    if (value < 1n) return { ok: false, message: 'Enter a positive whole number.' }
    if (value > 1_000_000n) return { ok: false, message: 'The interactive explorer supports integers from 1 to 1,000,000.' }
    return { ok: true, value }
  } catch {
    return { ok: false, message: 'That integer could not be read.' }
  }
}

function round2(value: number): number {
  return Math.round(value * 100) / 100
}
