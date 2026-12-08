import { useMemo, useState } from 'react'
import { acMethodGuide } from '../../engine/quadratic/factorise.ts'
import { diagnoseExpression, diagnoseNumberPair } from '../../engine/validation/answers.ts'
import { Rational } from '../../engine/arithmetic/rational.ts'
import { Button, NumberField } from '../common/Controls.tsx'
import { MathText } from '../mathematics/MathText.tsx'
import { Panel } from '../visualisations/Plots.tsx'

export function AlgebraGrid() {
  const [a, setA] = useState(3)
  const [b, setB] = useState(8)
  const sum = a + b
  const product = a * b
  return (
    <Panel title="Algebraic area grid" actions={<Button variant="secondary" onClick={() => { setA(3); setB(8) }}>Reset</Button>}>
      <NumberField label="Bracket constant a" value={a} step={1} onChange={(value) => setA(Math.round(value))} />
      <NumberField label="Bracket constant b" value={b} step={1} onChange={(value) => setB(Math.round(value))} />
      <div className="grid max-w-md grid-cols-2 gap-1 text-sm">
        <Tile title="x²" detail="from x × x" tone="var(--derived)" />
        <Tile title={`${a}x`} detail="from a × x" tone="var(--unknown-a)" />
        <Tile title={`${b}x`} detail="from b × x" tone="var(--unknown-b)" />
        <Tile title={`${product}`} detail="from a × b" tone="var(--relation)" />
      </div>
      <p>Negative constants are labels with signs, not negative lengths.</p>
      <p>
        <MathText latex={`(x + ${a})(x + ${b}) = x^2 + (${sum})x + (${product})`} />
      </p>
      <p>
        The roots of the expanded equation are <MathText latex={`${-a}`} /> and <MathText latex={`${-b}`} />, the negations of the bracket constants.
      </p>
    </Panel>
  )
}

function Tile({ title, detail, tone }: { title: string; detail: string; tone: string }) {
  return (
    <div className="min-h-24 rounded-lg border border-line p-3" style={{ background: tone, color: '#0f172a' }}>
      <div className="font-semibold">{title}</div>
      <div className="text-xs">{detail}</div>
    </div>
  )
}

const REVERSE_ITEMS = [
  { label: 'x² + 11x + 24', target: 'x^2+11x+24', sum: '11', product: '24' },
  { label: 'x² − 13x + 36', target: 'x^2-13x+36', sum: '-13', product: '36' },
  { label: 'x² + 5x − 24', target: 'x^2+5x-24', sum: '5', product: '-24' },
]

export function ReverseFactorisation() {
  const [index, setIndex] = useState(0)
  const [guided, setGuided] = useState(true)
  const [sum, setSum] = useState('')
  const [product, setProduct] = useState('')
  const [brackets, setBrackets] = useState('')
  const [message, setMessage] = useState('')
  const item = REVERSE_ITEMS[index] ?? REVERSE_ITEMS[0]
  const check = () => {
    if (!item) return
    const pair = diagnoseNumberPair(`${sum} and ${product}`, Rational.parseDecimal(item.sum), Rational.parseDecimal(item.product))
    if (!pair.correct && guided) {
      setMessage(`Sum and product: ${pair.message}`)
      return
    }
    const factor = diagnoseExpression(brackets, item.target, 'factorised-integer')
    setMessage(factor.correct ? 'The brackets expand to the quadratic and are fully factorised.' : factor.message)
  }
  return (
    <Panel title="Reverse factorisation" actions={<Button variant="secondary" onClick={() => { setSum(''); setProduct(''); setBrackets(''); setMessage('') }}>Reset</Button>}>
      <div className="flex flex-wrap gap-2">
        {REVERSE_ITEMS.map((option, optionIndex) => (
          <Button key={option.label} variant={optionIndex === index ? 'primary' : 'secondary'} onClick={() => { setIndex(optionIndex); setMessage('') }}>{option.label}</Button>
        ))}
      </div>
      <label className="flex min-h-11 items-center gap-2 text-sm">
        <input type="checkbox" checked={guided} onChange={(event) => setGuided(event.target.checked)} />
        Guided mode
      </label>
      <p>Identify the required sum and product of the bracket constants, then enter a complete factorisation such as (x+3)(x+8).</p>
      <label className="block text-sm font-semibold">Required sum<input className="mt-1 min-h-11 w-full rounded-lg border border-line px-3" value={sum} onChange={(event) => setSum(event.target.value)} /></label>
      <label className="block text-sm font-semibold">Required product<input className="mt-1 min-h-11 w-full rounded-lg border border-line px-3" value={product} onChange={(event) => setProduct(event.target.value)} /></label>
      <label className="block text-sm font-semibold">Bracket form<input className="mt-1 min-h-11 w-full rounded-lg border border-line px-3" value={brackets} onChange={(event) => setBrackets(event.target.value)} /></label>
      <Button onClick={check}>Check</Button>
      {message ? <p role="status">{message}</p> : null}
    </Panel>
  )
}

const AC_ITEMS = [
  { a: 6n, b: 11n, c: 3n, label: '6x² + 11x + 3' },
  { a: 12n, b: -7n, c: -10n, label: '12x² − 7x − 10' },
  { a: 3n, b: 21n, c: 30n, label: '3x² + 21x + 30' },
]

export function AcMethodWorkspace() {
  const [index, setIndex] = useState(0)
  const [ac, setAc] = useState('')
  const [first, setFirst] = useState('')
  const [second, setSecond] = useState('')
  const [factor, setFactor] = useState('')
  const [message, setMessage] = useState('')
  const item = AC_ITEMS[index] ?? AC_ITEMS[0]
  const guide = useMemo(() => (item ? acMethodGuide(item.a, item.b, item.c) : null), [item])
  const check = () => {
    if (!item || !guide) return
    const notes: string[] = []
    if (ac.trim() !== (item.a * item.c).toString()) notes.push('AC is the product of the leading coefficient and the constant term.')
    const entered = [Number(first), Number(second)].sort((left, right) => left - right)
    const expected = guide.pair ? [Number(guide.pair[0]), Number(guide.pair[1])].sort((left, right) => left - right) : []
    if (guide.pair && (entered[0] !== expected[0] || entered[1] !== expected[1])) {
      notes.push('The two middle contributions must add to B and multiply to AC. Either order is acceptable.')
    }
    if (guide.factors) {
      const diagnosis = diagnoseExpression(factor, `${item.a}x^2+${item.b}x+${item.c}`, 'factorised-integer')
      if (!diagnosis.correct) notes.push(diagnosis.message)
    }
    setMessage(notes.length === 0 ? 'The AC split and the complete factorisation both check.' : notes.join(' '))
  }
  return (
    <Panel title="AC method workspace" actions={<Button variant="secondary" onClick={() => { setAc(''); setFirst(''); setSecond(''); setFactor(''); setMessage('') }}>Reset</Button>}>
      <div className="flex flex-wrap gap-2">
        {AC_ITEMS.map((option, optionIndex) => (
          <Button key={option.label} variant={optionIndex === index ? 'primary' : 'secondary'} onClick={() => setIndex(optionIndex)}>{option.label}</Button>
        ))}
      </div>
      <ol className="list-decimal space-y-1 pl-5 text-sm">
        <li>Identify A, B and C. Here A = {item?.a.toString()}, B = {item?.b.toString()}, C = {item?.c.toString()}.</li>
        <li>Calculate AC.</li>
        <li>Find integers that add to B and multiply to AC. Either order is valid.</li>
        <li>Split the middle term, group, and extract the shared bracket.</li>
        <li>If a common factor sits outside, extract it before treating the factorisation as complete.</li>
      </ol>
      <label className="block text-sm font-semibold">AC<input className="mt-1 min-h-11 w-full rounded-lg border border-line px-3" value={ac} onChange={(event) => setAc(event.target.value)} /></label>
      <div className="grid gap-2 sm:grid-cols-2">
        <label className="text-sm font-semibold">First part of the split<input className="mt-1 min-h-11 w-full rounded-lg border border-line px-3" value={first} onChange={(event) => setFirst(event.target.value)} /></label>
        <label className="text-sm font-semibold">Second part<input className="mt-1 min-h-11 w-full rounded-lg border border-line px-3" value={second} onChange={(event) => setSecond(event.target.value)} /></label>
      </div>
      <label className="block text-sm font-semibold">Complete factorisation<input className="mt-1 min-h-11 w-full rounded-lg border border-line px-3" value={factor} onChange={(event) => setFactor(event.target.value)} placeholder="3(x+2)(x+5)" /></label>
      <Button onClick={check}>Check this stage</Button>
      {message ? <p role="status">{message}</p> : null}
      {guide ? <p className="text-sm text-soft">{guide.explanation}</p> : null}
    </Panel>
  )
}

const STRATEGIES = [
  {
    prompt: 'Two positive integers multiply to 24 and add to 11.',
    acceptable: ['enumeration', 'direct'],
    note: 'The product is small and familiar, so listing factor pairs is quicker than the formula. The formula is still valid.',
  },
  {
    prompt: 'Two numbers add to 1000 and multiply to 249999.',
    acceptable: ['direct'],
    note: 'Enumeration is possible but tedious. The discriminant is 4, so the direct method is immediate.',
  },
  {
    prompt: 'Decide whether x² + 10x + 26 has real linear factors.',
    acceptable: ['discriminant'],
    note: 'The discriminant is negative. Sign rules and factor lists cannot produce real factors.',
  },
  {
    prompt: 'Factorise 6x² + 11x + 3.',
    acceptable: ['ac', 'quadratic'],
    note: 'The AC method is built for the non-monic case. The quadratic formula also finds the roots, after which the brackets can be rebuilt.',
  },
  {
    prompt: 'Factorise 3x² + 21x + 30.',
    acceptable: ['common', 'ac'],
    note: 'A common factor of 3 should be extracted first. The AC method then applies to the monic quadratic, or to the original polynomial.',
  },
]

export function StrategySelector() {
  const [index, setIndex] = useState(0)
  const [choice, setChoice] = useState('')
  const [message, setMessage] = useState('')
  const [tree, setTree] = useState<string | null>(null)
  const item = STRATEGIES[index]
  return (
    <Panel title="Strategy selector" actions={<Button variant="secondary" onClick={() => { setIndex(0); setChoice(''); setMessage(''); setTree(null) }}>Reset</Button>}>
      <p>{item?.prompt}</p>
      <div className="flex flex-wrap gap-2">
        {[
          ['enumeration', 'Systematic enumeration'],
          ['direct', 'Direct square-root formula'],
          ['discriminant', 'Discriminant test'],
          ['ac', 'AC method'],
          ['common', 'Extract a common factor first'],
          ['quadratic', 'Quadratic formula'],
        ].map(([id, label]) => (
          <Button key={id} variant={choice === id ? 'primary' : 'secondary'} onClick={() => setChoice(id ?? '')}>{label}</Button>
        ))}
      </div>
      <Button
        onClick={() => {
          if (!item) return
          setMessage(item.acceptable.includes(choice) ? item.note : 'That approach can be made to work only with extra labour, or it does not fit the structure. Read the note after trying a listed approach.')
        }}
      >
        Explain this choice
      </Button>
      {message ? <p role="status">{message}</p> : null}
      <div className="flex gap-2">
        <Button variant="secondary" onClick={() => setIndex((current) => (current + 1) % STRATEGIES.length)}>Next problem</Button>
      </div>
      <div className="rounded-xl border border-line p-3 text-sm">
        <h4 className="font-semibold">Decision tree</h4>
        {tree === null ? (
          <Button variant="secondary" onClick={() => setTree('special')}>Is there a special identity or a common factor?</Button>
        ) : null}
        {tree === 'special' ? (
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => setTree('common')}>Yes, a common factor</Button>
            <Button variant="secondary" onClick={() => setTree('size')}>No</Button>
          </div>
        ) : null}
        {tree === 'common' ? <p>Extract it, then factor the remaining quadratic.</p> : null}
        {tree === 'size' ? (
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => setTree('list')}>The integer product is small</Button>
            <Button variant="secondary" onClick={() => setTree('formula')}>The product is large or the type is unknown</Button>
          </div>
        ) : null}
        {tree === 'list' ? <p>List factor pairs up to the square root and test the sum.</p> : null}
        {tree === 'formula' ? <p>Compute the discriminant. If it is negative there are no real factors. Otherwise use the direct formula.</p> : null}
      </div>
    </Panel>
  )
}
