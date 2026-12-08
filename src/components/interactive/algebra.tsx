import { useEffect, useMemo, useState } from 'react'
import { Rational } from '../../engine/arithmetic/rational.ts'
import { solveSumProduct } from '../../engine/quadratic/sumProduct.ts'
import { Button, NumberField, SliderField, StatusPill } from '../common/Controls.tsx'
import { MathText } from '../mathematics/MathText.tsx'
import { FunctionPlot, NumberLine, Panel, sampleCurve } from '../visualisations/Plots.tsx'

function rationalFrom(value: number): Rational {
  const rounded = Math.round(value * 1000) / 1000
  return Rational.parseDecimal(String(rounded))
}

export function SquaredIdentity() {
  const [a, setA] = useState(5)
  const [b, setB] = useState(3)
  const [mode, setMode] = useState<'sum' | 'difference'>('sum')
  const left = Math.max(0.5, a)
  const right = Math.max(0.5, b)
  const large = Math.max(left, right)
  const small = Math.min(left, right)
  const side = mode === 'sum' ? left + right : large - small
  const scale = 220 / Math.max(side, 1)
  return (
    <Panel title="Squared identities" actions={<Button variant="secondary" onClick={() => { setA(5); setB(3); setMode('sum') }}>Reset</Button>}>
      <div className="flex flex-wrap gap-2">
        <Button variant={mode === 'sum' ? 'primary' : 'secondary'} onClick={() => setMode('sum')}>(a + b)²</Button>
        <Button variant={mode === 'difference' ? 'primary' : 'secondary'} onClick={() => setMode('difference')}>(a − b)²</Button>
      </div>
      <SliderField label="Positive length a" value={left} min={0.5} max={8} onChange={setA} />
      <SliderField label="Positive length b" value={right} min={0.5} max={8} onChange={setB} />
      {mode === 'sum' ? (
        <svg viewBox="0 0 280 280" role="img" aria-label="Square divided into a squared, two rectangles ab and b squared" className="w-full max-w-md">
          <rect x="20" y="20" width={left * scale} height={left * scale} fill="var(--unknown-a)" />
          <rect x={20 + left * scale} y="20" width={right * scale} height={left * scale} fill="var(--relation)" />
          <rect x="20" y={20 + left * scale} width={left * scale} height={right * scale} fill="var(--unknown-b)" />
          <rect x={20 + left * scale} y={20 + left * scale} width={right * scale} height={right * scale} fill="var(--derived)" />
        </svg>
      ) : (
        <svg viewBox="0 0 280 200" role="img" aria-label="Square of side a minus b. Negative lengths are not drawn." className="w-full max-w-md">
          <rect x="20" y="20" width={side * scale} height={side * scale} fill="var(--derived)" />
          <text x="20" y="190" fontSize="14" fill="currentColor">Side a − b = {side.toFixed(2)}. The picture assumes a and b are positive and uses the larger as a.</text>
        </svg>
      )}
      <p>
        {mode === 'sum' ? (
          <MathText latex={`(a+b)^2 = a^2 + 2ab + b^2 = ${(left * left + 2 * left * right + right * right).toFixed(2)}`} />
        ) : (
          <MathText latex={`(a-b)^2 = a^2 - 2ab + b^2 = ${(side * side).toFixed(2)}`} />
        )}
      </p>
      <p>The four regions of the sum square are a², ab, ab and b². The difference of squares is shown only for positive lengths; a negative number is not a geometric length.</p>
    </Panel>
  )
}

const IDENTITY_STEPS = [
  { title: 'Write both squares', latex: '(a+b)^2 = a^2 + 2ab + b^2', text: 'The cross term is positive because both lengths are added.' },
  { title: 'Write the difference square', latex: '(a-b)^2 = a^2 - 2ab + b^2', text: 'The cross term changes sign because one length is subtracted.' },
  { title: 'Subtract', latex: '(a+b)^2 - (a-b)^2 = 4ab', text: 'The squares a² and b² cancel. The cross terms 2ab and −(−2ab) make 4ab.' },
  { title: 'Rearrange', latex: '(a-b)^2 = (a+b)^2 - 4ab', text: 'This is an identity. It becomes a method when a + b and ab are known.' },
  { title: 'Substitute the data', latex: '(a-b)^2 = S^2 - 4P', text: 'The known sum and product determine the square of the difference.' },
]

export function IdentityComparison() {
  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(false)
  useEffect(() => {
    if (!playing) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return
    const timer = window.setInterval(() => setStep((current) => (current + 1) % IDENTITY_STEPS.length), 1800)
    return () => window.clearInterval(timer)
  }, [playing])
  const current = IDENTITY_STEPS[step] ?? IDENTITY_STEPS[0]
  return (
    <Panel title="Comparing the squared identities" actions={<Button variant="secondary" onClick={() => { setStep(0); setPlaying(false) }}>Reset</Button>}>
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" onClick={() => setStep((currentStep) => (currentStep + IDENTITY_STEPS.length - 1) % IDENTITY_STEPS.length)}>Previous step</Button>
        <Button variant="secondary" onClick={() => setStep((currentStep) => (currentStep + 1) % IDENTITY_STEPS.length)}>Next step</Button>
        <Button onClick={() => setPlaying((value) => !value)}>{playing ? 'Pause' : 'Replay'}</Button>
      </div>
      <article className="rounded-xl border border-line p-4">
        <h4 className="font-semibold">{current?.title}</h4>
        {current ? <MathText display latex={current.latex} /> : null}
        <p>{current?.text}</p>
      </article>
      <ol className="list-decimal space-y-2 pl-5 text-sm">
        {IDENTITY_STEPS.map((item, index) => (
          <li key={item.title} className={index === step ? 'font-semibold' : undefined}>
            {item.title}: {item.text}
          </li>
        ))}
      </ol>
      <p>The written steps are the proof. The controls only choose which line is emphasised.</p>
    </Panel>
  )
}

export function DirectSolutionExplorer() {
  const [sum, setSum] = useState(11)
  const [product, setProduct] = useState(24)
  const [guided, setGuided] = useState(true)
  const [step, setStep] = useState(0)
  const solution = useMemo(() => solveSumProduct(rationalFrom(sum), rationalFrom(product)), [product, sum])
  const lines = [
    `S = ${solution.sum.toLatex()} and P = ${solution.product.toLatex()}`,
    `D = S^2 - 4P = ${solution.discriminant.toLatex()}`,
    solution.classification === 'non-real'
      ? `D < 0, so |a-b| is not real. The solutions are ${solution.exactLatex}.`
      : `|a-b| = \\sqrt{D} = ${solution.absoluteDifference.toLatex()}`,
    `\\text{midpoint} = S/2 = ${solution.midpoint.toLatex()}`,
    `a,b = ${solution.exactLatex}`,
    `\\text{Classification: } ${solution.classification},\\ ${solution.kind}.`,
  ]
  const visible = guided ? lines.slice(0, step + 1) : lines
  return (
    <Panel title="Direct solution" actions={<Button variant="secondary" onClick={() => { setSum(11); setProduct(24); setStep(0) }}>Reset to 11 and 24</Button>}>
      <div className="grid gap-3 sm:grid-cols-2">
        <NumberField label="Sum, S" value={sum} step={1} onChange={setSum} />
        <NumberField label="Product, P" value={product} step={1} onChange={setProduct} />
      </div>
      <label className="flex min-h-11 items-center gap-2 text-sm">
        <input type="checkbox" checked={guided} onChange={(event) => setGuided(event.target.checked)} />
        Guided calculation
      </label>
      {guided ? <Button onClick={() => setStep((current) => Math.min(lines.length - 1, current + 1))}>Next calculation</Button> : null}
      <div className="space-y-2">
        {visible.map((line) => <MathText key={line} display latex={line} />)}
      </div>
      <p>
        Approximate values: {solution.approximate.larger.real.toFixed(4)}
        {solution.approximate.larger.imag ? ` + ${solution.approximate.larger.imag.toFixed(4)}i` : ''} and {solution.approximate.smaller.real.toFixed(4)}
        {solution.approximate.smaller.imag ? ` + ${solution.approximate.smaller.imag.toFixed(4)}i` : ''}.
      </p>
    </Panel>
  )
}

export function DiscriminantLab() {
  const [sum, setSum] = useState(11)
  const [product, setProduct] = useState(24)
  const solution = useMemo(() => solveSumProduct(rationalFrom(sum), rationalFrom(product)), [product, sum])
  const points = sampleCurve((x) => x * x - sum * x + product, sum / 2 - 8, sum / 2 + 8)
  const finite = points.map((point) => point.y).filter(Number.isFinite)
  return (
    <Panel title="Discriminant laboratory" actions={<Button variant="secondary" onClick={() => { setSum(11); setProduct(24) }}>Reset</Button>}>
      <div className="grid gap-3 sm:grid-cols-2">
        <NumberField label="Sum, S" value={sum} step={1} onChange={setSum} />
        <NumberField label="Product, P" value={product} step={1} onChange={setProduct} />
      </div>
      <p><MathText latex={`D = ${solution.discriminant.toLatex()}`} />. Sign: {solution.discriminant.sign() > 0 ? 'positive' : solution.discriminant.sign() < 0 ? 'negative' : 'zero'}.</p>
      <StatusPill ok={solution.classification !== 'non-real'}>
        {solution.classification === 'two-distinct-real'
          ? 'Two distinct real values'
          : solution.classification === 'repeated-real'
            ? 'One repeated real value'
            : 'No real values'}
      </StatusPill>
      <p>{solution.perfectSquareDiscriminant ? 'The discriminant is a perfect square in the rational sense, so the solutions are rational.' : 'The solutions are not both rational.'} Exact form: <MathText latex={solution.exactLatex} />.</p>
      {solution.classification !== 'non-real' ? (
        <NumberLine
          label="The real solutions"
          points={[
            { value: solution.approximate.smaller.real, label: 'smaller', color: 'var(--unknown-b)' },
            { value: solution.approximate.larger.real, label: 'larger', color: 'var(--unknown-a)' },
          ]}
        />
      ) : null}
      <FunctionPlot
        xMin={sum / 2 - 8}
        xMax={sum / 2 + 8}
        yMin={Math.min(-4, ...finite)}
        yMax={Math.max(4, ...finite)}
        series={[{ id: 'quadratic', label: 'y = x² − Sx + P', color: 'var(--derived)', points }]}
        markers={solution.classification === 'non-real' ? [] : [
          { x: solution.approximate.smaller.real, y: 0, label: 'root', color: 'var(--unknown-b)' },
          { x: solution.approximate.larger.real, y: 0, label: 'root', color: 'var(--unknown-a)' },
        ]}
        label="Associated quadratic graph"
        summary={`Discriminant ${solution.discriminant.toString()} gives ${solution.classification}.`}
      />
    </Panel>
  )
}

export function ParameterSpace() {
  const [sum, setSum] = useState(11)
  const [product, setProduct] = useState(24)
  const boundary = sampleCurve((value) => (value * value) / 4, -12, 12, 80)
  const solution = solveSumProduct(rationalFrom(sum), rationalFrom(product))
  return (
    <Panel title="Discriminant parameter space" actions={<Button variant="secondary" onClick={() => { setSum(11); setProduct(24) }}>Reset</Button>}>
      <p>The boundary is <MathText latex="P = S^2/4" />. Below it, D is positive. On it, D is zero. Above it, D is negative.</p>
      <FunctionPlot
        xMin={-12}
        xMax={12}
        yMin={-20}
        yMax={40}
        series={[{ id: 'boundary', label: 'P = S²/4', color: 'var(--relation)', points: boundary }]}
        markers={[{ x: sum, y: product, label: 'selected', color: 'var(--derived)' }]}
        onPick={(x, y) => { setSum(Math.round(x)); setProduct(Math.round(y)) }}
        label="Parameter space of sum and product"
        summary={`Selected sum ${sum} and product ${product} lie in the region “${solution.classification}”.`}
      />
      <div className="grid gap-3 sm:grid-cols-2">
        <NumberField label="Sum, S" value={sum} step={1} onChange={setSum} />
        <NumberField label="Product, P" value={product} step={1} onChange={setProduct} />
      </div>
      <p>This selection is classified as {solution.classification.replaceAll('-', ' ')}.</p>
    </Panel>
  )
}

const CLASS_EXAMPLES = [
  { value: '8', answer: 'integer' },
  { value: '-3/4', answer: 'rational' },
  { value: '√2', answer: 'irrational' },
  { value: '3 + 2i', answer: 'complex' },
  { value: 'π is not used here; 0.5', answer: 'rational' },
]

export function NumberClassificationExplorer() {
  const [index, setIndex] = useState(0)
  const [choice, setChoice] = useState('')
  const [feedback, setFeedback] = useState('')
  const example = CLASS_EXAMPLES[index % CLASS_EXAMPLES.length] ?? CLASS_EXAMPLES[0]
  return (
    <Panel title="Nested number sets" actions={<Button variant="secondary" onClick={() => { setIndex(0); setChoice(''); setFeedback('') }}>Reset</Button>}>
      <svg viewBox="0 0 420 260" role="img" aria-label="Nested sets: integers inside rationals inside reals inside complex numbers" className="w-full">
        <ellipse cx="210" cy="130" rx="200" ry="110" fill="none" stroke="var(--derived)" strokeWidth="2" />
        <ellipse cx="200" cy="140" rx="145" ry="80" fill="none" stroke="var(--unknown-a)" strokeWidth="2" />
        <ellipse cx="190" cy="150" rx="95" ry="50" fill="none" stroke="var(--unknown-b)" strokeWidth="2" />
        <ellipse cx="180" cy="158" rx="48" ry="26" fill="none" stroke="var(--relation)" strokeWidth="2" />
        <text x="300" y="40" fontSize="13" fill="currentColor">complex</text>
        <text x="250" y="80" fontSize="13" fill="currentColor">real</text>
        <text x="210" y="120" fontSize="13" fill="currentColor">rational</text>
        <text x="158" y="162" fontSize="13" fill="currentColor">integer</text>
      </svg>
      <p>Every integer is rational, every rational is real, and every real is complex. The inclusions are proper: each outer set contains numbers the inner set does not.</p>
      <p>Classify this example: <strong>{example?.value}</strong></p>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Number classification">
        {['integer', 'rational', 'irrational', 'complex'].map((option) => (
          <Button key={option} variant={choice === option ? 'primary' : 'secondary'} onClick={() => setChoice(option)}>{option}</Button>
        ))}
      </div>
      <Button onClick={() => setFeedback(choice === example?.answer ? 'That is the closest set named here.' : `Look again. The intended classification is ${example?.answer}.`)}>Check</Button>
      <Button variant="secondary" onClick={() => { setIndex((current) => current + 1); setChoice(''); setFeedback('') }}>Another example</Button>
      {feedback ? <p role="status">{feedback}</p> : null}
    </Panel>
  )
}

export function ComplexPlaneExplorer() {
  const [real, setReal] = useState(3)
  const [imag, setImag] = useState(2)
  return (
    <Panel title="Complex plane" actions={<Button variant="secondary" onClick={() => { setReal(3); setImag(2) }}>Reset</Button>}>
      <p>This extension is separate from the essential GCSE work. For a negative discriminant the solutions are conjugates.</p>
      <SliderField label="Real part" value={real} min={-8} max={8} step={0.5} onChange={setReal} />
      <SliderField label="Imaginary part" value={imag} min={-8} max={8} step={0.5} onChange={setImag} />
      <FunctionPlot
        xMin={-8}
        xMax={8}
        yMin={-8}
        yMax={8}
        series={[]}
        markers={[
          { x: real, y: imag, label: `${real} + ${imag}i`, color: 'var(--unknown-a)' },
          { x: real, y: -imag, label: `${real} − ${imag}i`, color: 'var(--unknown-b)' },
        ]}
        label="Complex plane showing a conjugate pair"
        summary={`The points are ${real} + ${imag}i and ${real} − ${imag}i. Their sum is ${2 * real} and their product is ${real * real + imag * imag}.`}
      />
      <p>
        <MathText latex={`i^2 = -1`} />. The product of the conjugates is {real * real + imag * imag}, which is real.
      </p>
    </Panel>
  )
}

export function QuadraticGraphExplorer() {
  const [sum, setSum] = useState(11)
  const [product, setProduct] = useState(24)
  const solution = useMemo(() => solveSumProduct(rationalFrom(sum), rationalFrom(product)), [product, sum])
  const points = sampleCurve((x) => x * x - sum * x + product, -2, 14)
  const finite = points.map((point) => point.y).filter(Number.isFinite)
  const axis = sum / 2
  const height = -solution.discriminant.toNumber() / 4
  return (
    <Panel title="Quadratic graph" actions={<Button variant="secondary" onClick={() => { setSum(11); setProduct(24) }}>Reset</Button>}>
      <div className="grid gap-3 sm:grid-cols-2">
        <NumberField label="Sum of roots, S" value={sum} step={1} onChange={setSum} />
        <NumberField label="Product of roots, P" value={product} step={1} onChange={setProduct} />
      </div>
      <p>Axis of symmetry <MathText latex={`x = S/2 = ${axis}`} />. Turning-point height <MathText latex={`-D/4 = ${Number.isFinite(height) ? height.toFixed(3) : 'not available'}`} />.</p>
      <FunctionPlot
        xMin={-2}
        xMax={14}
        yMin={Math.min(-10, ...finite)}
        yMax={Math.max(10, ...finite)}
        series={[{ id: 'y', label: 'y = x² − Sx + P', color: 'var(--derived)', points }]}
        markers={[
          ...(solution.classification === 'non-real' ? [] : [
            { x: solution.approximate.smaller.real, y: 0, label: 'smaller root', color: 'var(--unknown-b)' },
            { x: solution.approximate.larger.real, y: 0, label: 'larger root', color: 'var(--unknown-a)' },
          ]),
          { x: axis, y: Number.isFinite(height) ? height : 0, label: 'turning point', color: 'var(--relation)' },
        ]}
        label="Graph of the monic quadratic with the given sum and product of roots"
        summary={`Axis ${axis}. ${solution.classification}. Exact roots ${solution.larger.toLatex()} and ${solution.smaller.toLatex()}.`}
      />
    </Panel>
  )
}

const SQUARE_STEPS = [
  'Start with x^2 + bx + c = 0.',
  'Move the constant: x^2 + bx = -c.',
  'Add (b/2)^2 to both sides so the left side is a square.',
  'Write (x + b/2)^2 = (b/2)^2 - c.',
  'Take square roots and rearrange to the quadratic formula for A = 1.',
]

export function CompletingSquareModel() {
  const [b, setB] = useState(-11)
  const [c, setC] = useState(24)
  const [step, setStep] = useState(0)
  const half = b / 2
  const right = half * half - c
  const lines = [
    `x^2 ${b >= 0 ? '+' : ''}${b}x + ${c} = 0`,
    `x^2 ${b >= 0 ? '+' : ''}${b}x = ${-c}`,
    `x^2 ${b >= 0 ? '+' : ''}${b}x + ${half * half} = ${-c} + ${half * half}`,
    `(x + ${half})^2 = ${right}`,
    right < 0 ? 'The right side is negative, so there is no real square root.' : `x + ${half} = \\pm \\sqrt{${right}}`,
  ]
  return (
    <Panel title="Completing the square" actions={<Button variant="secondary" onClick={() => { setB(-11); setC(24); setStep(0) }}>Reset</Button>}>
      <SliderField label="Coefficient of x" value={b} min={-20} max={20} step={1} onChange={setB} />
      <NumberField label="Constant term" value={c} step={1} onChange={setC} />
      <div className="flex gap-2">
        <Button variant="secondary" onClick={() => setStep((current) => Math.max(0, current - 1))}>Previous</Button>
        <Button onClick={() => setStep((current) => Math.min(lines.length - 1, current + 1))}>Next</Button>
      </div>
      <ol className="list-decimal space-y-2 pl-5">
        {SQUARE_STEPS.map((item, index) => <li key={item} className={index === step ? 'font-semibold' : undefined}>{item}</li>)}
      </ol>
      <MathText display latex={lines[step] ?? lines[0] ?? ''} />
      <p>The symbolic move is the same for every monic quadratic. The numbers only specialise the identity.</p>
    </Panel>
  )
}
