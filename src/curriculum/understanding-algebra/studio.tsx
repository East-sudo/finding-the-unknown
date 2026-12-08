import { useMemo, useState, type ReactNode } from 'react'
import { gcd } from '../../engine/arithmetic/integer.ts'
import { gradeQuestion } from '../../engine/assessment/grade.ts'
import type { Question } from '../../types/question.ts'
import { Button, FieldNote, NumberField, SliderField } from '../../components/common/Controls.tsx'
import { Panel } from '../../components/visualisations/Plots.tsx'

function HintBlock({ hints }: { hints: readonly string[] }) {
  const [shown, setShown] = useState(0)
  return (
    <div className="flex flex-col gap-2">
      <Button type="button" variant="secondary" onClick={() => setShown((current) => Math.min(hints.length, current + 1))} disabled={shown >= hints.length}>
        Activity hint {Math.min(hints.length, shown + 1)}
      </Button>
      {shown > 0 ? <div className="rounded-xl bg-muted p-3 text-sm">{hints.slice(0, shown).map((hint) => <p key={hint}>{hint}</p>)}</div> : null}
    </div>
  )
}

function Reset({ onReset }: { onReset: () => void }) {
  return <Button type="button" variant="ghost" onClick={onReset}>Reset</Button>
}

export function ReverseMachine() {
  const [start, setStart] = useState(7)
  const [add, setAdd] = useState(4)
  const [times, setTimes] = useState(3)
  const [hidden, setHidden] = useState(false)
  const [guess, setGuess] = useState('')
  const result = start + add
  const output = result * times
  const recovered = output / times - add
  const square = start * start
  return (
    <div className="flex flex-col gap-4">
      <p>Add a number, then multiply. Reverse the operations in the opposite order.</p>
      <NumberField label="Starting number" value={start} min={-20} max={20} step={1} onChange={setStart} />
      <NumberField label="Add this" value={add} min={-20} max={20} step={1} onChange={setAdd} />
      <NumberField label="Then multiply by" value={times} min={-8} max={8} step={1} onChange={setTimes} />
      <p>Result: <strong>{times === 0 ? 'Multiplication by zero cannot be reversed.' : output}</strong></p>
      {times !== 0 ? <p>Reversing — divide by {times}, then subtract {add} — returns <strong>{recovered}</strong>.</p> : null}
      <p>Squaring {start} gives {square}. Both {start} and {start === 0 ? 0 : -start} square to that value when the result is positive, so a square root is not always unique.</p>
      <Button type="button" onClick={() => setHidden(true)}>Hide the start and give a challenge</Button>
      {hidden && times !== 0 ? (
        <label className="text-sm font-semibold">The output is {output}. What was the start?
          <input className="mt-1 min-h-11 w-full rounded-lg border border-line px-3" value={guess} onChange={(event) => setGuess(event.target.value)} />
        </label>
      ) : null}
      {hidden && guess !== '' ? <p role="status">{Number(guess) === start ? 'The original number has been recovered.' : 'Undo the last operation first.'}</p> : null}
      <FieldNote>Division by zero is undefined, so a multiplication by zero has no inverse.</FieldNote>
      <Reset onReset={() => { setStart(7); setAdd(4); setTimes(3); setHidden(false); setGuess('') }} />
    </div>
  )
}

export function EquivalenceExplorer() {
  const [x, setX] = useState(4)
  const [prediction, setPrediction] = useState('')
  const left = 3 * (x + 2)
  const right = 3 * x + 6
  return (
    <div className="flex flex-col gap-4">
      <p>Compare 3(x + 2) and 3x + 6. Agreement at a few values is evidence, not a proof.</p>
      <label className="text-sm font-semibold">Before moving the control, predict whether the two expressions agree.
        <input className="mt-1 min-h-11 w-full rounded-lg border border-line px-3" value={prediction} onChange={(event) => setPrediction(event.target.value)} />
      </label>
      <SliderField label="Value of x" value={x} min={-8} max={12} step={1} onChange={setX} />
      <p role="status">3({x} + 2) = {left}. 3({x}) + 6 = {right}. {left === right ? 'They agree for this value.' : 'They disagree, so they are not equivalent.'}</p>
      {prediction ? <FieldNote>Your prediction is kept beside the live values so you can compare it.</FieldNote> : null}
      <Reset onReset={() => { setX(4); setPrediction('') }} />
    </div>
  )
}

export function ExpansionWorkspace() {
  const tasks = [
    { label: '3(x + 4)', x: '3', constant: '12' },
    { label: '5(2x − 3)', x: '10', constant: '-15' },
    { label: '2x(x + 6)', x: '2x^2', constant: '12x' },
    { label: '−4(x − 2)', x: '-4', constant: '8' },
  ]
  const [index, setIndex] = useState(0)
  const [first, setFirst] = useState('')
  const [second, setSecond] = useState('')
  const task = tasks[index] ?? tasks[0]
  const both = first.replace(/\s/g, '') === task.x && second.replace(/\s/g, '') === task.constant
  const onlyOne = (first !== '' && second === '') || (first === '' && second !== '')
  return (
    <div className="flex flex-col gap-4">
      <p>Build each term of {task.label} separately. The outside factor meets every term inside the bracket.</p>
      <div className="flex flex-wrap gap-2">
        {tasks.map((item, itemIndex) => (
          <Button key={item.label} type="button" variant={itemIndex === index ? 'primary' : 'secondary'} onClick={() => { setIndex(itemIndex); setFirst(''); setSecond('') }}>{item.label}</Button>
        ))}
      </div>
      <label className="text-sm font-semibold">First resulting term<input className="mt-1 min-h-11 w-full rounded-lg border border-line px-3" value={first} onChange={(event) => setFirst(event.target.value)} /></label>
      <label className="text-sm font-semibold">Second resulting term<input className="mt-1 min-h-11 w-full rounded-lg border border-line px-3" value={second} onChange={(event) => setSecond(event.target.value)} /></label>
      {onlyOne ? <p role="status">Only one term has been written. Distribution has to reach every term inside the bracket.</p> : null}
      {first !== '' && second !== '' ? <p role="status">{both ? 'Both terms match the expansion.' : 'Check the sign and whether the outside factor was used on both terms.'}</p> : null}
      <Reset onReset={() => { setIndex(0); setFirst(''); setSecond('') }} />
    </div>
  )
}

export function ReversePuzzle() {
  const [factor, setFactor] = useState(6)
  const [inside, setInside] = useState(2)
  const expanded = `${factor}x + ${factor * inside}`
  const [rebuild, setRebuild] = useState('')
  const target = `${factor}x+${factor * inside}`
  return (
    <div className="flex flex-col gap-4">
      <p>Choose a common factor. The display divides each term by that factor and leaves the bracket.</p>
      <NumberField label="Common factor" value={factor} min={1} max={12} step={1} onChange={setFactor} />
      <NumberField label="Constant inside the bracket" value={inside} min={-12} max={12} step={1} onChange={setInside} />
      <p>Factorised form: {factor}(x + {inside}). Expanding it returns {expanded}.</p>
      <label className="text-sm font-semibold">Rebuild the expanded expression without spaces, such as 6x+12
        <input className="mt-1 min-h-11 w-full rounded-lg border border-line px-3" value={rebuild} onChange={(event) => setRebuild(event.target.value)} />
      </label>
      {rebuild ? <p role="status">{rebuild.replace(/\s/g, '') === target ? 'The expansion matches.' : `Expanding gives ${expanded}.`}</p> : null}
      <Reset onReset={() => { setFactor(6); setInside(2); setRebuild('') }} />
    </div>
  )
}

export function CompleteFactorChecker() {
  const options = [
    { id: '2', text: '2(3x + 6)', complete: false },
    { id: '3', text: '3(2x + 4)', complete: false },
    { id: '6', text: '6(x + 2)', complete: true },
  ]
  const [picked, setPicked] = useState('')
  const selected = options.find((option) => option.id === picked)
  return (
    <div className="flex flex-col gap-4">
      <p>All three expressions equal 6x + 12. Decide which one has extracted the highest common numerical factor.</p>
      {options.map((option) => (
        <Button key={option.id} type="button" variant={picked === option.id ? 'primary' : 'secondary'} onClick={() => setPicked(option.id)}>{option.text}</Button>
      ))}
      {selected ? <p role="status">{selected.complete ? 'This is equivalent and the highest common factor has been extracted.' : 'This is equivalent, but a common factor remains inside the bracket.'}</p> : null}
      <Reset onReset={() => setPicked('')} />
    </div>
  )
}

export function PowerComparison() {
  const [a, setA] = useState(8)
  const [b, setB] = useState(12)
  const [m, setM] = useState(2)
  const [n, setN] = useState(1)
  const [guess, setGuess] = useState('')
  const numerical = gcd(BigInt(Math.abs(a)), BigInt(Math.abs(b)))
  const power = Math.min(m, n)
  const expected = `${numerical}x^${power}`
  return (
    <div className="flex flex-col gap-4">
      <p>The numerical factor is the highest common factor of the coefficients. The power is the lower exponent.</p>
      <NumberField label="First coefficient" value={a} min={1} max={36} step={1} onChange={setA} />
      <NumberField label="Second coefficient" value={b} min={1} max={36} step={1} onChange={setB} />
      <NumberField label="Exponent of the first term" value={m} min={0} max={6} step={1} onChange={setM} />
      <NumberField label="Exponent of the second term" value={n} min={0} max={6} step={1} onChange={setN} />
      <p>Shared numerical factor {numerical.toString()}. Shared power x^{power}. Common factor {expected}.</p>
      <label className="text-sm font-semibold">Predict the common factor, written like 4x^1
        <input className="mt-1 min-h-11 w-full rounded-lg border border-line px-3" value={guess} onChange={(event) => setGuess(event.target.value)} />
      </label>
      {guess ? <p role="status">{guess.replace(/\s/g, '') === expected ? 'That is the highest common algebraic factor.' : `The calculation gives ${expected}.`}</p> : null}
      <Reset onReset={() => { setA(8); setB(12); setM(2); setN(1); setGuess('') }} />
    </div>
  )
}

function checker(prompt: string, target: string, mode: NonNullable<Question['expression']>['mode']): Question {
  return { id: 'studio-check', concept: 'common-factors', difficulty: 'gcse', competency: 'algebra', format: 'expression', prompt, marks: 1, expression: { target, mode }, hints: ['Look at the structure.', 'Compare coefficients.', 'Expand your proposal.', 'Check the required form.'], solution: target }
}

export function SymbolicChecker() {
  const [input, setInput] = useState('')
  const [steps, setSteps] = useState(false)
  const question = checker('Factorise 6x + 12 completely.', '6x+12', 'common-factor')
  const result = input.trim() ? gradeQuestion(question, input) : null
  return (
    <div className="flex flex-col gap-4">
      <p>Enter a factorisation of 6x + 12. The checker separates an incorrect expression, an equivalent but incomplete factorisation, and a complete common-factor form.</p>
      <label className="text-sm font-semibold">Proposed factorisation
        <input className="mt-1 min-h-11 w-full rounded-lg border border-line px-3" value={input} onChange={(event) => setInput(event.target.value)} />
      </label>
      {result ? <p role="status">{result.message}</p> : null}
      <Button type="button" variant="secondary" onClick={() => setSteps(true)}>Show the expansion check</Button>
      {steps ? <p>6(x + 2) = 6x + 12. A smaller outside factor leaves a common factor inside.</p> : null}
      <Reset onReset={() => { setInput(''); setSteps(false) }} />
    </div>
  )
}

export function DimensionExplorer() {
  const [x, setX] = useState(5)
  const [guess, setGuess] = useState('')
  return (
    <div className="flex flex-col gap-4">
      <p>x is a length. 2x repeats that length. x² is an area. 2x² repeats the area. They are different kinds of quantity.</p>
      <SliderField label="Length x" value={x} min={1} max={12} step={1} onChange={setX} />
      <svg viewBox="0 0 220 90" className="h-28 w-full max-w-md" role="img" aria-label={`Length ${x}, repeated length ${2 * x}, and area ${x * x}`}>
        <rect x="8" y="30" width={Math.min(12 * x, 80)} height="12" className="fill-unknown-a" />
        <rect x="110" y="30" width={Math.min(6 * x, 90)} height="12" className="fill-unknown-b" />
        <rect x="8" y="58" width={Math.min(8 * x, 70)} height={Math.min(8 * x, 28)} className="fill-relationship" />
      </svg>
      <p>Length {x}. Repeated length {2 * x}. Area {x * x}. Repeated area {2 * x * x}. Sum x + 2 = {x + 2}.</p>
      <label className="text-sm font-semibold">Predict x² before looking at the area number
        <input className="mt-1 min-h-11 w-full rounded-lg border border-line px-3" value={guess} onChange={(event) => setGuess(event.target.value)} />
      </label>
      {guess ? <p role="status">{Number(guess) === x * x ? 'That matches the area.' : `The area is ${x * x}.`}</p> : null}
      <Reset onReset={() => { setX(5); setGuess('') }} />
    </div>
  )
}

export function TileLaboratory() {
  const [counts, setCounts] = useState({ unit: 0, x: 0, square: 0, negative: 0 })
  function add(key: keyof typeof counts) {
    setCounts((current) => ({ ...current, [key]: current[key] + 1 }))
  }
  const paired = Math.min(counts.unit, counts.negative)
  const units = counts.unit - paired
  const negatives = counts.negative - paired
  return (
    <div className="flex flex-col gap-4">
      <p>Build an expression with unit, x and x² tiles. A positive unit and a negative unit form a zero pair. Negative tiles are signed quantities, not negative lengths.</p>
      <div className="flex flex-wrap gap-2">
        <Button type="button" onClick={() => add('unit')}>Add unit</Button>
        <Button type="button" onClick={() => add('x')}>Add x</Button>
        <Button type="button" onClick={() => add('square')}>Add x²</Button>
        <Button type="button" variant="secondary" onClick={() => add('negative')}>Add negative unit</Button>
      </div>
      <p role="status">{counts.square} x² + {counts.x} x + {units - negatives} after removing {paired} zero pair{paired === 1 ? '' : 's'}.</p>
      <Reset onReset={() => setCounts({ unit: 0, x: 0, square: 0, negative: 0 })} />
    </div>
  )
}

export function BracketGrid() {
  const [a, setA] = useState(2)
  const [b, setB] = useState(3)
  const [guess, setGuess] = useState('')
  const middle = a + b
  return (
    <div className="flex flex-col gap-4">
      <p>(x + {a})(x + {b}) makes four products. Like terms in the middle are combined.</p>
      <SliderField label="First bracket constant" value={a} min={-8} max={8} step={1} onChange={setA} />
      <SliderField label="Second bracket constant" value={b} min={-8} max={8} step={1} onChange={setB} />
      <table className="w-full max-w-md border-collapse text-sm">
        <caption className="pb-2 text-left">Multiplication grid</caption>
        <thead><tr><th /><th>x</th><th>{b}</th></tr></thead>
        <tbody>
          <tr><th>x</th><td>x²</td><td>{b}x</td></tr>
          <tr><th>{a}</th><td>{a}x</td><td>{a * b}</td></tr>
        </tbody>
      </table>
      <p>x² + ({middle})x + {a * b}</p>
      <label className="text-sm font-semibold">Predict the coefficient of x
        <input className="mt-1 min-h-11 w-full rounded-lg border border-line px-3" value={guess} onChange={(event) => setGuess(event.target.value)} />
      </label>
      {guess ? <p role="status">{Number(guess) === middle ? 'The middle coefficient is the sum of the bracket constants.' : `The sum is ${middle}.`}</p> : null}
      <Reset onReset={() => { setA(2); setB(3); setGuess('') }} />
    </div>
  )
}

export function QuadraticConstruction() {
  const [a, setA] = useState(3)
  const [b, setB] = useState(8)
  const [guess, setGuess] = useState('')
  return (
    <div className="flex flex-col gap-4">
      <p>Adjust the bracket constants. Their sum is the middle coefficient and their product is the constant term.</p>
      <NumberField label="a" value={a} min={-12} max={12} step={1} onChange={setA} />
      <NumberField label="b" value={b} min={-12} max={12} step={1} onChange={setB} />
      <p>Sum {a + b}. Product {a * b}. Expression x² + ({a + b})x + {a * b}.</p>
      <label className="text-sm font-semibold">Predict the product ab
        <input className="mt-1 min-h-11 w-full rounded-lg border border-line px-3" value={guess} onChange={(event) => setGuess(event.target.value)} />
      </label>
      {guess ? <p role="status">{Number(guess) === a * b ? 'That is the constant term.' : `The product is ${a * b}.`}</p> : null}
      <Reset onReset={() => { setA(3); setB(8); setGuess('') }} />
    </div>
  )
}

export function PerfectSquareVisual() {
  const [a, setA] = useState(4)
  const [b, setB] = useState(3)
  const [negative, setNegative] = useState(false)
  const cross = 2 * a * b
  return (
    <div className="flex flex-col gap-4">
      <p>(a + b)² is a² + 2ab + b². The two cross-products are why a² + b² is not enough.</p>
      <NumberField label="a" value={a} min={1} max={9} step={1} onChange={setA} />
      <NumberField label="b" value={b} min={1} max={9} step={1} onChange={setB} />
      <Button type="button" variant="secondary" onClick={() => setNegative((value) => !value)}>{negative ? 'Showing (a − b)²' : 'Showing (a + b)²'}</Button>
      <p>{negative ? `${a * a} − ${cross} + ${b * b} = ${a * a - cross + b * b}` : `${a * a} + ${cross} + ${b * b} = ${(a + b) * (a + b)}`}</p>
      <p>The missing piece in a² + b² is the cross-product {negative ? '−' : ''}2ab = {negative ? -cross : cross}.</p>
      <Reset onReset={() => { setA(4); setB(3); setNegative(false) }} />
    </div>
  )
}

export function DifferenceOfSquares() {
  const [a, setA] = useState(7)
  const [b, setB] = useState(3)
  const safeA = Math.max(a, b)
  const safeB = Math.min(a, b)
  const area = safeA * safeA - safeB * safeB
  const rectangle = (safeA - safeB) * (safeA + safeB)
  return (
    <div className="flex flex-col gap-4">
      <p>Remove a smaller square from a larger square. The remaining area rearranges into a rectangle of sides a − b and a + b when the lengths are positive.</p>
      <SliderField label="Larger side a" value={a} min={2} max={12} step={1} onChange={setA} />
      <SliderField label="Removed side b" value={b} min={1} max={11} step={1} onChange={setB} />
      <p role="status">a² − b² = {area}. (a − b)(a + b) = {rectangle}. The symbolic identity is a² − b² = (a − b)(a + b) for every number, including values that cannot be drawn as lengths.</p>
      <Reset onReset={() => { setA(7); setB(3) }} />
    </div>
  )
}

export function RectangleReconstruction() {
  const [left, setLeft] = useState(2)
  const [right, setRight] = useState(3)
  const sum = left + right
  const product = left * right
  return (
    <div className="flex flex-col gap-4">
      <p>The expanded expression is x² + {sum}x + {product}. Reconstruct the bracket constants.</p>
      <NumberField label="First constant" value={left} min={-9} max={9} step={1} onChange={setLeft} />
      <NumberField label="Second constant" value={right} min={-9} max={9} step={1} onChange={setRight} />
      <p role="status">The factors are (x + {left})(x + {right}). Expanding returns the displayed quadratic.</p>
      <Reset onReset={() => { setLeft(2); setRight(3) }} />
    </div>
  )
}

export function SignedTileExplorer() {
  const mistakes = [
    { id: 'square', text: 'Treating x² as 2x', fix: 'x² is x multiplied by x. 2x is x added to itself.' },
    { id: 'unlike', text: 'Adding x² and x', fix: 'They are different powers, so they stay as separate terms.' },
    { id: 'cross', text: 'Omitting a cross-product', fix: 'Each term in the first bracket meets each term in the second.' },
    { id: 'sign', text: 'A negative times a negative giving a negative', fix: 'A negative times a negative is positive.' },
    { id: 'square-bin', text: 'Writing (a + b)² as a² + b²', fix: 'The expansion also contains 2ab.' },
    { id: 'diff', text: 'Writing a² − b² as (a − b)²', fix: 'A difference of squares is (a − b)(a + b).' },
  ]
  const [picked, setPicked] = useState('')
  const item = mistakes.find((mistake) => mistake.id === picked)
  return (
    <div className="flex flex-col gap-3">
      <p>Choose a mistake and read the correction.</p>
      {mistakes.map((mistake) => (
        <Button key={mistake.id} type="button" variant={picked === mistake.id ? 'primary' : 'secondary'} onClick={() => setPicked(mistake.id)}>{mistake.text}</Button>
      ))}
      {item ? <p role="status">{item.fix}</p> : null}
      <Reset onReset={() => setPicked('')} />
    </div>
  )
}

export function SignedNumberLine() {
  const [left, setLeft] = useState(-4)
  const [right, setRight] = useState(7)
  return (
    <div className="flex flex-col gap-4">
      <p>Sign tells the direction. Absolute magnitude tells the size.</p>
      <SliderField label="First number" value={left} min={-12} max={12} step={1} onChange={setLeft} />
      <SliderField label="Second number" value={right} min={-12} max={12} step={1} onChange={setRight} />
      <p role="status">Sum {left + right}. Difference {left - right}. Absolute values {Math.abs(left)} and {Math.abs(right)}.</p>
      <Reset onReset={() => { setLeft(-4); setRight(7) }} />
    </div>
  )
}

export function MultiplicationPattern() {
  const [multiplier, setMultiplier] = useState(3)
  const [guess, setGuess] = useState('')
  const sequence = [-2, -1, 0, 1, 2].map((value) => ({ value, product: multiplier * value }))
  return (
    <div className="flex flex-col gap-4">
      <p>Keep the first factor fixed and decrease the second. The products continue the same step.</p>
      <NumberField label="Fixed factor" value={multiplier} min={-6} max={6} step={1} onChange={setMultiplier} />
      <ul>{sequence.map((item) => <li key={item.value}>{multiplier} × {item.value} = {item.product}</li>)}</ul>
      <label className="text-sm font-semibold">Predict {multiplier} × −3
        <input className="mt-1 min-h-11 w-full rounded-lg border border-line px-3" value={guess} onChange={(event) => setGuess(event.target.value)} />
      </label>
      {guess ? <p role="status">{Number(guess) === multiplier * -3 ? 'The pattern continues.' : `The product is ${multiplier * -3}.`}</p> : null}
      <FieldNote>The distributive law gives 3 × (0 − 1) = 0 − 3, so the sign change is a consequence of subtraction, not a separate table.</FieldNote>
      <Reset onReset={() => { setMultiplier(3); setGuess('') }} />
    </div>
  )
}

export function SameSignLab() {
  const [product, setProduct] = useState(24)
  const [sum, setSum] = useState(11)
  const [prediction, setPrediction] = useState('')
  const same = product > 0
  return (
    <div className="flex flex-col gap-4">
      <p>A positive product needs two numbers of the same sign. The sum then says whether that shared sign is positive or negative.</p>
      <NumberField label="Product" value={product} min={-40} max={40} step={1} onChange={setProduct} />
      <NumberField label="Sum" value={sum} min={-20} max={20} step={1} onChange={setSum} />
      <label className="text-sm font-semibold">Predict the signs before calculating
        <input className="mt-1 min-h-11 w-full rounded-lg border border-line px-3" value={prediction} onChange={(event) => setPrediction(event.target.value)} />
      </label>
      <p role="status">{same ? (sum > 0 ? 'Both numbers are positive.' : sum < 0 ? 'Both numbers are negative.' : 'Both are zero, or the pair is not real for a non-zero product.') : 'The product is not positive, so the numbers do not have the same sign.'}</p>
      <Reset onReset={() => { setProduct(24); setSum(11); setPrediction('') }} />
    </div>
  )
}

export function SignedMagnitude() {
  const [left, setLeft] = useState(-3)
  const [right, setRight] = useState(8)
  return (
    <div className="flex flex-col gap-4">
      <p>When the signs differ, the sum takes the sign of the number with the greater absolute magnitude.</p>
      <SliderField label="First number" value={left} min={-12} max={12} step={1} onChange={setLeft} />
      <SliderField label="Second number" value={right} min={-12} max={12} step={1} onChange={setRight} />
      <p role="status">Magnitudes {Math.abs(left)} and {Math.abs(right)}. Sum {left + right}, which has the sign of the larger magnitude.</p>
      <Reset onReset={() => { setLeft(-3); setRight(8) }} />
    </div>
  )
}

export function NegativePairs() {
  const pairs = [[-1, 24], [-2, 12], [-3, 8], [-4, 6], [1, -24], [2, -12], [3, -8], [4, -6]]
  const [picked, setPicked] = useState('')
  const pair = pairs.find((item) => `${item[0]},${item[1]}` === picked)
  return (
    <div className="flex flex-col gap-4">
      <p>Product −24 and sum 5. Choose a signed factor pair.</p>
      <div className="flex flex-wrap gap-2">
        {pairs.map((item) => (
          <Button key={`${item[0]}-${item[1]}`} type="button" variant="secondary" onClick={() => setPicked(`${item[0]},${item[1]}`)}>{item[0]} and {item[1]}</Button>
        ))}
      </div>
      {pair ? <p role="status">{pair[0] + pair[1] === 5 ? 'This pair multiplies to −24 and adds to 5.' : pair[0] * pair[1] === -24 ? 'The product is correct, but the sum is not 5. Compare the absolute values.' : 'Check both the product and the signs.'}</p> : null}
      <Reset onReset={() => setPicked('')} />
    </div>
  )
}

export function SignedQuadraticLab() {
  const forms = [
    { label: '(x + 3)(x + 8)', b: 11, c: 24 },
    { label: '(x − 3)(x − 8)', b: -11, c: 24 },
    { label: '(x − 3)(x + 8)', b: 5, c: -24 },
    { label: '(x + 3)(x − 8)', b: -5, c: -24 },
  ]
  const [index, setIndex] = useState(0)
  const [signB, setSignB] = useState('')
  const [signC, setSignC] = useState('')
  const form = forms[index] ?? forms[0]
  return (
    <div className="flex flex-col gap-4">
      <p>Predict the signs of the middle coefficient and the constant before the expansion is shown.</p>
      {forms.map((item, itemIndex) => (
        <Button key={item.label} type="button" variant={itemIndex === index ? 'primary' : 'secondary'} onClick={() => { setIndex(itemIndex); setSignB(''); setSignC('') }}>{item.label}</Button>
      ))}
      <label className="text-sm font-semibold">Sign of B<input className="mt-1 min-h-11 w-full rounded-lg border border-line px-3" value={signB} onChange={(event) => setSignB(event.target.value)} /></label>
      <label className="text-sm font-semibold">Sign of C<input className="mt-1 min-h-11 w-full rounded-lg border border-line px-3" value={signC} onChange={(event) => setSignC(event.target.value)} /></label>
      {signB && signC ? <p role="status">B = {form.b} and C = {form.c}. {((form.b > 0 ? 'positive' : 'negative') === signB.toLowerCase() && (form.c > 0 ? 'positive' : 'negative') === signC.toLowerCase()) ? 'Both sign predictions match.' : 'Compare your signs with the calculated coefficients.'}</p> : null}
      <Reset onReset={() => { setIndex(0); setSignB(''); setSignC('') }} />
    </div>
  )
}

export function ZeroCaseExplorer() {
  const [a, setA] = useState(0)
  const [b, setB] = useState(5)
  return (
    <div className="flex flex-col gap-4">
      <p>A product is zero only when at least one factor is zero. x² + 5x = x(x + 5) uses that structure.</p>
      <NumberField label="First factor" value={a} min={-8} max={8} step={1} onChange={setA} />
      <NumberField label="Second factor" value={b} min={-8} max={8} step={1} onChange={setB} />
      <p role="status">Product {a * b}. {a * b === 0 ? 'A factor is zero, so the product is zero.' : 'Neither factor is zero, so the product is not zero.'}</p>
      <Reset onReset={() => { setA(0); setB(5) }} />
    </div>
  )
}

export function SignErrorWorkspace() {
  const lines = [
    { id: '1', text: 'x² + 5x − 24 = (x + 3)(x − 8)', wrong: true, note: '3 and −8 multiply to −24, but they add to −5, not 5.' },
    { id: '2', text: 'x² − 16 = (x − 4)²', wrong: true, note: 'The squared difference expands to x² − 8x + 16. The difference of squares is (x − 4)(x + 4).' },
    { id: '3', text: 'x² + 5x = x(x + 5)', wrong: false, note: 'This extraction is complete.' },
  ]
  const [picked, setPicked] = useState('')
  const line = lines.find((item) => item.id === picked)
  return (
    <div className="flex flex-col gap-3">
      <p>Identify a line that is incorrect.</p>
      {lines.map((item) => <Button key={item.id} type="button" variant="secondary" onClick={() => setPicked(item.id)}>{item.text}</Button>)}
      {line ? <p role="status">{line.wrong ? line.note : 'This line is correct. Look again at the factor pairs.'}</p> : null}
      <Reset onReset={() => setPicked('')} />
    </div>
  )
}

export function NonMonicLab() {
  const [p, setP] = useState(3)
  const [q, setQ] = useState(1)
  const [r, setR] = useState(2)
  const [s, setS] = useState(3)
  const A = p * r
  const B = p * s + q * r
  const C = q * s
  return (
    <div className="flex flex-col gap-4">
      <p>({p}x + {q})({r}x + {s}) has leading coefficient pr, middle coefficient ps + qr, and constant qs.</p>
      <NumberField label="p" value={p} min={-6} max={6} step={1} onChange={setP} />
      <NumberField label="q" value={q} min={-8} max={8} step={1} onChange={setQ} />
      <NumberField label="r" value={r} min={-6} max={6} step={1} onChange={setR} />
      <NumberField label="s" value={s} min={-8} max={8} step={1} onChange={setS} />
      <p role="status">A = {A}, B = {B}, C = {C}. The two middle contributions are {p * s} and {q * r}.</p>
      <Reset onReset={() => { setP(3); setQ(1); setR(2); setS(3) }} />
    </div>
  )
}

export function AcRelationship() {
  const [p, setP] = useState(3)
  const [q, setQ] = useState(1)
  const [r, setR] = useState(2)
  const [s, setS] = useState(3)
  const left = p * s
  const right = q * r
  return (
    <div className="flex flex-col gap-4">
      <p>The middle contributions multiply to AC because (ps)(qr) = (pr)(qs).</p>
      <NumberField label="p" value={p} min={1} max={6} step={1} onChange={setP} />
      <NumberField label="q" value={q} min={-6} max={6} step={1} onChange={setQ} />
      <NumberField label="r" value={r} min={1} max={6} step={1} onChange={setR} />
      <NumberField label="s" value={s} min={-6} max={6} step={1} onChange={setS} />
      <p role="status">Middle contributions {left} and {right}. Their product {left * right}. AC = {p * r * q * s}.</p>
      <Reset onReset={() => { setP(3); setQ(1); setR(2); setS(3) }} />
    </div>
  )
}

export function AcWorkspace() {
  const [pair, setPair] = useState('')
  const [split, setSplit] = useState('')
  const [factors, setFactors] = useState('')
  return (
    <div className="flex flex-col gap-4">
      <p>Factorise 6x² + 11x + 3. AC = 18. Find the pair, split the middle term, then extract the common bracket.</p>
      <label className="text-sm font-semibold">Two numbers adding to 11 and multiplying to 18
        <input className="mt-1 min-h-11 w-full rounded-lg border border-line px-3" value={pair} onChange={(event) => setPair(event.target.value)} />
      </label>
      {pair ? <p role="status">{pair.replace(/\s/g, '') === '9,2' || pair.replace(/\s/g, '') === '2,9' ? 'That pair splits the middle term.' : 'The pair is 9 and 2.'}</p> : null}
      <label className="text-sm font-semibold">Split form
        <input className="mt-1 min-h-11 w-full rounded-lg border border-line px-3" value={split} onChange={(event) => setSplit(event.target.value)} />
      </label>
      {split ? <p role="status">{split.replace(/\s/g, '') === '6x^2+9x+2x+3' ? 'The grouping can now begin.' : 'One split is 6x² + 9x + 2x + 3.'}</p> : null}
      <label className="text-sm font-semibold">Factorised form
        <input className="mt-1 min-h-11 w-full rounded-lg border border-line px-3" value={factors} onChange={(event) => setFactors(event.target.value)} />
      </label>
      {factors ? <p role="status">{gradeQuestion(checker('Factorise.', '6x^2+11x+3', 'factorised-integer'), factors).message}</p> : null}
      <Reset onReset={() => { setPair(''); setSplit(''); setFactors('') }} />
    </div>
  )
}

export function GroupingWorkspace() {
  const [input, setInput] = useState('')
  const result = input.trim() ? gradeQuestion(checker('Factorise by grouping.', 'ax+2a+bx+2b', 'equivalent'), input) : null
  return (
    <div className="flex flex-col gap-4">
      <p>Group ax + 2a + bx + 2b. Either pair of groups is valid if the same bracket appears.</p>
      <label className="text-sm font-semibold">Factorised expression
        <input className="mt-1 min-h-11 w-full rounded-lg border border-line px-3" value={input} onChange={(event) => setInput(event.target.value)} />
      </label>
      {result ? <p role="status">{result.correct ? 'The expression matches (a + b)(x + 2), in either factor order.' : result.message}</p> : null}
      <FieldNote>a(x + 2) + b(x + 2) uses the bracket as the common factor.</FieldNote>
      <Reset onReset={() => setInput('')} />
    </div>
  )
}

export function FactorTree() {
  const [stage, setStage] = useState(0)
  const stages = ['3x² + 21x + 30', '3(x² + 7x + 10)', '3(x + 5)(x + 2)']
  return (
    <div className="flex flex-col gap-4">
      <p>Extract the common factor first, then factorise the quadratic that remains. Stopping after the first step is incomplete.</p>
      <p role="status">Current stage: {stages[stage]}</p>
      <Button type="button" onClick={() => setStage((value) => Math.min(2, value + 1))}>Next factorisation stage</Button>
      {stage === 1 ? <p>A common factor of 3 has been extracted. The quadratic still factorises.</p> : null}
      {stage === 2 ? <p>Both stages are complete over the integers.</p> : null}
      <Reset onReset={() => setStage(0)} />
    </div>
  )
}

export function IdentityClassifier() {
  const items = [
    { id: 'diff', text: '4x² − 49', kind: 'Difference of squares', answer: '(2x-7)(2x+7)' },
    { id: 'square', text: '9x² + 24x + 16', kind: 'Perfect square', answer: '(3x+4)^2' },
    { id: 'common', text: '4x² − 36', kind: 'Common factor, then a difference of squares', answer: '4(x-3)(x+3)' },
  ]
  const [picked, setPicked] = useState('')
  const [input, setInput] = useState('')
  const item = items.find((entry) => entry.id === picked)
  return (
    <div className="flex flex-col gap-4">
      <p>Name the structure before factorising.</p>
      {items.map((entry) => <Button key={entry.id} type="button" variant={picked === entry.id ? 'primary' : 'secondary'} onClick={() => { setPicked(entry.id); setInput('') }}>{entry.text}</Button>)}
      {item ? <p>{item.kind}</p> : null}
      {item ? <label className="text-sm font-semibold">Factorisation<input className="mt-1 min-h-11 w-full rounded-lg border border-line px-3" value={input} onChange={(event) => setInput(event.target.value)} /></label> : null}
      {item && input ? <p role="status">{input.replace(/\s/g, '') === item.answer ? 'The factorisation matches the identified structure.' : 'Use the structure you named, then expand to check.'}</p> : null}
      <Reset onReset={() => { setPicked(''); setInput('') }} />
    </div>
  )
}

export function HiddenQuadratic() {
  const [u, setU] = useState('')
  const [back, setBack] = useState('')
  return (
    <div className="flex flex-col gap-4">
      <p>x⁴ + 5x² + 4 repeats the power x². Let u = x² and factorise in u, then substitute back.</p>
      <label className="text-sm font-semibold">Factors in u, such as (u+1)(u+4)
        <input className="mt-1 min-h-11 w-full rounded-lg border border-line px-3" value={u} onChange={(event) => setU(event.target.value)} />
      </label>
      {u ? <p role="status">{u.replace(/\s/g, '') === '(u+1)(u+4)' || u.replace(/\s/g, '') === '(u+4)(u+1)' ? 'Substitute u = x².' : 'The quadratic in u is (u + 1)(u + 4).'}</p> : null}
      <label className="text-sm font-semibold">Factors in x
        <input className="mt-1 min-h-11 w-full rounded-lg border border-line px-3" value={back} onChange={(event) => setBack(event.target.value)} />
      </label>
      {back ? <p role="status">{back.replace(/\s/g, '') === '(x^2+1)(x^2+4)' || back.replace(/\s/g, '') === '(x^2+4)(x^2+1)' ? 'These quadratic factors have no real linear factors.' : 'Replace u with x².'}</p> : null}
      <Reset onReset={() => { setU(''); setBack('') }} />
    </div>
  )
}

export function CubicLab() {
  const [value, setValue] = useState(1)
  const polynomial = value ** 3 - 1
  return (
    <div className="flex flex-col gap-4">
      <p>This bounded example uses the factor theorem on x³ − 1. If the value at a number is zero, then x minus that number is a factor. This does not factorise arbitrary cubics.</p>
      <NumberField label="Test value" value={value} min={-4} max={4} step={1} onChange={setValue} />
      <p role="status">At x = {value}, x³ − 1 = {polynomial}. {polynomial === 0 ? 'The value is zero, so (x − 1) is a factor. The other factor is x² + x + 1.' : 'The value is not zero, so this integer is not a root.'}</p>
      <Reset onReset={() => setValue(1)} />
    </div>
  )
}

export function StrategyChooser() {
  const items = [
    { text: '8x² + 12x', method: 'Extract the common factor 4x first.' },
    { text: 'x² − 25', method: 'Recognise a difference of squares.' },
    { text: 'x² + 6x + 9', method: 'Recognise a perfect square.' },
    { text: 'x² + 7x + 12', method: 'Use the monic sum and product.' },
    { text: '6x² + 11x + 3', method: 'Use the AC method because the leading coefficient is not 1.' },
    { text: 'x⁴ + 5x² + 4', method: 'Substitute u = x² for the hidden quadratic.' },
  ]
  const [index, setIndex] = useState(0)
  const [choice, setChoice] = useState('')
  const item = items[index] ?? items[0]
  const methods = ['Common factor', 'Difference of squares', 'Perfect square', 'Monic sum and product', 'AC method', 'Substitution']
  return (
    <div className="flex flex-col gap-4">
      <p>Choose a first method for {item.text}. Another valid route may exist; the feedback explains why this one fits.</p>
      {methods.map((method) => <Button key={method} type="button" variant={choice === method ? 'primary' : 'secondary'} onClick={() => setChoice(method)}>{method}</Button>)}
      {choice ? <p role="status">{item.method} {choice === methods[index] ? 'That matches the structure.' : 'Compare that choice with the structure of the expression.'}</p> : null}
      <Button type="button" variant="ghost" onClick={() => { setIndex((value) => (value + 1) % items.length); setChoice('') }}>Next expression</Button>
      <Reset onReset={() => { setIndex(0); setChoice('') }} />
    </div>
  )
}

export function StructureClassifier() {
  const [selected, setSelected] = useState<string[]>([])
  const options = ['Common factor', 'Difference of squares', 'Quadratic']
  function toggle(option: string) {
    setSelected((current) => current.includes(option) ? current.filter((item) => item !== option) : [...current, option])
  }
  const ready = selected.includes('Common factor') && selected.includes('Difference of squares')
  return (
    <div className="flex flex-col gap-4">
      <p>4x² − 36 belongs to more than one category. Select every description that applies.</p>
      {options.map((option) => <Button key={option} type="button" variant={selected.includes(option) ? 'primary' : 'secondary'} onClick={() => toggle(option)}>{option}</Button>)}
      {selected.length ? <p role="status">{ready ? 'It has a common factor, and what remains is a difference of squares. It is also a quadratic.' : 'Look for a common factor and for two square terms.'}</p> : null}
      <Reset onReset={() => setSelected([])} />
    </div>
  )
}

export function MethodComparison() {
  const [method, setMethod] = useState('')
  return (
    <div className="flex flex-col gap-4">
      <p>Factorise x² + 11x + 24 in more than one way. Compare the reasoning.</p>
      {['List factor pairs of 24', 'Use D = 11² − 4×24', 'Expand a guessed factorisation'].map((item) => (
        <Button key={item} type="button" variant={method === item ? 'primary' : 'secondary'} onClick={() => setMethod(item)}>{item}</Button>
      ))}
      {method === 'List factor pairs of 24' ? <p role="status">The pairs are 1 and 24, 2 and 12, 3 and 8, 4 and 6. Only 3 and 8 add to 11.</p> : null}
      {method === 'Use D = 11² − 4×24' ? <p role="status">D = 25. The numbers are (11 ± 5) / 2, which are 8 and 3.</p> : null}
      {method === 'Expand a guessed factorisation' ? <p role="status">A guess still has to be expanded and compared with x² + 11x + 24. Enumeration explains why the pair is the only one.</p> : null}
      <Reset onReset={() => setMethod('')} />
    </div>
  )
}

export function ErrorInvestigation() {
  const items = [
    { text: '(x + 3)² = x² + 9', note: 'The cross-product 6x is missing.' },
    { text: 'x² − 16 = (x − 4)²', note: 'The right-hand side has a middle term. Use (x − 4)(x + 4).' },
    { text: '6x² + 9x = 3(2x² + 3x), presented as complete', note: 'The bracket still has a common factor x. Continue to 3x(2x + 3).' },
    { text: 'x² + 7x + 12 = (x + 2)(x + 6)', note: 'The product of 2 and 6 is 12, but the sum is 8, not 7. The pair is 3 and 4.' },
  ]
  const [picked, setPicked] = useState('')
  const [correction, setCorrection] = useState('')
  const item = items.find((entry) => entry.text === picked)
  return (
    <div className="flex flex-col gap-4">
      <p>Select the first incorrect statement, then write a correction.</p>
      {items.map((entry) => <Button key={entry.text} type="button" variant="secondary" onClick={() => { setPicked(entry.text); setCorrection('') }}>{entry.text}</Button>)}
      {item ? <p>{item.note}</p> : null}
      {item ? <label className="text-sm font-semibold">Correction<input className="mt-1 min-h-11 w-full rounded-lg border border-line px-3" value={correction} onChange={(event) => setCorrection(event.target.value)} /></label> : null}
      {correction.trim().length > 8 ? <p role="status">Check the correction by expanding it back to the original expression.</p> : null}
      <Reset onReset={() => { setPicked(''); setCorrection('') }} />
    </div>
  )
}

export function ProblemConstructor() {
  const [a, setA] = useState(3)
  const [b, setB] = useState(8)
  const [sum, setSum] = useState(11)
  const [product, setProduct] = useState(24)
  const matches = a + b === sum && a * b === product
  return (
    <div className="flex flex-col gap-4">
      <p>Build (x + a)(x + b) for a requested sum and product. More than one order is accepted.</p>
      <NumberField label="Requested sum" value={sum} min={-20} max={20} step={1} onChange={setSum} />
      <NumberField label="Requested product" value={product} min={-40} max={40} step={1} onChange={setProduct} />
      <NumberField label="Your a" value={a} min={-15} max={15} step={1} onChange={setA} />
      <NumberField label="Your b" value={b} min={-15} max={15} step={1} onChange={setB} />
      <p role="status">{matches ? `x² + ${sum}x + ${product} matches those constants.` : `These constants add to ${a + b} and multiply to ${a * b}.`}</p>
      <Reset onReset={() => { setA(3); setB(8); setSum(11); setProduct(24) }} />
    </div>
  )
}

export function TransferLab() {
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  return (
    <div className="flex flex-col gap-4">
      <p>Factorise 2x² − 18 without being told the first move. The hint stays hidden until you ask.</p>
      <Button type="button" variant="secondary" onClick={() => setOpen(true)}>Show a hint</Button>
      {open ? <p>Look for a common factor before naming a difference of squares.</p> : null}
      <label className="text-sm font-semibold">Factorisation
        <input className="mt-1 min-h-11 w-full rounded-lg border border-line px-3" value={input} onChange={(event) => setInput(event.target.value)} />
      </label>
      {input ? <p role="status">{input.replace(/\s/g, '') === '2(x-3)(x+3)' || input.replace(/\s/g, '') === '2(x+3)(x-3)' ? 'The common factor and the difference of squares have both been used.' : 'Expand your answer and compare it with 2x² − 18.'}</p> : null}
      <Reset onReset={() => { setOpen(false); setInput('') }} />
    </div>
  )
}

export function VerificationLab() {
  const [x, setX] = useState(2)
  const [samples, setSamples] = useState(0)
  const left = (x + 3) * (x + 8)
  const right = x * x + 11 * x + 24
  return (
    <div className="flex flex-col gap-4">
      <p>Testing values can support an identity. It does not prove one. Expansion does.</p>
      <SliderField label="Test value of x" value={x} min={-6} max={8} step={1} onChange={setX} />
      <p role="status">At x = {x}, both sides equal {left}. They {left === right ? 'agree' : 'disagree'} here.</p>
      <Button type="button" onClick={() => setSamples((value) => value + 1)}>Record this numerical test</Button>
      <p>{samples} value{samples === 1 ? '' : 's'} recorded. Agreement at those values still leaves other numbers unchecked.</p>
      <p>Symbolic check: (x + 3)(x + 8) = x² + 8x + 3x + 24 = x² + 11x + 24. That argument covers every permitted x.</p>
      <Reset onReset={() => { setX(2); setSamples(0) }} />
    </div>
  )
}

export const studioActivities: Record<string, () => ReactNode> = {
  'reverse-machine': ReverseMachine,
  'expression-equivalence': EquivalenceExplorer,
  'expansion-workspace': ExpansionWorkspace,
  'reverse-puzzle': ReversePuzzle,
  'complete-factor-checker': CompleteFactorChecker,
  'power-comparison': PowerComparison,
  'symbolic-checker': SymbolicChecker,
  'dimension-explorer': DimensionExplorer,
  'tile-laboratory': TileLaboratory,
  'bracket-grid': BracketGrid,
  'quadratic-construction': QuadraticConstruction,
  'perfect-square-visual': PerfectSquareVisual,
  'difference-of-squares': DifferenceOfSquares,
  'rectangle-reconstruction': RectangleReconstruction,
  'signed-tile-explorer': SignedTileExplorer,
  'signed-number-line': SignedNumberLine,
  'multiplication-pattern': MultiplicationPattern,
  'same-sign-lab': SameSignLab,
  'signed-magnitude': SignedMagnitude,
  'negative-pairs': NegativePairs,
  'signed-quadratic-lab': SignedQuadraticLab,
  'zero-case': ZeroCaseExplorer,
  'sign-error-workspace': SignErrorWorkspace,
  'non-monic-lab': NonMonicLab,
  'ac-relationship': AcRelationship,
  'ac-workspace': AcWorkspace,
  'grouping-workspace': GroupingWorkspace,
  'factor-tree': FactorTree,
  'identity-classifier': IdentityClassifier,
  'hidden-quadratic': HiddenQuadratic,
  'cubic-lab': CubicLab,
  'strategy-chooser': StrategyChooser,
  'structure-classifier': StructureClassifier,
  'method-comparison': MethodComparison,
  'error-investigation': ErrorInvestigation,
  'problem-constructor': ProblemConstructor,
  'transfer-lab': TransferLab,
  'verification-lab': VerificationLab,
}

export function StudioActivity({ id }: { id: string }) {
  const Activity = studioActivities[id]
  const hints = useMemo(() => ['Decide what stays fixed.', 'Change one quantity at a time.', 'Predict before reading the calculated value.', 'Reset and try a negative or zero input.'], [])
  if (!Activity) return null
  return (
    <div className="flex flex-col gap-4">
      <Activity />
      <HintBlock hints={hints} />
      <Panel title="Suggested investigation">
        <p>Change a sign or a zero and write down what happens to the relationship, not only the number.</p>
      </Panel>
    </div>
  )
}
