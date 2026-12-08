import { useState } from 'react'
import { gcd, isqrt, positiveDivisors, positiveFactorReport } from '../../engine/arithmetic/integer.ts'
import { gradeQuestion } from '../../engine/assessment/grade.ts'
import { Button, FieldNote, NumberField, SliderField } from '../../components/common/Controls.tsx'
import { MathText } from '../../components/mathematics/MathText.tsx'
import { Panel } from '../../components/visualisations/Plots.tsx'
import { bivariateFactorQuestion, lessonQuestion } from './questions.ts'

function HintBlock({ hints }: { hints: readonly string[] }) {
  const [shown, setShown] = useState(0)
  return (
    <div className="space-y-2">
      <Button variant="secondary" onClick={() => setShown((current) => Math.min(hints.length, current + 1))} disabled={shown >= hints.length}>
        Activity hint {Math.min(hints.length, shown + 1)}
      </Button>
      {shown > 0 ? <div className="rounded-xl bg-muted p-3 text-sm">{hints.slice(0, shown).map((hint) => <p key={hint}>{hint}</p>)}</div> : null}
    </div>
  )
}

export function FactorSearchWorkspace() {
  const [raw, setRaw] = useState('24')
  const [rows, setRows] = useState<{ smaller: string; larger: string }[]>([{ smaller: '', larger: '' }])
  const [message, setMessage] = useState('')
  const reset = () => {
    setRaw('24')
    setRows([{ smaller: '', larger: '' }])
    setMessage('')
  }
  const check = () => {
    if (!/^\d+$/.test(raw.trim())) {
      setMessage('Enter a positive whole number as the target.')
      return
    }
    const target = BigInt(raw.trim())
    if (target < 1n || target > 1_000_000n) {
      setMessage('This workspace accepts integers from 1 to 1,000,000.')
      return
    }
    const report = positiveFactorReport(target)
    if (report.status !== 'ok') {
      setMessage(report.message ?? 'That number cannot be searched here.')
      return
    }
    const seen = new Set<string>()
    const notes: string[] = []
    for (const row of rows) {
      if (!row.smaller && !row.larger) continue
      if (!/^\d+$/.test(row.smaller.trim()) || !/^\d+$/.test(row.larger.trim())) {
        notes.push('Each candidate must be a positive whole number.')
        continue
      }
      const a = BigInt(row.smaller.trim())
      const b = BigInt(row.larger.trim())
      if (a * b !== target) notes.push(`${a.toString()} and ${b.toString()} multiply to ${(a * b).toString()}, not ${target.toString()}.`)
      const key = a <= b ? `${a.toString()},${b.toString()}` : `${b.toString()},${a.toString()}`
      if (seen.has(key)) notes.push(`${key} repeats a pair already entered, including a reversed duplicate.`)
      seen.add(key)
      if (a > isqrt(target) && b > isqrt(target)) notes.push(`${key} is past the stopping point and is not a new unordered pair.`)
    }
    for (const pair of report.pairs) {
      const key = `${pair.smaller.toString()},${pair.larger.toString()}`
      if (!seen.has(key)) notes.push(`Missing pair: ${pair.smaller.toString()} and ${pair.larger.toString()}.`)
    }
    const bound = isqrt(target).toString()
    setMessage(notes.length === 0 ? `The list is complete. The search may stop once the smaller factor reaches ${bound}.` : `${notes.join(' ')} The floor of the square root is ${bound}.`)
  }
  return (
    <Panel title="Factor search workspace" actions={<Button variant="secondary" onClick={reset}>Reset</Button>}>
      <label className="block text-sm font-semibold">
        Target positive integer
        <input className="mt-1 min-h-11 w-full max-w-xs rounded-lg border border-line px-3" value={raw} onChange={(event) => setRaw(event.target.value)} inputMode="numeric" />
      </label>
      {rows.map((row, index) => (
        <div key={index} className="grid gap-2 sm:grid-cols-2">
          <input aria-label={`Smaller candidate ${index + 1}`} className="min-h-11 rounded-lg border border-line px-3" value={row.smaller} onChange={(event) => setRows((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, smaller: event.target.value } : item))} />
          <input aria-label={`Larger candidate ${index + 1}`} className="min-h-11 rounded-lg border border-line px-3" value={row.larger} onChange={(event) => setRows((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, larger: event.target.value } : item))} />
        </div>
      ))}
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" onClick={() => setRows((current) => [...current, { smaller: '', larger: '' }])}>Add candidate</Button>
        <Button onClick={check}>Check the search</Button>
      </div>
      {message ? <p role="status">{message}</p> : null}
      <HintBlock hints={['Start at 1 and test each integer up to the square root.', 'Keep a pair only when the product equals the target.', 'Enter 8 and 3 only if you have not already entered 3 and 8.', 'For 24 the complete pairs are 1 and 24, 2 and 12, 3 and 8, 4 and 6.']} />
      <FieldNote>Suggested experiment: complete 24, then change the target to 36 and notice the square pair.</FieldNote>
    </Panel>
  )
}

export function CommonFactorExplorer() {
  const [left, setLeft] = useState(12)
  const [right, setRight] = useState(18)
  const [prediction, setPrediction] = useState(6)
  const [message, setMessage] = useState('')
  const safe = (value: number) => Number.isInteger(value) && value >= 1 && value <= 1_000_000
  const leftFactors = safe(left) ? positiveDivisors(BigInt(left)) : []
  const rightFactors = safe(right) ? positiveDivisors(BigInt(right)) : []
  const rightSet = new Set(rightFactors.map((factor) => factor.toString()))
  const common = leftFactors.filter((factor) => rightSet.has(factor.toString()))
  const highest = safe(left) && safe(right) ? gcd(BigInt(left), BigInt(right)) : 0n
  return (
    <Panel title="Common factors and the highest common factor" actions={<Button variant="secondary" onClick={() => { setLeft(12); setRight(18); setPrediction(6); setMessage('') }}>Reset</Button>}>
      <div className="grid gap-3 sm:grid-cols-2">
        <NumberField label="First positive integer" value={left} min={1} max={1000000} step={1} onChange={setLeft} />
        <NumberField label="Second positive integer" value={right} min={1} max={1000000} step={1} onChange={setRight} />
      </div>
      {safe(left) && safe(right) ? (
        <>
          <p>Factors of {left}: {leftFactors.map((factor) => factor.toString()).join(', ')}.</p>
          <p>Factors of {right}: {rightFactors.map((factor) => factor.toString()).join(', ')}.</p>
          <p>Common factors, marked in the first list as well as named here: {common.map((factor) => `${factor.toString()} (common)`).join(', ')}.</p>
          <p>Highest common factor, calculated with the Euclidean algorithm: {highest.toString()}.</p>
          <ul className="flex flex-wrap gap-2" aria-label="Factors of the first number">
            {leftFactors.map((factor) => {
              const shared = rightSet.has(factor.toString())
              return <li key={factor.toString()} className={`rounded-full border px-3 py-1 text-sm ${shared ? 'border-success bg-success-bg' : 'border-line'}`}>{factor.toString()}{shared ? ', common' : ''}</li>
            })}
          </ul>
        </>
      ) : <p>Enter positive whole numbers up to 1,000,000.</p>}
      <NumberField label="Predicted highest common factor" value={prediction} min={1} step={1} onChange={setPrediction} />
      <Button onClick={() => setMessage(Number.isInteger(prediction) && BigInt(prediction) === highest ? 'The prediction matches the highest common factor.' : `The highest common factor is ${highest.toString()}.`)}>Check prediction</Button>
      {message ? <p role="status">{message}</p> : null}
      <HintBlock hints={['A common factor appears in both lists.', 'The highest one is the greatest shared factor, not the product of the two numbers.', 'For 12 and 18, compare 2 with 6.', '6 divides both, and 12 does not divide 18.']} />
      <FieldNote>Suggested experiment: change 18 to 30 and see which common factors of 12 survive.</FieldNote>
    </Panel>
  )
}

export function DistributiveRectangle() {
  const [factor, setFactor] = useState(3)
  const [first, setFirst] = useState(4)
  const [second, setSecond] = useState(5)
  const safeFactor = factor === 0 ? 1 : factor
  const grouped = safeFactor * (first + second)
  const expanded = safeFactor * first + safeFactor * second
  const width = Math.max(1, Math.abs(first) + Math.abs(second))
  const leftWidth = (Math.abs(first) / width) * 280
  const rightWidth = (Math.abs(second) / width) * 280
  return (
    <Panel title="Distributive rectangle" actions={<Button variant="secondary" onClick={() => { setFactor(3); setFirst(4); setSecond(5) }}>Reset</Button>}>
      <SliderField label="Shared factor, a" value={safeFactor} min={1} max={12} step={1} onChange={setFactor} />
      <SliderField label="First part, b" value={first} min={0} max={12} step={1} onChange={setFirst} />
      <SliderField label="Second part, c" value={second} min={0} max={12} step={1} onChange={setSecond} />
      <svg viewBox="0 0 360 160" role="img" aria-label={`Rectangle of height ${safeFactor} split into widths ${first} and ${second}`} className="w-full rounded-xl border border-line bg-canvas">
        <rect x="40" y="30" width={leftWidth} height="90" fill="var(--unknown-a)" opacity="0.85" />
        <rect x={40 + leftWidth} y="30" width={rightWidth} height="90" fill="var(--unknown-b)" opacity="0.85" />
        <text x="40" y="22" fontSize="14">a = {safeFactor}</text>
        <text x={40 + leftWidth / 2} y="145" fontSize="14" textAnchor="middle">b = {first}</text>
        <text x={40 + leftWidth + rightWidth / 2} y="145" fontSize="14" textAnchor="middle">c = {second}</text>
      </svg>
      <p><MathText latex={`${safeFactor}(${first} + ${second}) = ${grouped}`} /> and <MathText latex={`${safeFactor}\\times ${first} + ${safeFactor}\\times ${second} = ${expanded}`} />.</p>
      <p role="status">{grouped === expanded ? 'The grouped form and the expanded form are equal.' : 'The two forms disagree, which means an input was not read as a finite number.'}</p>
      <HintBlock hints={['The height is the shared factor.', 'The width is split into the two parts of the sum.', 'Each part of the width is multiplied by the same height.', 'Adding the areas repeats the distributive law.']} />
      <FieldNote>Suggested experiment: set a = 3, b = 4 and c = 5, then change only c and watch both expressions.</FieldNote>
    </Panel>
  )
}

export function ReverseExpansionWorkspace() {
  const examples = [
    { label: '12 + 18', first: 12, second: 18 },
    { label: '20 + 30', first: 20, second: 30 },
    { label: '8 + 12', first: 8, second: 12 },
  ]
  const [index, setIndex] = useState(0)
  const [factor, setFactor] = useState(6)
  const [left, setLeft] = useState(2)
  const [right, setRight] = useState(3)
  const [message, setMessage] = useState('')
  const example = examples[index] ?? examples[0]
  const reset = () => {
    setIndex(0)
    setFactor(6)
    setLeft(2)
    setRight(3)
    setMessage('')
  }
  const check = () => {
    if (!example) return
    const product = factor * left + factor * right
    const target = example.first + example.second
    if (product !== target || factor * left !== example.first || factor * right !== example.second) {
      setMessage(`This does not recover ${example.label}. ${factor} × ${left} + ${factor} × ${right} = ${product}.`)
      return
    }
    const inside = gcd(BigInt(left), BigInt(right))
    setMessage(inside === 1n ? 'The extraction reverses the expansion, and the bracket has no further common factor.' : `The product is right, but ${left} and ${right} still share a common factor of ${inside.toString()}, so the factorisation is incomplete.`)
  }
  return (
    <Panel title="Reverse an expansion" actions={<Button variant="secondary" onClick={reset}>Reset</Button>}>
      <label className="block text-sm font-semibold">
        Sum to reverse
        <select className="mt-1 min-h-11 w-full max-w-xs rounded-lg border border-line px-3" value={index} onChange={(event) => setIndex(Number(event.target.value))}>
          {examples.map((item, itemIndex) => <option key={item.label} value={itemIndex}>{item.label}</option>)}
        </select>
      </label>
      <p>Write {example?.label} as factor × (first part + second part). The parts, once multiplied by the factor, must be the original addends.</p>
      <div className="grid gap-3 sm:grid-cols-3">
        <NumberField label="Common factor" value={factor} step={1} onChange={setFactor} />
        <NumberField label="First part inside the bracket" value={left} step={1} onChange={setLeft} />
        <NumberField label="Second part inside the bracket" value={right} step={1} onChange={setRight} />
      </div>
      <p><MathText latex={`${factor}(${left} + ${right}) = ${factor * left} + ${factor * right}`} /></p>
      <Button onClick={check}>Check the reversal</Button>
      {message ? <p role="status">{message}</p> : null}
      <HintBlock hints={['Find a number that divides both addends.', 'For 12 and 18, 6 works and 2 is only a partial step.', 'The parts are the addends divided by that factor.', 'If the parts still share a factor, extract further.']} />
      <FieldNote>Suggested experiment: for 12 + 18, compare factor 2 with parts 6 and 9 against factor 6 with parts 2 and 3.</FieldNote>
    </Panel>
  )
}

const algebraicTargets = [
  { id: 'ua1-g5', label: '6x + 12' },
  { id: 'ua1-g7', label: '8x² + 12x' },
  { id: 'ua1-a9', label: '4x + 10' },
  { id: bivariateFactorQuestion.id, label: '15ab + 10a' },
]

export function AlgebraicCommonFactorWorkspace() {
  const [targetId, setTargetId] = useState(algebraicTargets[0]?.id ?? 'ua1-g5')
  const [answer, setAnswer] = useState('')
  const [message, setMessage] = useState('')
  const [ok, setOk] = useState<boolean | null>(null)
  const question = lessonQuestion(targetId)
  const reset = () => {
    setTargetId('ua1-g5')
    setAnswer('')
    setMessage('')
    setOk(null)
  }
  return (
    <Panel title="Extract an algebraic common factor" actions={<Button variant="secondary" onClick={reset}>Reset</Button>}>
      <label className="block text-sm font-semibold">
        Expression
        <select className="mt-1 min-h-11 w-full max-w-md rounded-lg border border-line px-3" value={targetId} onChange={(event) => { setTargetId(event.target.value); setMessage(''); setOk(null) }}>
          {algebraicTargets.map((target) => <option key={target.id} value={target.id}>{target.label}</option>)}
        </select>
      </label>
      <p>{question.prompt} Either bracket order is accepted. A bracket that still has a common factor is incomplete.</p>
      <label className="block text-sm font-semibold" htmlFor="ua-common-factor-answer">Factorised form</label>
      <input id="ua-common-factor-answer" className="mt-1 min-h-11 w-full rounded-lg border border-line px-3" value={answer} onChange={(event) => setAnswer(event.target.value)} />
      <Button onClick={() => {
        const result = gradeQuestion(question, answer)
        setOk(result.correct)
        setMessage(result.message)
      }}>Check factorisation</Button>
      {message ? <p role="status" className={ok ? 'text-success' : 'text-danger'}>{message}</p> : null}
      <HintBlock hints={question.hints} />
      <FieldNote>Suggested experiment: enter 2(3x + 6) for 6x + 12 and read why it is not complete, then correct it.</FieldNote>
      <p className="text-sm text-soft">Predict the common factor before you check. For 15ab + 10a the complete factor is 5a. An equivalent answer such as a(15b + 10) is accepted as algebraically the same and rejected as incomplete.</p>
    </Panel>
  )
}

export const lessonActivities = {
  'factor-search': FactorSearchWorkspace,
  'common-factor': CommonFactorExplorer,
  distributive: DistributiveRectangle,
  'reverse-expansion': ReverseExpansionWorkspace,
  'algebraic-factor': AlgebraicCommonFactorWorkspace,
} as const

export type LessonActivityId = keyof typeof lessonActivities
