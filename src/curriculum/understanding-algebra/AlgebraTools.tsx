import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router'
import { QuestionCard } from '../../components/assessment/QuestionCard.tsx'
import { Button, NumberField } from '../../components/common/Controls.tsx'
import { useProgress } from '../../stores/progress.ts'
import type { Question } from '../../types/question.ts'
import { courseById } from '../registry.ts'
import { expression, hints, numeric } from './author.ts'
import { cumulativeLessonLinks, cumulativeQuestions } from './cumulative.ts'

const difficulties = ['foundational', 'standard', 'gcse', 'challenge'] as const
const types = ['factorise', 'expand', 'numeric'] as const

interface Template {
  lesson: string
  competency: string
  difficulty: (typeof difficulties)[number]
  type: (typeof types)[number]
  question: (id: string) => Question
}

function monic(a: number, b: number, difficulty: Template['difficulty']): Template {
  const sum = a + b
  const product = a * b
  const middle = sum === 0 ? '' : `${sum > 0 ? '+' : ''}${sum}x`
  const constant = product === 0 ? '' : `${product > 0 ? '+' : ''}${product}`
  const polynomial = `x^2${middle}${constant}`
  const answer = `(x+${a})(x+${b})`.replace(/\+-/g, '-')
  return {
    lesson: 'understanding-quadratics',
    competency: 'monic-quadratic-factorisation',
    difficulty,
    type: 'factorise',
    question: (id) => expression(id, `Factorise ${polynomial}.`, polynomial, 'factorised-integer', 'monic-factorisation', `${answer}\nThe pair is ${a} and ${b}.`, hints('Find a sum and a product.', `The sum is ${sum} and the product is ${product}.`, 'Check both conditions.', `One form is ${answer}.`)),
  }
}

const templates: Template[] = [
  ...([1, 2, 3, 4] as const).flatMap((a) => [1, 2, 3, 4, 5, 6].filter((b) => b >= a).map((b) => monic(a, b, a < 3 ? 'foundational' : 'standard'))),
  monic(1, -4, 'standard'),
  monic(4, -2, 'standard'),
  monic(-2, -5, 'standard'),
  monic(-3, -4, 'gcse'),
  monic(6, -1, 'gcse'),
  monic(-6, 2, 'gcse'),
  monic(5, -6, 'challenge'),
  monic(-7, 3, 'challenge'),
  monic(8, -3, 'challenge'),
  {
    lesson: 'thinking-backwards',
    competency: 'common-factor-extraction',
    difficulty: 'foundational',
    type: 'factorise',
    question: (id) => expression(id, 'Factorise 6x + 18.', '6x+18', 'common-factor', 'common-factors', '6(x + 3)\n6 divides both terms.', hints('Look at both coefficients.', '6 is common.', 'Divide each term by 6.', '6(x + 3).')),
  },
  {
    lesson: 'thinking-backwards',
    competency: 'common-factor-extraction',
    difficulty: 'standard',
    type: 'factorise',
    question: (id) => expression(id, 'Factorise 8x^2 + 20x.', '8x^2+20x', 'common-factor', 'common-factors', '4x(2x + 5)\nTake 4 and one x.', hints('Compare the powers.', 'The lower power is x.', 'The numerical factor is 4.', '4x(2x + 5).')),
  },
  {
    lesson: 'thinking-backwards',
    competency: 'algebraic-expansion',
    difficulty: 'foundational',
    type: 'expand',
    question: (id) => expression(id, 'Expand 4(x + 7).', '4x+28', 'expanded', 'common-factors', '4x + 28\nDistribute 4.', hints('Multiply both terms.', '4 times 7 is 28.', 'Keep both products.', '4x + 28.')),
  },
  {
    lesson: 'seeing-algebra',
    competency: 'double-bracket-expansion',
    difficulty: 'standard',
    type: 'expand',
    question: (id) => expression(id, 'Expand (x + 6)(x − 1).', 'x^2+5x-6', 'expanded', 'identities', 'x² + 5x − 6\nThe cross-products are 6x and −x.', hints('Write four products.', 'Combine the terms in x.', 'The constant is −6.', 'x² + 5x − 6.')),
  },
  {
    lesson: 'advanced-factorisation',
    competency: 'ac-method',
    difficulty: 'gcse',
    type: 'factorise',
    question: (id) => expression(id, 'Factorise 2x^2 + 9x + 4.', '2x^2+9x+4', 'factorised-integer', 'non-monic-factorisation', '(2x + 1)(x + 4)\nAC = 8, and the pair is 1 and 8.', hints('A is not 1.', 'AC = 8.', 'The pair adds to 9.', '(2x + 1)(x + 4).')),
  },
  {
    lesson: 'advanced-factorisation',
    competency: 'complete-factorisation',
    difficulty: 'challenge',
    type: 'factorise',
    question: (id) => expression(id, 'Factorise 3x^2 − 12.', '3x^2-12', 'factorised-integer', 'non-monic-factorisation', '3(x − 2)(x + 2)\nExtract 3, then use a difference of squares.', hints('Look for a common factor first.', '3 comes out.', 'What remains is a difference of squares.', '3(x − 2)(x + 2).')),
  },
  {
    lesson: 'negative-numbers',
    competency: 'signed-multiplication',
    difficulty: 'foundational',
    type: 'numeric',
    question: (id) => numeric(id, 'What is −5 × 3?', '-15', 'sign-deduction', '−15\nThe signs differ.', hints('The signs differ.', 'The magnitude is 15.', 'The product is negative.', 'The product is −15.')),
  },
  {
    lesson: 'hidden-structure',
    competency: 'highest-common-factors',
    difficulty: 'foundational',
    type: 'numeric',
    question: (id) => numeric(id, 'What is the highest common factor of 16 and 24?', '8', 'divisibility', '8\n16 = 2⁴ and 24 = 2³ × 3.', hints('Use the lower power of 2.', '3 is not common.', '2³ = 8.', 'The highest common factor is 8.')),
  },
]

function orderFor(seed: number): Template[] {
  return [...templates].sort((left, right) => {
    const leftKey = (seed * 17 + templates.indexOf(left) * 13) % 97
    const rightKey = (seed * 17 + templates.indexOf(right) * 13) % 97
    return leftKey - rightKey
  })
}

export function PracticeLab() {
  const [lesson, setLesson] = useState('any')
  const [competency, setCompetency] = useState('any')
  const [difficulty, setDifficulty] = useState<(typeof difficulties)[number] | 'any'>('any')
  const [type, setType] = useState<(typeof types)[number] | 'any'>('any')
  const [count, setCount] = useState(4)
  const [guided, setGuided] = useState(true)
  const [seed, setSeed] = useState(7)
  const [round, setRound] = useState(0)
  const [follow, setFollow] = useState<Question | null>(null)
  const competencies = ['any', ...new Set(templates.map((item) => item.competency))]
  const lessons = ['any', ...new Set(templates.map((item) => item.lesson))]
  const selected = useMemo(() => {
    const filtered = orderFor(seed).filter((item) => (
      (lesson === 'any' || item.lesson === lesson)
      && (competency === 'any' || item.competency === competency)
      && (difficulty === 'any' || item.difficulty === difficulty)
      && (type === 'any' || item.type === type)
    ))
    return filtered.slice(0, count).map((item, index) => item.question(`gen-${seed}-${round}-${index}`))
  }, [competency, count, difficulty, lesson, round, seed, type])
  return (
    <div className="space-y-6">
      <header className="max-w-3xl space-y-3">
        <h1 className="text-4xl font-semibold">Practice laboratory</h1>
        <p>These questions are generated from checked algebraic structures. They are extra practice, so they are not part of a lesson’s authored questions. The same seed produces the same set.</p>
      </header>
      <form className="grid gap-3 sm:grid-cols-2" onSubmit={(event) => { event.preventDefault(); setRound((value) => value + 1); setFollow(null) }}>
        <label className="text-sm font-semibold">Lesson
          <select className="mt-1 min-h-11 w-full rounded-lg border border-line px-3" value={lesson} onChange={(event) => setLesson(event.target.value)}>{lessons.map((item) => <option key={item} value={item}>{item}</option>)}</select>
        </label>
        <label className="text-sm font-semibold">Competency
          <select className="mt-1 min-h-11 w-full rounded-lg border border-line px-3" value={competency} onChange={(event) => setCompetency(event.target.value)}>{competencies.map((item) => <option key={item} value={item}>{item}</option>)}</select>
        </label>
        <label className="text-sm font-semibold">Difficulty
          <select className="mt-1 min-h-11 w-full rounded-lg border border-line px-3" value={difficulty} onChange={(event) => setDifficulty(event.target.value as typeof difficulty)}>{['any', ...difficulties].map((item) => <option key={item} value={item}>{item === 'gcse' ? 'GCSE Higher' : item}</option>)}</select>
        </label>
        <label className="text-sm font-semibold">Question type
          <select className="mt-1 min-h-11 w-full rounded-lg border border-line px-3" value={type} onChange={(event) => setType(event.target.value as typeof type)}>{['any', ...types].map((item) => <option key={item} value={item}>{item}</option>)}</select>
        </label>
        <NumberField label="Number of questions" value={count} min={1} max={8} step={1} onChange={setCount} />
        <NumberField label="Seed" value={seed} min={1} max={9999} step={1} onChange={setSeed} />
        <label className="flex min-h-11 items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={guided} onChange={(event) => setGuided(event.target.checked)} /> Guided practice, with hints available</label>
        <Button type="submit">Generate</Button>
      </form>
      {selected.length === 0 ? <p>No generated structure matches those filters. Choose a wider competency or difficulty.</p> : null}
      {selected.map((question, index) => (
        <QuestionCard
          key={question.id}
          question={question}
          showFeedback
          allowHints={guided}
          onResult={(result) => {
            if (!result.correct) {
              const next = templates[(seed + index + 1) % templates.length]
              setFollow(next?.question(`gen-follow-${seed}-${index}`) ?? null)
            }
          }}
        />
      ))}
      {follow ? (
        <div className="space-y-2">
          <h2 className="text-xl font-semibold">A similar follow-up</h2>
          <QuestionCard question={follow} showFeedback allowHints={guided} />
        </div>
      ) : null}
      <Link className="underline" to="/algebra">Back to the course</Link>
    </div>
  )
}

export function CumulativeAssessment() {
  const recordAttempt = useProgress((state) => state.recordAttempt)
  const lessonAssessments = useProgress((state) => state.lessonAssessments)
  const recordLessonAnswer = useProgress((state) => state.recordLessonAnswer)
  const finishLessonAssessment = useProgress((state) => state.finishLessonAssessment)
  const key = 'understanding-algebra:cumulative:cumulative'
  const saved = lessonAssessments[key]
  const finished = saved?.status === 'complete'
  const [started, setStarted] = useState<number | null>(null)
  const [elapsed, setElapsed] = useState(0)
  useEffect(() => {
    if (started === null || finished) return undefined
    const timer = window.setInterval(() => setElapsed(Math.floor((Date.now() - started) / 1000)), 1000)
    return () => window.clearInterval(timer)
  }, [finished, started])
  const groups = new Map<string, { wrong: number; total: number }>()
  if (finished && saved) {
    for (const question of cumulativeQuestions) {
      const prefix = Object.keys(cumulativeLessonLinks).find((item) => question.id.startsWith(item)) ?? 'uac-x'
      const group = groups.get(prefix) ?? { wrong: 0, total: 0 }
      group.total += 1
      if (!saved.responses[question.id]?.correct) group.wrong += 1
      groups.set(prefix, group)
    }
  }
  return (
    <div className="space-y-6">
      <header className="max-w-3xl space-y-3">
        <h1 className="text-4xl font-semibold">Cumulative assessment</h1>
        <p>Forty-two questions across the course. This is separate from each lesson’s own assessment. It does not award an official GCSE grade. The timer is optional.</p>
        <p>{started === null ? 'Timer not started.' : `Elapsed time ${elapsed} seconds. You can submit without using it.`}</p>
        {started === null && !finished ? <Button onClick={() => setStarted(Date.now())}>Start the optional timer</Button> : null}
      </header>
      {cumulativeQuestions.map((question) => (
        <QuestionCard
          key={`${question.id}:${finished ? 'done' : 'open'}`}
          question={question}
          showFeedback={finished}
          allowHints={false}
          allowSolution={finished}
          checkLabel="Record answer"
          initial={saved?.responses[question.id] ? {
            answer: saved.responses[question.id]?.answer ?? '',
            hintsUsed: saved.responses[question.id]?.hintsUsed ?? 0,
            attempts: saved.responses[question.id]?.attempts ?? 0,
            correct: saved.responses[question.id]?.correct ?? null,
          } : undefined}
          onResult={(result) => {
            void recordLessonAnswer({
              courseId: 'understanding-algebra',
              lessonId: 'cumulative',
              assessmentId: 'cumulative',
              version: 1,
              questionId: question.id,
              answer: result.answer,
              correct: result.correct,
              hintsUsed: result.hintsUsed,
              attempts: result.attempts,
              firstAttempt: result.firstAttempt,
              misconceptionIds: result.errorCode ? [result.errorCode] : [],
            })
            void recordAttempt({
              questionId: question.id,
              conceptId: question.concept,
              competency: question.competency,
              difficulty: question.difficulty,
              correct: result.correct,
              firstCorrect: result.firstAttempt,
              hintsUsed: result.hintsUsed,
              errorCode: result.errorCode,
              mode: 'assessment',
            })
          }}
        />
      ))}
      <p>{cumulativeQuestions.filter((question) => (saved?.responses[question.id]?.attempts ?? 0) > 0).length} of {cumulativeQuestions.length} questions have a saved answer. Worked solutions appear after you finish.</p>
      <Button disabled={finished || cumulativeQuestions.some((question) => (saved?.responses[question.id]?.attempts ?? 0) === 0)} onClick={() => void finishLessonAssessment({
        courseId: 'understanding-algebra',
        lessonId: 'cumulative',
        assessmentId: 'cumulative',
        version: 1,
        questions: cumulativeQuestions.map((question) => ({ id: question.id, marks: question.marks })),
      })}>Finish and show solutions</Button>
      {finished ? (
        <section className="space-y-2" aria-label="Revision prompts">
          <h2 className="text-xl font-semibold">Revision prompts</h2>
          <p>These links follow the recorded answers on this assessment. They are not a validated diagnosis, and they do not lock any lesson.</p>
          {[...groups.entries()].map(([prefix, group]) => {
            const link = cumulativeLessonLinks[prefix]
            if (!link) return null
            return <p key={prefix}>{group.wrong === 0 ? 'No missed answer in' : `${group.wrong} missed in`} {link.label}. <Link className="underline" to={`/algebra/lessons/${link.lessonId}`}>Open the lesson</Link></p>
          })}
        </section>
      ) : null}
    </div>
  )
}

const sheetNotes: Record<string, { ideas: string[]; mistakes: string[]; check: string }> = {
  'hidden-structure': {
    ideas: ['A factor divides the number exactly.', 'Prime trees agree apart from order.', 'The highest common factor is the greatest shared factor.'],
    mistakes: ['Listing both orders of a pair.', 'Calling 1 prime.', 'Stopping before the highest common factor.'],
    check: 'Multiply the factors and confirm you recover the original number or expression.',
  },
  'thinking-backwards': {
    ideas: ['Expansion and factorisation are reverse writings.', 'a(b + c) = ab + ac.', 'The lowest shared power is the extractable power.'],
    mistakes: ['Distributing to one term only.', 'Leaving a common factor inside the bracket.', 'Treating an expression as an equation.'],
    check: 'Expand the product and compare every term.',
  },
  'seeing-algebra': {
    ideas: ['(x + a)(x + b) = x² + (a + b)x + ab.', '(a + b)² = a² + 2ab + b².', 'a² − b² = (a − b)(a + b).'],
    mistakes: ['Replacing x² by 2x.', 'Omitting a cross-product.', 'Confusing a difference of squares with a squared difference.'],
    check: 'Count four products in a two-by-two grid, then combine like terms.',
  },
  'understanding-quadratics': {
    ideas: ['For x² + Bx + C, the pair adds to B and multiplies to C.', 'D = S² − 4P.', 'Roots of (x + a)(x + b) = 0 are −a and −b.'],
    mistakes: ['Checking only the product.', 'Writing roots in place of bracket constants.', 'Treating a negative discriminant as an arithmetic error.'],
    check: 'Add the pair, multiply the pair, then expand the brackets.',
  },
  'negative-numbers': {
    ideas: ['A positive product means the same sign.', 'A negative product means opposite signs, and the larger magnitude takes the sign of the sum.', 'ab = 0 means a factor is zero.'],
    mistakes: ['Swapping which number carries the sum’s sign.', 'Making the constant of (x − 3)(x − 8) negative.', 'Writing x² − 16 as (x − 4)².'],
    check: 'Predict the signs, then test them by multiplying.',
  },
  'advanced-factorisation': {
    ideas: ['A = pr, B = ps + qr, C = qs.', 'The middle contributions multiply to AC.', 'Extract a common factor before the next stage.'],
    mistakes: ['Searching for a product of C when A is not 1.', 'Stopping after the first extraction.', 'Substituting back into x instead of x².'],
    check: 'Expand the proposed factors, including every middle contribution.',
  },
  synthesis: {
    ideas: ['Look for a common factor, then an identity, then a monic or AC pair.', 'Another valid method is still acceptable.', 'Samples support a claim; expansion proves an equivalence.'],
    mistakes: ['Copying the previous method onto a different structure.', 'Matching only the leading term.', 'Treating an incomplete factorisation as unequal.'],
    check: 'Name the structure, carry out one stage, look again, then expand.',
  },
}

export function RevisionSheets() {
  const modules = Object.values(courseById('understanding-algebra')?.implemented ?? {})
  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="text-4xl font-semibold">Revision sheets</h1>
        <p>These sheets summarise the course. They do not replace the lessons. Use the browser’s print command for a paper copy; the sheets are part of the cached application.</p>
        <p className="no-print"><Button onClick={() => window.print()}>Print</Button></p>
      </header>
      {modules.map((lesson) => {
        const notes = sheetNotes[lesson.meta.id]
        return (
          <article key={lesson.meta.id} className="space-y-2 break-inside-avoid">
            <h2 className="text-2xl font-semibold">{lesson.meta.sequence}. {lesson.meta.title}</h2>
            <ul className="list-disc pl-5">{notes?.ideas.map((idea) => <li key={idea}>{idea}</li>)}</ul>
            <h3 className="font-semibold">Examples</h3>
            {lesson.examples.slice(0, 3).map((item) => <p key={item.id}>{item.prompt} {item.conclusion}</p>)}
            <h3 className="font-semibold">Common mistakes</h3>
            <ul className="list-disc pl-5">{notes?.mistakes.map((mistake) => <li key={mistake}>{mistake}</li>)}</ul>
            <p>Check: {notes?.check}</p>
          </article>
        )
      })}
      <article className="space-y-2">
        <h2 className="text-2xl font-semibold">Course reference</h2>
        <p>Common factor, then identity, then monic pair or AC pair, then substitution if the powers are even, then a further stage, then expansion.</p>
        <p>(x + a)(x + b) = x² + (a + b)x + ab. (px + q)(rx + s) gives middle contributions that add to B and multiply to AC.</p>
        <p>A positive product means the same sign. A negative product means opposite signs. A negative discriminant means no real pair. A negative root is a real solution.</p>
      </article>
    </div>
  )
}

export function AlgebraReference() {
  const [query, setQuery] = useState('')
  const modules = Object.values(courseById('understanding-algebra')?.implemented ?? {})
  const terms = modules.flatMap((lesson) => lesson.glossary.map((entry) => ({ ...entry, lesson: lesson.meta.title })))
  const methods = [
    { id: 'common', term: 'Common factor', definition: 'Divide every term by the highest shared number and the lowest shared power.' },
    { id: 'monic', term: 'Monic pair', definition: 'Two numbers that add to the middle coefficient and multiply to the constant term.' },
    { id: 'ac', term: 'AC pair', definition: 'Two numbers that add to B and multiply to AC, then split and group.' },
    { id: 'difference', term: 'Difference of squares', definition: 'a² − b² = (a − b)(a + b). There is no middle term.' },
    { id: 'square', term: 'Perfect square', definition: '(a + b)² = a² + 2ab + b² and (a − b)² = a² − 2ab + b².' },
  ]
  const needle = query.trim().toLowerCase()
  const visibleTerms = terms.filter((entry) => entry.term.toLowerCase().includes(needle) || entry.definition.toLowerCase().includes(needle))
  const visibleMethods = methods.filter((entry) => entry.term.toLowerCase().includes(needle) || entry.definition.toLowerCase().includes(needle))
  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-4xl font-semibold">Glossary and reference</h1>
        <label className="block text-sm font-semibold">Search
          <input className="mt-1 min-h-11 w-full max-w-md rounded-lg border border-line px-3" value={query} onChange={(event) => setQuery(event.target.value)} />
        </label>
      </header>
      <h2 className="text-2xl font-semibold">Methods</h2>
      <dl className="space-y-2">{visibleMethods.map((entry) => <div key={entry.id}><dt className="font-semibold">{entry.term}</dt><dd>{entry.definition}</dd></div>)}</dl>
      <h2 className="text-2xl font-semibold">Lesson terms</h2>
      <dl className="space-y-2">{visibleTerms.map((entry) => <div key={entry.id}><dt className="font-semibold">{entry.term}</dt><dd>{entry.definition} <span className="text-soft">({entry.lesson})</span></dd></div>)}</dl>
      {visibleTerms.length === 0 && visibleMethods.length === 0 ? <p>No entry contains that search.</p> : null}
    </div>
  )
}
