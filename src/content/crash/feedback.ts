import type { AttemptRow } from '../../persistence/db.ts'
import type { Question } from '../../types/question.ts'
import { DIAGNOSTIC_IDS, DIAGNOSTIC_UNITS, TARGETED_QUESTIONS, getCrashQuestion } from './questions.ts'

export type CrashGap = 'arithmetic' | 'signs' | 'factor-pairs' | 'structure'

export const GAP_LABELS: Record<CrashGap, string> = {
  arithmetic: 'Arithmetic',
  signs: 'Signs',
  'factor-pairs': 'Factor-pair selection',
  structure: 'Quadratic structure',
}

export const GAP_ORDER: CrashGap[] = ['arithmetic', 'signs', 'factor-pairs', 'structure']

export const GAP_EXPLANATIONS: Record<CrashGap, { title: string; text: string }> = {
  arithmetic: {
    title: 'Recount and expand one term at a time',
    text: 'A count, a square-root bound, or an expansion has slipped. For a factor list, test 1, then 2, and so on until the square root, and count a square pair once. For an expansion, multiply every term in the first bracket by every term in the second, then collect the terms in x. Enter the expanded polynomial, not the original brackets.',
  },
  signs: {
    title: 'Decide the signs before you search',
    text: 'A positive product means the two numbers have the same sign. The sum then says whether that sign is positive or negative. A negative product means opposite signs, and the sum has the sign of the number with the greater magnitude. A zero product means one number is zero and the other is the sum. Predict this pattern, then look for the factor pair.',
  },
  'factor-pairs': {
    title: 'Keep only the pair that meets both conditions',
    text: 'List every positive factor pair of the absolute value of the product, stopping at the square root. Attach the signs you have already decided. A pair can multiply correctly and still have the wrong sum, or add correctly and not be a factor pair. Keep the pair that satisfies both, then check by substituting.',
  },
  structure: {
    title: 'Use the sum and product inside the quadratic',
    text: 'For $x^2 + Sx + P$, the bracket constants add to $S$ and multiply to $P$. The answer has to be written as brackets when the question asks for a factorisation. If every term shares a common factor, take it out first, and do not leave a common factor inside a bracket. Check a factorisation by expanding it back.',
  },
}

const CODE_TEXT: Record<string, string> = {
  'incorrect-sign-relationship': 'The signs do not match the product. Fix the signs before looking for a factor pair.',
  'negated-pair': 'This is the negation of a pair that fits. Check the sign of the sum.',
  'correct-product-wrong-sum': 'The product matches, but the sum does not. Continue through the factor list.',
  'correct-sum-wrong-product': 'The sum matches, but these numbers are not a factor pair of the product.',
  'not-equivalent': 'Expanding this answer does not give the polynomial in the question. Check each term.',
  'expanded-not-factorised': 'The expression matches, but it is still expanded. Write it as a product of brackets.',
  'factorised-not-expanded': 'The expression is still in brackets. Multiply them out and collect like terms.',
  'incomplete-factorisation': 'The factorisation is not yet a product of linear factors in simplest integer form.',
  'common-factor-remains': 'A bracket still contains a common factor. Take that factor outside.',
  'bracket-constants-confused-with-roots': 'The numbers in the brackets are the constants, not the roots. In $(x + a)(x + b)$ the constants are $a$ and $b$.',
  'invalid-input': 'The answer could not be read. Separate two numbers with a comma or “and”, or write a polynomial in x.',
  incorrect: 'The selection does not match the relationship in the question.',
}

export function classifyMistake(question: Question, errorCode: string | undefined): CrashGap {
  if (errorCode === 'factorised-not-expanded') return 'arithmetic'
  if (errorCode === 'incorrect-sign-relationship' || errorCode === 'negated-pair') return 'signs'
  if (errorCode === 'correct-product-wrong-sum' || errorCode === 'correct-sum-wrong-product') return 'factor-pairs'
  if (
    errorCode === 'expanded-not-factorised' ||
    errorCode === 'incomplete-factorisation' ||
    errorCode === 'common-factor-remains' ||
    errorCode === 'bracket-constants-confused-with-roots'
  ) {
    return 'structure'
  }
  if (question.concept === 'sign-deduction') return 'signs'
  if (question.concept === 'factor-pairs' || question.concept === 'square-root-bound' || question.concept === 'constraints') return 'factor-pairs'
  if (question.expression?.mode === 'expanded' || question.format === 'numeric') return 'arithmetic'
  return 'structure'
}

export function misconceptionText(question: Question, errorCode: string | undefined): string {
  const specific = errorCode ? CODE_TEXT[errorCode] : undefined
  const gap = GAP_EXPLANATIONS[classifyMistake(question, errorCode)]
  return specific ? `${specific} ${gap.text}` : gap.text
}

export function latestAttempt(attempts: readonly AttemptRow[], questionId: string): AttemptRow | undefined {
  return attempts.filter((attempt) => attempt.questionId === questionId).at(-1)
}

export function activeGaps(attempts: readonly AttemptRow[]): CrashGap[] {
  const outcome = new Map<CrashGap, boolean>()
  for (const attempt of attempts) {
    if (!attempt.questionId.startsWith('ct-')) continue
    const question = questionOrNull(attempt.questionId)
    if (!question || question.format === 'reasoning') continue
    const gap = classifyMistake(question, attempt.correct ? undefined : attempt.errorCode)
    outcome.set(gap, attempt.correct)
  }
  return GAP_ORDER.filter((gap) => outcome.get(gap) === false)
}

export interface DiagnosticFocus {
  unitId: string
  detail: string
}

export function diagnosticFocus(attempts: readonly AttemptRow[]): { unanswered: string[]; focus: DiagnosticFocus[]; held: string[] } {
  const unanswered: string[] = []
  const held: string[] = []
  const byUnit = new Map<string, string[]>()
  for (const id of DIAGNOSTIC_IDS) {
    const question = getCrashQuestion(id)
    if (question.format === 'reasoning') continue
    const latest = latestAttempt(attempts, id)
    const unitId = DIAGNOSTIC_UNITS[id] ?? 'diagnostic'
    if (!latest) {
      unanswered.push(id)
      continue
    }
    if (latest.correct) {
      held.push(id)
      continue
    }
    const notes = byUnit.get(unitId) ?? []
    notes.push(GAP_LABELS[classifyMistake(question, latest.errorCode)])
    byUnit.set(unitId, notes)
  }
  const focus = [...byUnit.entries()].map(([unitId, notes]) => ({
    unitId,
    detail: [...new Set(notes)].join(', '),
  }))
  return { unanswered, focus, held }
}

export function targetedFor(gap: CrashGap): Question[] {
  return [...TARGETED_QUESTIONS[gap]]
}

function questionOrNull(id: string): Question | null {
  try {
    return getCrashQuestion(id)
  } catch {
    return null
  }
}
