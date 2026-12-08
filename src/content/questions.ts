import { canonicalIntegerFactor } from '../engine/quadratic/factorise.ts'
import { solveSumProduct } from '../engine/quadratic/sumProduct.ts'
import { Rational } from '../engine/arithmetic/rational.ts'
import type { ConceptId } from '../types/course.ts'
import type { Competency, Difficulty, Question } from '../types/question.ts'

interface PairSpec {
  id: string
  prompt: string
  sum: string
  product: string
  concept?: ConceptId
  difficulty?: Difficulty
  competency?: Competency
}

function pairQuestion(spec: PairSpec): Question {
  const solution = solveSumProduct(Rational.parseDecimal(spec.sum), Rational.parseDecimal(spec.product))
  const sign =
    Number(spec.product) > 0
      ? 'A positive product means the two numbers have the same sign.'
      : Number(spec.product) < 0
        ? 'A negative product means the two numbers have opposite signs.'
        : 'A zero product means at least one number is zero.'
  return {
    id: spec.id,
    concept: spec.concept ?? 'direct-method',
    difficulty: spec.difficulty ?? 'gcse',
    competency: spec.competency ?? 'fluency',
    format: 'pair',
    prompt: spec.prompt,
    marks: 1,
    pair: { sum: spec.sum, product: spec.product },
    hints: [
      sign,
      `Let the sum be ${spec.sum} and the product be ${spec.product}. The discriminant is the square of the difference.`,
      `Calculate D = (${spec.sum})² − 4(${spec.product}). You should obtain ${solution.discriminant.toLatex()}.`,
      'The numbers are (S ± √D)/2. Divide by two after adding and subtracting the square root. Either order is accepted.',
    ],
    solution: `D = ${solution.discriminant.toLatex()}. The exact numbers are ${solution.exactLatex}. Their sum is ${spec.sum} and their product is ${spec.product}.`,
  }
}

const pairs: Question[] = [
  ['p01', 'Two numbers add to 11 and multiply to 24. Find them.', '11', '24', 'constraints', 'foundation', 'fluency'],
  ['p02', 'The only information is a sum of 13 and a product of 40. Find the unordered pair.', '13', '40', 'factor-pairs', 'foundation', 'fluency'],
  ['p03', 'A rectangle has integer sides, perimeter 18 and area 18. The side lengths add to 9 and multiply to 18. Find them.', '9', '18', 'area-perimeter', 'gcse', 'fluency'],
  ['p04', 'Find two numbers with sum 2 and product −35.', '2', '-35', 'sign-deduction', 'gcse', 'fluency'],
  ['p05', 'Find two numbers with sum −13 and product 36.', '-13', '36', 'sign-deduction', 'gcse', 'fluency'],
  ['p06', 'Find two numbers with sum 5 and product −24.', '5', '-24', 'sign-deduction', 'gcse', 'fluency'],
  ['p07', 'Find two numbers with sum 14 and product 49.', '14', '49', 'direct-method', 'gcse', 'fluency'],
  ['p08', 'Find two numbers with sum 0 and product −49.', '0', '-49', 'sign-deduction', 'higher', 'fluency'],
  ['p09', 'Find two numbers with sum 8 and product 0.', '8', '0', 'constraints', 'foundation', 'fluency'],
  ['p10', 'Find two numbers with sum 0 and product 0.', '0', '0', 'constraints', 'foundation', 'fluency'],
  ['p11', 'Find the exact numbers with sum 7 and product 11.', '7', '11', 'direct-method', 'higher', 'fluency'],
  ['p12', 'A large pair adds to 1000 and multiplies to 249999. Find it without listing every factor.', '1000', '249999', 'direct-method', 'advanced', 'fluency'],
  ['p13', 'Find two numbers with sum −2 and product −15.', '-2', '-15', 'sign-deduction', 'gcse', 'fluency'],
  ['p14', 'Find two numbers with sum 15 and product 54.', '15', '54', 'factor-pairs', 'gcse', 'fluency'],
  ['p15', 'Find two numbers with sum 1 and product −12.', '1', '-12', 'sign-deduction', 'gcse', 'fluency'],
  ['p16', 'Find two numbers with sum −8 and product 15.', '-8', '15', 'sign-deduction', 'gcse', 'fluency'],
  ['p17', 'Find two numbers with sum 20 and product 96.', '20', '96', 'factor-pairs', 'higher', 'fluency'],
  ['p18', 'Find two numbers with sum 6 and product 9.', '6', '9', 'direct-method', 'gcse', 'fluency'],
  ['p19', 'Find two numbers with sum −1 and product −20.', '-1', '-20', 'sign-deduction', 'higher', 'fluency'],
  ['p20', 'Find two numbers with sum 16 and product 63.', '16', '63', 'factor-pairs', 'gcse', 'fluency'],
  ['p21', 'Find two numbers with sum 4 and product −5.', '4', '-5', 'sign-deduction', 'gcse', 'fluency'],
  ['p22', 'Find two numbers with sum −6 and product 8.', '-6', '8', 'sign-deduction', 'gcse', 'fluency'],
  ['p23', 'Find two numbers with sum 9 and product 14.', '9', '14', 'factor-pairs', 'foundation', 'fluency'],
  ['p24', 'Find two numbers with sum 12 and product 32.', '12', '32', 'factor-pairs', 'gcse', 'fluency'],
  ['p25', 'Find two numbers with sum −10 and product 21.', '-10', '21', 'sign-deduction', 'higher', 'fluency'],
  ['p26', 'Find two numbers with sum 3 and product −4.', '3', '-4', 'sign-deduction', 'foundation', 'fluency'],
  ['p27', 'Find two numbers with sum 18 and product 65.', '18', '65', 'factor-pairs', 'higher', 'fluency'],
  ['p28', 'Find two numbers with sum −4 and product −12.', '-4', '-12', 'sign-deduction', 'gcse', 'fluency'],
  ['p29', 'Find two numbers with sum 7 and product 10.', '7', '10', 'factor-pairs', 'foundation', 'fluency'],
  ['p30', 'Find two numbers with sum 25 and product 100.', '25', '100', 'direct-method', 'higher', 'fluency'],
  ['p31', 'Find two numbers with sum −15 and product 56.', '-15', '56', 'sign-deduction', 'higher', 'fluency'],
  ['p32', 'Find two numbers with sum 1 and product −1.', '1', '-1', 'sign-deduction', 'gcse', 'reasoning'],
  ['p33', 'The midpoint is 6 and the distance from the midpoint is 1. Find the two numbers. Their sum is 12 and their product is 35.', '12', '35', 'midpoint', 'higher', 'reasoning'],
  ['p34', 'Find two numbers with sum 0 and product −16.', '0', '-16', 'sign-deduction', 'gcse', 'fluency'],
  ['p35', 'Find two numbers with sum 10 and product 21.', '10', '21', 'factor-pairs', 'foundation', 'fluency'],
  ['p36', 'Find two numbers with sum −7 and product 12.', '-7', '12', 'sign-deduction', 'gcse', 'fluency'],
].map(([id, prompt, sum, product, concept, difficulty, competency]) =>
  pairQuestion({
    id: `q-${id}`,
    prompt: String(prompt),
    sum: String(sum),
    product: String(product),
    concept: concept as ConceptId,
    difficulty: difficulty as Difficulty,
    competency: competency as Competency,
  }),
)

function choice(partial: Omit<Question, 'format' | 'marks' | 'hints' | 'solution'> & { hints: Question['hints']; solution: string }): Question {
  return { format: 'choice', marks: 1, ...partial }
}

function expressionQuestion(id: string, prompt: string, target: string, concept: ConceptId, difficulty: Difficulty): Question {
  const canonical = canonicalIntegerFactor(target)
  return {
    id,
    concept,
    difficulty,
    competency: 'algebra',
    format: 'expression',
    prompt,
    marks: 2,
    expression: { target, mode: 'factorised-integer' },
    hints: [
      'The constant term is the product of the bracket constants, and the coefficient of x is their sum, after any common factor has been removed.',
      'List integer pairs with the required product and test the required sum. Include negative pairs.',
      canonical ? `A complete factorisation uses primitive linear factors. One order begins from the factorisation of the related monic or primitive polynomial.` : 'Check whether an integer pair exists before concluding that the quadratic is irreducible over the integers.',
      'Either bracket order is accepted. A factor such as 2x + 4 is not complete, because 2 can still be extracted.',
    ],
    solution: canonical
      ? `${prompt} Factorises as ${canonical}. Expanding that form recovers ${target}.`
      : `${target} has no factorisation into integer linear factors.`,
  }
}

const expressions: Question[] = [
  expressionQuestion('q-alg-01', 'Factorise x² + 11x + 24 completely over the integers.', 'x^2+11x+24', 'monic-factorisation', 'gcse'),
  expressionQuestion('q-alg-02', 'Factorise x² − 13x + 36.', 'x^2-13x+36', 'monic-factorisation', 'gcse'),
  expressionQuestion('q-alg-03', 'Factorise x² + 5x − 24.', 'x^2+5x-24', 'monic-factorisation', 'gcse'),
  expressionQuestion('q-alg-04', 'Factorise the perfect square x² + 12x + 36.', 'x^2+12x+36', 'monic-factorisation', 'gcse'),
  expressionQuestion('q-alg-05', 'Factorise the difference of squares x² − 49.', 'x^2-49', 'monic-factorisation', 'gcse'),
  expressionQuestion('q-alg-06', 'Factorise 6x² + 11x + 3 completely.', '6x^2+11x+3', 'non-monic-factorisation', 'higher'),
  expressionQuestion('q-alg-07', 'Factorise 12x² − 7x − 10.', '12x^2-7x-10', 'non-monic-factorisation', 'higher'),
  expressionQuestion('q-alg-08', 'Factorise 3x² + 21x + 30, including the common factor.', '3x^2+21x+30', 'common-factors', 'higher'),
  expressionQuestion('q-alg-09', 'Factorise 4x² − 36 completely.', '4x^2-36', 'common-factors', 'higher'),
  expressionQuestion('q-alg-10', 'Factorise x² + 7x + 12.', 'x^2+7x+12', 'monic-factorisation', 'foundation'),
  expressionQuestion('q-alg-11', 'Factorise x² − 5x − 14.', 'x^2-5x-14', 'monic-factorisation', 'gcse'),
  expressionQuestion('q-alg-12', 'Factorise x² − 9.', 'x^2-9', 'monic-factorisation', 'foundation'),
  expressionQuestion('q-alg-13', 'Factorise 2x² + 7x + 3.', '2x^2+7x+3', 'non-monic-factorisation', 'higher'),
  expressionQuestion('q-alg-14', 'Factorise x² + 10x + 25.', 'x^2+10x+25', 'monic-factorisation', 'gcse'),
  expressionQuestion('q-alg-15', 'Factorise 6x² − 7x − 3.', '6x^2-7x-3', 'non-monic-factorisation', 'advanced'),
  expressionQuestion('q-alg-16', 'Factorise 8x² + 12x + 4, extracting common factors fully.', '8x^2+12x+4', 'common-factors', 'higher'),
]

const choices: Question[] = [
  choice({
    id: 'q-concept-01',
    concept: 'constraints',
    difficulty: 'foundation',
    competency: 'conceptual',
    prompt: 'Why does knowing only the sum of two numbers fail to determine them?',
    choices: [
      { id: 'a', text: 'Many different pairs can share a sum. A second independent constraint is required.' },
      { id: 'b', text: 'Addition is not commutative.' },
      { id: 'c', text: 'A sum is defined only for positive numbers.' },
    ],
    correctChoiceIds: ['a'],
    hints: ['Think of 5 + 6 and 4 + 7.', 'Each choice of the first number determines a second number with the same sum.', 'The graph of a + b = S is a whole line of pairs, not a single point.', 'A product, or another independent condition, cuts that line down to the solutions of the problem.'],
    solution: 'The condition a + b = S describes infinitely many real pairs. A second constraint such as ab = P is needed before a pair is determined.',
  }),
  choice({
    id: 'q-concept-02',
    concept: 'square-root-bound',
    difficulty: 'gcse',
    competency: 'conceptual',
    prompt: 'Why may a search for positive factor pairs of P stop at √P?',
    choices: [
      { id: 'a', text: 'If 0 < a ≤ b and ab = P, then a ≤ √P. Later factors repeat earlier pairs in reverse.' },
      { id: 'b', text: 'Prime numbers have no factors.' },
      { id: 'c', text: '√P is always an integer.' },
    ],
    correctChoiceIds: ['a'],
    hints: ['Assume the first factor is the smaller one.', 'Then a² ≤ ab = P.', 'Taking positive square roots preserves the inequality.', 'So every unordered pair has already appeared once the smaller factor passes √P.'],
    solution: 'From 0 < a ≤ b and ab = P it follows that a² ≤ P, hence a ≤ √P. The bound is a completeness result, not a guess.',
  }),
  choice({
    id: 'q-concept-03',
    concept: 'area-perimeter',
    difficulty: 'higher',
    competency: 'conceptual',
    prompt: 'For a fixed positive product, when is the sum of two positive numbers least?',
    choices: [
      { id: 'a', text: 'When the absolute difference is zero, so the numbers are equal.' },
      { id: 'b', text: 'When one number is 1.' },
      { id: 'c', text: 'When the numbers are prime.' },
    ],
    correctChoiceIds: ['a'],
    hints: ['Use S² = (a − b)² + 4P.', 'P is fixed, so S² is least when (a − b)² is least.', 'A square is at least zero.', 'The least value is 0, when a = b.'],
    solution: 'S² = (a − b)² + 4P. With P fixed and a, b positive, the least sum occurs when a − b = 0.',
  }),
  choice({
    id: 'q-concept-04',
    concept: 'discriminant',
    difficulty: 'higher',
    competency: 'conceptual',
    prompt: 'Why does a negative discriminant rule out real solutions?',
    choices: [
      { id: 'a', text: 'D = (a − b)², and a square of a real number cannot be negative.' },
      { id: 'b', text: 'Negative numbers have no factors.' },
      { id: 'c', text: 'The quadratic formula forbids subtraction.' },
    ],
    correctChoiceIds: ['a'],
    hints: ['The derivation gives (a − b)² = S² − 4P.', 'The left side is a square.', 'A real square is zero or positive.', 'If D < 0, no real a and b can satisfy both constraints.'],
    solution: 'For real a and b, (a − b)² = D. A negative value is impossible for a real square, so the constraints have no real solution.',
  }),
  choice({
    id: 'q-concept-05',
    concept: 'midpoint',
    difficulty: 'gcse',
    competency: 'conceptual',
    prompt: 'Why is the midpoint of the two numbers half their sum?',
    choices: [
      { id: 'a', text: 'If the numbers are m − r and m + r, their sum is 2m, so m = S/2.' },
      { id: 'b', text: 'The midpoint is the product.' },
      { id: 'c', text: 'Half the sum is the discriminant.' },
    ],
    correctChoiceIds: ['a'],
    hints: ['Write the numbers as equally spaced about m.', 'Add them.', 'The distances cancel.', 'The sum is twice the midpoint.'],
    solution: '(m − r) + (m + r) = 2m. Therefore the midpoint is S/2, whether or not the numbers are integers.',
  }),
  choice({
    id: 'q-concept-06',
    concept: 'bracket-roots',
    difficulty: 'higher',
    competency: 'conceptual',
    prompt: 'In (x + 3)(x + 8) = 0, what are the roots?',
    choices: [
      { id: 'a', text: '−3 and −8. The bracket constants are 3 and 8.' },
      { id: 'b', text: '3 and 8. The roots are the bracket constants.' },
      { id: 'c', text: '11 and 24.' },
    ],
    correctChoiceIds: ['a'],
    hints: ['A product is zero when one factor is zero.', 'x + 3 = 0 gives x = −3.', 'x + 8 = 0 gives x = −8.', 'The constants in the brackets are the negations of the roots.'],
    solution: 'The equation holds when x + 3 = 0 or x + 8 = 0, so the roots are −3 and −8. The numbers 3 and 8 are bracket constants, not roots.',
  }),
  choice({
    id: 'q-concept-07',
    concept: 'non-monic-factorisation',
    difficulty: 'higher',
    competency: 'conceptual',
    prompt: 'In the AC method, why must the two middle contributions multiply to AC?',
    choices: [
      { id: 'a', text: 'They are the cross terms of (ax + p)(cx + q), and pq · ac = AC when the factors multiply to A and C in that arrangement.' },
      { id: 'b', text: 'Because A and C are always equal.' },
      { id: 'c', text: 'Because the discriminant must be a square before any split is tried.' },
    ],
    correctChoiceIds: ['a'],
    hints: ['Expand (ax + p)(cx + q).', 'The product of the outer coefficients is A, and the product of the constants is C.', 'The two middle contributions are aq and pc.', 'Their product is ac · pq = AC.'],
    solution: 'If (ax + p)(cx + q) expands to Ax² + Bx + C, the middle pieces aq and pc add to B and multiply to ac·pq = AC.',
  }),
  choice({
    id: 'q-concept-08',
    concept: 'vieta',
    difficulty: 'advanced',
    competency: 'conceptual',
    prompt: 'For Ax² + Bx + C = 0, with A ≠ 0, the sum of the roots is',
    choices: [
      { id: 'a', text: '−B/A' },
      { id: 'b', text: 'C/A' },
      { id: 'c', text: 'B/A' },
    ],
    correctChoiceIds: ['a'],
    hints: ['Divide through by A to make the polynomial monic.', 'The monic equation is x² + (B/A)x + C/A = 0.', 'For x² − Sx + P = 0 the sum of roots is S.', 'Matching coefficients gives S = −B/A.'],
    solution: 'Dividing by A produces x² − (−B/A)x + C/A = 0. Vieta’s formulas therefore give the sum of the roots as −B/A and the product as C/A.',
  }),
]

const moreChoices: Question[] = [
  choice({
    id: 'q-choice-09',
    concept: 'divisibility',
    difficulty: 'foundation',
    competency: 'reasoning',
    prompt: 'Which statement about 1 is correct?',
    choices: [
      { id: 'a', text: '1 is neither prime nor composite.' },
      { id: 'b', text: '1 is prime.' },
      { id: 'c', text: '1 is composite.' },
    ],
    correctChoiceIds: ['a'],
    hints: ['A prime has exactly two positive divisors.', '1 has only one positive divisor.', 'A composite number has a positive factor other than 1 and itself.', '1 fits neither definition.'],
    solution: '1 has exactly one positive divisor, itself. It is not prime and it is not composite.',
  }),
  choice({
    id: 'q-choice-10',
    concept: 'number-classification',
    difficulty: 'gcse',
    competency: 'conceptual',
    prompt: 'Which description fits (7 + √5)/2?',
    choices: [
      { id: 'a', text: 'Real and irrational.' },
      { id: 'b', text: 'Integer.' },
      { id: 'c', text: 'Non-real complex.' },
    ],
    correctChoiceIds: ['a'],
    hints: ['√5 is real but not an integer.', 'Dividing by 2 does not cancel the irrational part.', 'The value is not a ratio of integers.', 'It is real, so it is not a non-real complex number.'],
    solution: '(7 + √5)/2 is real. It is not rational, because √5 is irrational, so it is an irrational real number.',
  }),
  choice({
    id: 'q-choice-11',
    concept: 'strategy',
    difficulty: 'gcse',
    competency: 'reasoning',
    prompt: 'A product is 24 and the sum is 11. Which judgement is fairest?',
    choices: [
      { id: 'a', text: 'Enumeration and the direct formula both work. Enumeration is shorter here.' },
      { id: 'b', text: 'Only the quadratic formula is valid.' },
      { id: 'c', text: 'No method can prove the pair is unique.' },
    ],
    correctChoiceIds: ['a'],
    hints: ['There are only four positive unordered pairs.', 'One of them adds to 11.', 'The formula gives the same pair and also proves uniqueness over the reals.', 'A small familiar product does not make the formula wrong; it makes listing efficient.'],
    solution: 'Both methods are valid. Listing the pairs of 24 is the shorter route, while D = 25 proves there is no other real pair.',
  }),
  choice({
    id: 'q-choice-12',
    concept: 'complex-numbers',
    difficulty: 'extension',
    competency: 'conceptual',
    prompt: 'If S = 6 and P = 13, the solutions are',
    choices: [
      { id: 'a', text: '3 + 2i and 3 − 2i.' },
      { id: 'b', text: '6 and 13.' },
      { id: 'c', text: 'There is no exact form.' },
    ],
    correctChoiceIds: ['a'],
    hints: ['D = 36 − 52 = −16.', '√(−16) = 4i in the complex sense used here.', 'Divide 6 ± 4i by 2.', 'The results are conjugates, and this is an extension beyond GCSE.'],
    solution: 'D = −16, so the solutions are (6 ± 4i)/2 = 3 ± 2i. They are not real.',
  }),
]

const multis: Question[] = [0, 1, 2, 3, 4, 5, 6, 7].map((index) => ({
  id: `q-multi-${index + 1}`,
  concept: 'factor-pairs' as const,
  difficulty: 'gcse' as const,
  competency: 'reasoning' as const,
  format: 'multi' as const,
  prompt: `Select every unordered positive factor pair of ${[24, 36, 18, 12, 30, 48, 60, 16][index]}.`,
  marks: 1,
  choices: pairChoices([24, 36, 18, 12, 30, 48, 60, 16][index] ?? 24),
  correctChoiceIds: correctPairs([24, 36, 18, 12, 30, 48, 60, 16][index] ?? 24),
  hints: [
    'Include 1 and the number itself.',
    'Stop once the smaller factor passes the square root, but still include a square pair once.',
    'A reversed copy is the same unordered pair.',
    'Check that each selected pair multiplies to the target and that no pair at or below the square root is missing.',
  ] as [string, string, string, string],
  solution: `The complete list is ${correctPairs([24, 36, 18, 12, 30, 48, 60, 16][index] ?? 24).join(', ')}.`,
}))

function pairChoices(n: number): { id: string; text: string }[] {
  const genuine = correctPairs(n).map((id) => ({ id, text: id.replace(',', ' and ') }))
  const distractors = [
    { id: `bad-${n}`, text: `2 and ${n}` },
    { id: `rev-${n}`, text: `${n} and 1, listed again as a different pair` },
  ]
  return [...genuine, ...distractors.filter((item) => !genuine.some((pair) => pair.id === item.id))]
}

function correctPairs(n: number): string[] {
  const pairs: string[] = []
  for (let factor = 1; factor * factor <= n; factor += 1) {
    if (n % factor === 0) pairs.push(`${factor},${n / factor}`)
  }
  return pairs
}

const orders: Question[] = [
  {
    id: 'q-order-01',
    concept: 'identities',
    difficulty: 'higher',
    competency: 'reasoning',
    format: 'order',
    prompt: 'Order the derivation of (a − b)² = S² − 4P.',
    marks: 2,
    order: [
      { id: 'expand-sum', text: 'Expand (a + b)² = a² + 2ab + b².' },
      { id: 'expand-diff', text: 'Expand (a − b)² = a² − 2ab + b².' },
      { id: 'subtract', text: 'Subtract to obtain (a + b)² − (a − b)² = 4ab.' },
      { id: 'rearrange', text: 'Rearrange and substitute S and P.' },
    ],
    correctOrder: ['expand-sum', 'expand-diff', 'subtract', 'rearrange'],
    hints: [
      'Begin from the two square identities.',
      'The cross terms are the parts that do not cancel.',
      'Subtraction produces 4ab.',
      'Only then replace a + b by S and ab by P.',
    ],
    solution: 'Expand both squares, subtract, rearrange to (a − b)² = (a + b)² − 4ab, then substitute the known sum and product.',
  },
  {
    id: 'q-order-02',
    concept: 'completing-square',
    difficulty: 'higher',
    competency: 'reasoning',
    format: 'order',
    prompt: 'Order the completing-the-square argument for x² + bx + c = 0.',
    marks: 2,
    order: [
      { id: 'move', text: 'Move the constant to the other side.' },
      { id: 'half', text: 'Add (b/2)² to both sides.' },
      { id: 'square', text: 'Write the left side as (x + b/2)².' },
      { id: 'root', text: 'Take square roots and solve for x.' },
    ],
    correctOrder: ['move', 'half', 'square', 'root'],
    hints: ['The constant is not part of the square yet.', 'The number added is the square of half the coefficient of x.', 'That choice makes a perfect square.', 'Square roots come after the square is visible.'],
    solution: 'Move c, add (b/2)², recognise the square, then take square roots.',
  },
]

const errors: Question[] = [
  {
    id: 'q-error-01',
    concept: 'direct-method',
    difficulty: 'higher',
    competency: 'reasoning',
    format: 'error',
    prompt: 'A student writes: for sum 11 and product 24, D = 25, so the numbers are 11 + 5 and 11 − 5, that is 16 and 6. Which faults are actually present?',
    marks: 2,
    errorOptions: [
      { id: 'discriminant', text: 'The discriminant 25 is wrong.' },
      { id: 'no-half', text: 'The student did not divide by two.' },
      { id: 'sign', text: 'The product was treated as negative.' },
    ],
    correctErrorIds: ['no-half'],
    hints: [
      'Check D = 121 − 96 before looking at the final pair.',
      'The formula is (S ± √D)/2, not S ± √D.',
      '16 and 6 add to 22, not 11.',
      'The discriminant is right and the signs are right. The missing step is division by two.',
    ],
    solution: 'D = 25 is correct. The values 16 and 6 are twice as far from the origin of the formula as they should be. Dividing by two gives 8 and 3.',
  },
  {
    id: 'q-error-02',
    concept: 'bracket-roots',
    difficulty: 'higher',
    competency: 'reasoning',
    format: 'error',
    prompt: 'A student factorises x² + 11x + 24 as (x − 3)(x − 8). Which faults are present?',
    marks: 2,
    errorOptions: [
      { id: 'signs', text: 'The bracket signs are the signs of the roots rather than the constants.' },
      { id: 'product', text: 'The constants do not multiply to 24.' },
      { id: 'order', text: 'The bracket order is the only problem.' },
    ],
    correctErrorIds: ['signs'],
    hints: [
      'Expand (x − 3)(x − 8).',
      'The product of −3 and −8 is still 24, so the product alone does not reveal the fault.',
      'The middle term becomes −11x, not +11x.',
      'Order would not change the expansion. The signs of the constants are reversed.',
    ],
    solution: '(x − 3)(x − 8) = x² − 11x + 24. The constants should be +3 and +8. Their order does not matter.',
  },
  {
    id: 'q-error-03',
    concept: 'common-factors',
    difficulty: 'higher',
    competency: 'reasoning',
    format: 'error',
    prompt: 'A student leaves 3x² + 21x + 30 as (3x + 6)(x + 5). Which faults are present?',
    marks: 2,
    errorOptions: [
      { id: 'common', text: 'A common factor remains inside a bracket.' },
      { id: 'not-equivalent', text: 'The expression is not even equivalent.' },
      { id: 'signs', text: 'The signs of 6 and 5 disagree with the polynomial.' },
    ],
    correctErrorIds: ['common'],
    hints: [
      'Expand (3x + 6)(x + 5) before deciding it is unrelated.',
      'The expansion matches 3x² + 21x + 30.',
      'Look at the first bracket.',
      '3x + 6 still has a factor of 3. The complete form is 3(x + 2)(x + 5).',
    ],
    solution: 'The written product is equivalent, but 3x + 6 = 3(x + 2). Complete factorisation is 3(x + 2)(x + 5).',
  },
]

const steps: Question[] = [
  {
    id: 'q-step-01',
    concept: 'direct-method',
    difficulty: 'higher',
    competency: 'algebra',
    format: 'steps',
    prompt: 'For sum 11 and product 24, give the discriminant, then the two numbers. Separate the answers with |. Example shape: 25 | 8 and 3',
    marks: 2,
    steps: [
      { id: 'd', prompt: 'Discriminant', answer: '25', kind: 'numeric' },
      { id: 'pair', prompt: 'The two numbers', answer: '11|24', kind: 'pair' },
    ],
    hints: [
      'Square the sum before subtracting four times the product.',
      '121 − 96 is the discriminant.',
      'Then take the square root and divide the two combinations by two.',
      'Write the discriminant, a vertical bar, then the two numbers.',
    ],
    solution: 'D = 25. The numbers are 8 and 3, in either order.',
  },
  {
    id: 'q-step-02',
    concept: 'discriminant',
    difficulty: 'higher',
    competency: 'algebra',
    format: 'steps',
    prompt: 'For sum 10 and product 26, enter the discriminant, then the number of distinct real solutions, separated by |. The second value is 0 when there are no real solutions.',
    marks: 2,
    steps: [
      { id: 'd', prompt: 'Discriminant', answer: '-4', kind: 'numeric' },
      { id: 'count', prompt: 'Number of distinct real solutions', answer: '0', kind: 'numeric' },
    ],
    hints: [
      'D = S² − 4P.',
      '100 − 104 is negative.',
      'A negative discriminant gives no real solution.',
      'The two step answers are the discriminant and then 0.',
    ],
    solution: 'D = −4. There are no real solutions, so the count of distinct real solutions is 0. The extension form would be 5 ± i.',
  },
]

const reasoning: Question[] = [
  {
    id: 'q-reflect-01',
    concept: 'constraints',
    difficulty: 'gcse',
    competency: 'conceptual',
    format: 'reasoning',
    prompt: 'Explain why one constraint is not enough, and why the sum and product together can be enough.',
    marks: 0,
    reasoning: {
      prompts: ['What remains free if only the sum is known?', 'What does the discriminant decide?'],
      rubric: ['Says that a + b = S gives infinitely many pairs.', 'Explains that D > 0, D = 0 and D < 0 classify the product constraint.', 'Does not claim the assessment measures intelligence.'],
    },
    hints: ['Use the language of constraints, not of tricks.', 'A line of pairs is reduced by a second condition.', 'Mention uniqueness when D > 0: two numbers, one unordered pair.', 'Compare your note with the model answer afterwards.'],
    solution: 'The sum alone leaves one degree of freedom. The product fixes the discriminant. When that discriminant is positive there is exactly one unordered real pair; when it is zero the numbers are equal; when it is negative there is no real pair.',
  },
  {
    id: 'q-reflect-02',
    concept: 'square-root-bound',
    difficulty: 'higher',
    competency: 'conceptual',
    format: 'reasoning',
    prompt: 'Explain why enumeration of positive factor pairs may stop at the square root, and why that argument is a proof rather than a convenient habit.',
    marks: 0,
    reasoning: {
      prompts: ['Where is the inequality a² ≤ P used?', 'What would be lost if the search stopped earlier?'],
      rubric: ['States the assumption 0 < a ≤ b.', 'Derives a ≤ √P.', 'Explains that stopping earlier could omit a pair.'],
    },
    hints: ['Name the assumption about order.', 'Square the smaller factor.', 'Take positive square roots.', 'Connect the bound to completeness.'],
    solution: 'If the smaller factor exceeded √P, the larger one would be smaller than the smaller one, a contradiction. Every pair is therefore found by the time the smaller factor reaches √P.',
  },
]

const numeric: Question[] = [
  ['n01', 'For S = 11 and P = 24, the discriminant is', '25', 'discriminant'],
  ['n02', 'For S = 10 and P = 26, the discriminant is', '-4', 'discriminant'],
  ['n03', 'For S = 14 and P = 49, the discriminant is', '0', 'discriminant'],
  ['n04', 'For S = 7 and P = 11, the discriminant is', '5', 'discriminant'],
  ['n05', 'The positive square-root bound for a search of the factors of 24, rounded down, is', '4', 'square-root-bound'],
  ['n06', 'How many unordered positive factor pairs does 24 have?', '4', 'factor-pairs'],
  ['n07', 'How many unordered positive factor pairs does a prime have?', '1', 'divisibility'],
  ['n08', 'For S = 8 and P = 12, the midpoint is', '4', 'midpoint'],
  ['n09', 'The product of 3 + 2i and 3 − 2i is', '13', 'complex-numbers'],
  ['n10', 'Each side of a square of area 24 is exactly', '2*sqrt(6)', 'area-perimeter'],
  ['n11', 'For S = 5 and P = -24, the discriminant is', '121', 'discriminant'],
  ['n12', 'For S = 0 and P = -49, the absolute difference of the two numbers is', '14', 'direct-method'],
  ['n13', 'How many unordered positive factor pairs does 36 have, counting the square pair once?', '5', 'factor-pairs'],
  ['n14', 'The floor of the square root of 36, which is the largest divisor that must be tested, is', '6', 'square-root-bound'],
  ['n15', 'For S = 6 and P = 5, the midpoint is', '3', 'midpoint'],
  ['n16', 'A rectangle of width 4 and height 6 has area', '24', 'area-perimeter'],
  ['n17', 'The same rectangle has perimeter', '20', 'area-perimeter'],
  ['n18', 'For the monic quadratic with roots 3 and 8, the coefficient of x is the sum', '11', 'quadratic-roots'],
  ['n19', 'For that same quadratic, the constant term is the product', '24', 'quadratic-roots'],
  ['n20', 'Vieta says the product of the roots of x² − 5x + 6 = 0 is', '6', 'vieta'],
  ['n21', 'The sum of the roots of x² − 5x + 6 = 0 is', '5', 'vieta'],
  ['n22', 'How many positive unordered factor pairs does the prime 29 have?', '1', 'divisibility'],
].map(([id, prompt, exact, concept]) => ({
  id: `q-${id}`,
  concept: concept as ConceptId,
  difficulty: 'gcse' as const,
  competency: 'fluency' as const,
  format: 'numeric' as const,
  prompt: String(prompt),
  marks: 1,
  numeric: { exact: String(exact) },
  hints: [
    'Identify whether the question asks for a discriminant, a count, a midpoint or a simplified radical.',
    'A discriminant is S² − 4P. A midpoint is S/2.',
    'Keep an exact radical exact. Do not replace it by a rounded decimal.',
    'Check the arithmetic once more before entering the value. Fractions and sqrt() are allowed.',
  ] as [string, string, string, string],
  solution: `The exact value is ${exact}.`,
}))

export const questions: Question[] = [
  ...pairs,
  ...expressions,
  ...choices,
  ...moreChoices,
  ...multis,
  ...orders,
  ...errors,
  ...steps,
  ...reasoning,
  ...numeric,
]

export const questionById = new Map(questions.map((question) => [question.id, question]))

export const FINAL_ASSESSMENT_IDS = [
  'q-p01', 'q-p02', 'q-p04', 'q-p05', 'q-p07', 'q-p08', 'q-p11', 'q-p12',
  'q-order-01', 'q-order-02', 'q-error-01', 'q-error-02', 'q-error-03', 'q-multi-1', 'q-multi-2', 'q-choice-11',
  'q-concept-01', 'q-concept-02', 'q-concept-03', 'q-concept-04', 'q-concept-05', 'q-concept-06', 'q-concept-07', 'q-concept-08',
  'q-alg-01', 'q-alg-02', 'q-alg-05', 'q-alg-06', 'q-alg-08', 'q-alg-09', 'q-step-01', 'q-step-02',
]

export function getQuestion(id: string): Question {
  const question = questionById.get(id)
  if (!question) throw new Error(`Unknown question ${id}`)
  return question
}
