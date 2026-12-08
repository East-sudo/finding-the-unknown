import type { Section } from '../../types/course.ts'
import {
  ALGEBRA_IDS,
  COMPREHENSION_IDS,
  DIAGNOSTIC_IDS,
  FACTOR_PAIR_IDS,
  MIXED_IDS,
  RETRIEVAL_IDS,
  SIGN_IDS,
  UNKNOWN_IDS,
} from './questions.ts'

export const CRASH_COURSE_ID = 'class-test-crash'
export const CRASH_TEST_LESSON = 'simulated-test'
export const CRASH_TEST_ASSESSMENT = 'paper'
export const CRASH_TEST_MS = 15 * 60 * 1000

export function crashSectionId(unitId: string): string {
  return `crash-${unitId}`
}

export type CrashKind = 'lesson' | 'targeted' | 'test' | 'review' | 'rapid'

export interface CrashUnit {
  id: string
  number: number
  session: '1' | '2' | 'rapid'
  title: string
  minutes: number
  summary: string
  kind: CrashKind
  section?: Section
}

function questions(ids: readonly string[]): Section['blocks'] {
  return ids.map((id) => ({ type: 'question' as const, id }))
}

function lesson(id: string, title: string, blocks: Section['blocks']): Section {
  return { id: crashSectionId(id), title, blocks }
}

export const crashUnits: CrashUnit[] = [
  {
    id: 'diagnostic',
    number: 1,
    session: '1',
    title: 'Diagnostic assessment',
    minutes: 8,
    summary: 'Six short questions, then a recommendation for the rest of the session.',
    kind: 'lesson',
    section: lesson('diagnostic', 'Six short questions', [
      { type: 'p', text: 'This is a class-test diagnostic, not a full GCSE paper. Answer all six items before you use the recommendation underneath. Hints stay closed until you ask for them. The written explanation is compared with a rubric and is not auto-marked.' },
      { type: 'list', ordered: true, items: [
        'Factor pairs.',
        'Two numbers from a sum and a product.',
        'A negative factor pair.',
        'Expanding two brackets.',
        'Factorising a simple quadratic.',
        'A short explanation of signs.',
      ] },
      ...questions(DIAGNOSTIC_IDS),
    ]),
  },
  {
    id: 'factor-pairs',
    number: 2,
    session: '1',
    title: 'Finding factor pairs',
    minutes: 10,
    summary: 'List every pair in order, and stop at the square root.',
    kind: 'lesson',
    section: lesson('factor-pairs', 'Systematic enumeration', [
      { type: 'p', text: 'A positive factor pair of a positive integer $P$ is two positive whole numbers whose product is $P$. The pair 3 and 8 is the same pair as 8 and 3. Listing both does not find a new solution.' },
      { type: 'p', text: 'Guessing a pair and hoping is slow, and it does not tell you when the list is finished. Enumerate instead.' },
      { type: 'list', ordered: true, items: [
        'Start at 1.',
        'Test each whole number $a$ in turn.',
        'If $a$ divides $P$ exactly, record $a$ and $P/a$.',
        'Stop when $a$ reaches the greatest whole number that is not above $\\sqrt{P}$.',
        'If $P$ is a square, the pair $\\sqrt{P}$ and $\\sqrt{P}$ is recorded once.',
      ] },
      { type: 'callout', tone: 'why', title: 'Why the search stops at the square root', text: 'Order the pair so that $a \\le b$ and $ab = P$. Then $a^2 \\le ab$, so $a^2 \\le P$ and $a \\le \\sqrt{P}$. Any larger factor is the partner of a smaller factor you have already tested. Continuing past the square root only reverses pairs.' },
      { type: 'model', model: 'factor-pair-explorer' },
      { type: 'p', text: 'Set the integer to 24. The floor of the square root is 4, so the pairs you must find are 1 and 24, 2 and 12, 3 and 8, and 4 and 6. The explorer can highlight a sum after the list is complete. The same stopping rule works for any positive integer in the supported range.' },
      ...questions(FACTOR_PAIR_IDS),
    ]),
  },
  {
    id: 'unknowns',
    number: 3,
    session: '1',
    title: 'Finding two unknown numbers',
    minutes: 12,
    summary: 'One sum and one product, used together.',
    kind: 'lesson',
    section: lesson('unknowns', 'Sum 11 and product 24', [
      { type: 'h', text: 'Find two numbers that multiply to give 24 and add to give 11.' },
      { type: 'p', text: 'The known information is the sum, 11, and the product, 24. The unknown information is the two numbers. Their names do not matter. What matters is that both conditions hold at once.' },
      { type: 'p', text: 'The sum on its own is a weak restriction. 2 and 9 add to 11, and so do 5 and 6, and so do many other pairs. The product on its own leaves the factor pairs of 24. Each condition removes pairs that the other would still allow. The solution is the pair that survives both restrictions.' },
      { type: 'p', text: 'Systematic elimination uses the factor list from the previous unit. Write the positive pairs of 24, because a positive product and a positive sum require two positive numbers. Compute each sum. Keep the pair whose sum is 11, and check that no other pair in the finished list has that sum.' },
      { type: 'p', text: 'Verification is substitution. Add the two numbers and confirm the sum. Multiply them and confirm the product. A pair that meets only one of those checks is not a solution.' },
      { type: 'model', model: 'constraint-explorer' },
      { type: 'elimination' },
      { type: 'example', title: 'A checked solution', prompt: 'Product 24 and sum 11.', steps: [
        { text: 'The positive pairs, stopping at 4, are 1 and 24, 2 and 12, 3 and 8, and 4 and 6.' },
        { text: 'Their sums are 25, 14, 11 and 10.' },
        { text: 'Only 3 and 8 add to 11. Both are positive, which matches the signs.' },
        { text: 'Check: $3 + 8 = 11$ and $3 \\times 8 = 24$.' },
      ], conclusion: 'The two numbers are 8 and 3, in either order. No other positive pair from the finished list works.' },
      { type: 'callout', tone: 'note', title: 'Optional direct formula', text: 'There is a direct formula that recovers the two numbers from the sum and the product. It is an optional check. This crash course uses factor pairs and sign deduction, which is the classroom method for the class test. You do not need the formula, the discriminant, or complex numbers.' },
      ...questions(UNKNOWN_IDS),
    ]),
  },
  {
    id: 'signs',
    number: 4,
    session: '1',
    title: 'Understanding signs',
    minutes: 10,
    summary: 'Predict the signs, then search for the pair.',
    kind: 'lesson',
    section: lesson('signs', 'Sum, product and sign', [
      { type: 'p', text: 'Decide the signs before you list factor pairs. The product tells you whether the signs agree. The sum tells you which sign is shared, or which number has the greater magnitude.' },
      { type: 'list', items: [
        'Two positive numbers: the sum is positive and the product is positive.',
        'Two negative numbers: the product is positive, because a negative times a negative is positive, and the sum is negative.',
        'Opposite signs: the product is negative. The sum has the sign of the number with the greater magnitude. If the magnitudes are equal, the sum is zero.',
        'Zero: if the product is zero, at least one number is zero. The other number is the sum. The language of “same sign” or “opposite signs” no longer sorts the pair.',
      ] },
      { type: 'callout', tone: 'caution', title: 'A sign error is a different mistake from a wrong pair', text: 'If the product is positive, two numbers of opposite signs cannot be right, even when their magnitudes multiply correctly. If you enter that kind of pair, the check will say that the signs disagree with the product. Go back and predict the signs again before you search.' },
      { type: 'model', model: 'sign-explorer' },
      { type: 'p', text: 'Try two positives, two negatives, a pair of opposite signs, and a pair that includes zero. Read the sum and the product after each change, and match them to the four cases above.' },
      ...questions(SIGN_IDS),
    ]),
  },
  {
    id: 'algebra-link',
    number: 5,
    session: '1',
    title: 'Connecting the method to algebra',
    minutes: 12,
    summary: 'The same sum and product are the coefficients of a quadratic.',
    kind: 'lesson',
    section: lesson('algebra-link', 'From brackets to coefficients', [
      { type: 'p', text: 'Expanding two brackets is ordinary multiplication. Each term in the first bracket multiplies each term in the second.' },
      { type: 'math', latex: '(x + a)(x + b) = x^2 + ax + bx + ab = x^2 + (a + b)x + ab' },
      { type: 'p', text: 'The coefficient of $x$ is the sum of the bracket constants. The constant term is their product. That is why the numerical search factorises a quadratic. To factorise $x^2 + Sx + P$, find two numbers with sum $S$ and product $P$, and write them as the bracket constants. The brackets may be written in either order.' },
      { type: 'p', text: 'Change both constants in the grid. The expanded expression changes with them. Negative constants are signed numbers, not negative lengths.' },
      { type: 'model', model: 'algebra-grid' },
      { type: 'example', title: 'Positive coefficients', prompt: 'Factorise $x^2 + 11x + 24$.', steps: [
        { text: 'The constants add to 11 and multiply to 24.' },
        { text: 'The pairs of 24 have sums 25, 14, 11 and 10. The pair is 3 and 8.' },
      ], conclusion: '$(x + 3)(x + 8)$. Expanding returns $x^2 + 11x + 24$.' },
      { type: 'example', title: 'Another positive pair', prompt: 'Factorise $x^2 + 7x + 12$.', steps: [
        { text: 'The constants add to 7 and multiply to 12.' },
        { text: 'The pairs of 12 are 1 and 12, 2 and 6, and 3 and 4. Their sums are 13, 8 and 7.' },
      ], conclusion: '$(x + 3)(x + 4)$. Expanding returns $x^2 + 7x + 12$.' },
      { type: 'example', title: 'Both constants negative', prompt: 'Factorise $x^2 - 7x + 12$.', steps: [
        { text: 'The product 12 is positive and the sum −7 is negative, so both constants are negative.' },
        { text: 'The negative pairs are −1 and −12, −2 and −6, and −3 and −4. Their sums are −13, −8 and −7.' },
      ], conclusion: '$(x - 3)(x - 4)$. Expanding returns $x^2 - 7x + 12$.' },
      { type: 'example', title: 'Negative constant term', prompt: 'Factorise $x^2 + 5x - 24$.', steps: [
        { text: 'The product is negative, so the signs differ. The sum is positive, so the positive constant has the greater magnitude.' },
        { text: 'The pairs of 24 differ by 23, 10, 5 and 2. The difference 5 gives 8 and −3.' },
      ], conclusion: '$(x + 8)(x - 3)$. Expanding returns $x^2 + 5x - 24$.' },
      { type: 'example', title: 'Negative sum and negative constant', prompt: 'Factorise $x^2 - 5x - 24$.', steps: [
        { text: 'The signs still differ, but the negative constant now has the greater magnitude.' },
        { text: 'The pair is −8 and 3.' },
      ], conclusion: '$(x - 8)(x + 3)$. Expanding returns $x^2 - 5x - 24$.' },
      { type: 'callout', tone: 'note', title: 'Verification', text: 'After every factorisation, expand the brackets. The original quadratic should return term by term. If the middle term or the constant term changes, the pair was wrong or a sign was lost.' },
      ...questions(ALGEBRA_IDS),
    ]),
  },
  {
    id: 'comprehension',
    number: 6,
    session: '1',
    title: 'Independent comprehension check',
    minutes: 8,
    summary: 'Eight mixed questions. The method is not named for you.',
    kind: 'lesson',
    section: lesson('comprehension', 'Mixed questions', [
      { type: 'p', text: 'These eight questions mix the work from this session. Each question states the mathematics and does not tell you which routine to open. After you check an answer, use the report below the questions. It separates arithmetic, signs, factor-pair selection and quadratic structure.' },
      ...questions(COMPREHENSION_IDS),
    ]),
  },
  {
    id: 'retrieval',
    number: 7,
    session: '2',
    title: 'Retrieval practice',
    minutes: 8,
    summary: 'Six questions from Session 1, with hints closed until you ask.',
    kind: 'lesson',
    section: lesson('retrieval', 'From memory', [
      { type: 'p', text: 'Answer these from memory. Hints and worked solutions stay closed until you ask for them. Asking after a genuine attempt is part of revision. Reading the hint first is not.' },
      ...questions(RETRIEVAL_IDS),
    ]),
  },
  {
    id: 'targeted',
    number: 8,
    session: '2',
    title: 'Targeted revision',
    minutes: 12,
    summary: 'Extra teaching and exercises for the gaps already recorded.',
    kind: 'targeted',
  },
  {
    id: 'mixed',
    number: 9,
    session: '2',
    title: 'Mixed factorisation practice',
    minutes: 15,
    summary: 'Positive, negative, repeated, zero and common-factor questions. Non-monic work is optional.',
    kind: 'lesson',
    section: lesson('mixed', 'A progression of quadratics', [
      { type: 'p', text: 'The questions become more demanding in a fixed order: positive coefficients, negative coefficients, a negative constant term, a repeated factor, a zero constant term, and a common factor. A repeated factor such as $(x + 4)^2$ is still a product of two linear factors. A zero constant term means one bracket constant is 0, so one factor is $x$, or a multiple of $x$ after a common factor has been taken out.' },
      { type: 'p', text: 'A complete factorisation does not leave a common factor inside a bracket. For $2x^2 + 10x + 12$, writing $(2x + 4)(x + 3)$ is not finished, because $2x + 4 = 2(x + 2)$.' },
      { type: 'callout', tone: 'note', title: 'Non-monic quadratics are optional', text: 'The AC method, for quadratics such as $2x^2 + 7x + 3$, is not required unless your class test includes non-monic expressions. Leave it switched off if it is not in the test. Switching it on does not replace the monic questions above.' },
      ...questions(MIXED_IDS),
    ]),
  },
  {
    id: 'test',
    number: 10,
    session: '2',
    title: 'Simulated class test',
    minutes: 15,
    summary: 'Twelve original questions. No hints. Untimed is available.',
    kind: 'test',
  },
  {
    id: 'review',
    number: 11,
    session: '2',
    title: 'Review and correction',
    minutes: 10,
    summary: 'Each incorrect test answer is explained, shown correctly, and followed by a similar question.',
    kind: 'review',
  },
  {
    id: 'rapid',
    number: 12,
    session: 'rapid',
    title: 'Rapid revision',
    minutes: 15,
    summary: 'The morning-of-the-test pathway: rules, three examples, six questions and a reference sheet.',
    kind: 'rapid',
  },
]

export function crashUnitById(id: string): CrashUnit | undefined {
  return crashUnits.find((unit) => unit.id === id)
}

export function crashNeighbours(id: string): { previous?: CrashUnit; next?: CrashUnit } {
  const index = crashUnits.findIndex((unit) => unit.id === id)
  return {
    previous: index > 0 ? crashUnits[index - 1] : undefined,
    next: index >= 0 && index < crashUnits.length - 1 ? crashUnits[index + 1] : undefined,
  }
}
