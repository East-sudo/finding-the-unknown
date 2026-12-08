import type { Question } from '../../types/question.ts'
import type { LessonSection, WorkedExample } from '../schema.ts'
import { assemble, choice, example, expression, hints, numeric, reflection } from './author.ts'

const courseId = 'understanding-algebra'

function factorise(id: string, polynomial: string, answer: string, why: string, followUp?: string): Question {
  return expression(id, `Factorise ${polynomial}.`, polynomial, 'factorised-integer', 'monic-factorisation', `${answer}\n${why}`, hints(
    'For x² + Bx + C, find two numbers with sum B and product C.',
    why,
    'Check the pair by adding and multiplying before you write the brackets.',
    `One factorisation is ${answer}.`,
  ), followUp)
}

const examples: WorkedExample[] = [
  example('ua4-ex-1', 'The course challenge as a quadratic', 'Factorise x² + 11x + 24.', [
    { text: 'The positive factor pairs of 24 are 1 and 24, 2 and 12, 3 and 8, 4 and 6.', latex: '3 + 8 = 11' },
    { text: 'So the brackets are x + 3 and x + 8.', latex: 'x^2 + 11x + 24 = (x + 3)(x + 8)' },
  ], 'Either bracket order is the same factorisation.'),
  example('ua4-ex-2', 'Another positive pair', 'Factorise x² + 7x + 12.', [
    { text: '3 and 4 multiply to 12 and add to 7.', latex: 'x^2 + 7x + 12 = (x + 3)(x + 4)' },
  ], '1 and 12, and 2 and 6, are the other positive pairs, and neither adds to 7.'),
  example('ua4-ex-3', 'Two negative constants', 'Factorise x² − 9x + 20.', [
    { text: 'A positive product and a negative sum means both numbers are negative.', latex: 'x^2 - 9x + 20 = (x - 4)(x - 5)' },
  ], '−4 and −5 add to −9 and multiply to 20.'),
  example('ua4-ex-4', 'A negative constant', 'Factorise x² + 2x − 15.', [
    { text: 'The signs differ. The positive number has the greater absolute value because the sum is positive.', latex: 'x^2 + 2x - 15 = (x + 5)(x - 3)' },
  ], '5 and −3 add to 2 and multiply to −15.'),
  example('ua4-ex-5', 'The opposite sum', 'Factorise x² − 2x − 15.', [
    { text: 'The product is the same, but the negative number now has the greater absolute value.', latex: 'x^2 - 2x - 15 = (x - 5)(x + 3)' },
  ], 'Compare this carefully with the previous example. The constant is the same and the middle sign has changed.'),
  example('ua4-ex-6', 'A repeated factor', 'Factorise x² + 6x + 9.', [
    { text: '3 and 3 add to 6 and multiply to 9.', latex: 'x^2 + 6x + 9 = (x + 3)^2' },
  ], 'The discriminant is zero, so the two numbers are equal.'),
  example('ua4-ex-7', 'A zero constant', 'Factorise x² + 5x.', [
    { text: 'There is no constant term, so zero is one of the numbers.', latex: 'x^2 + 5x = x(x + 5)' },
  ], 'The product of the bracket constants is 0.'),
  example('ua4-ex-8', 'No integer factorisation', 'Investigate x² + 4x + 7.', [
    { text: 'D = 16 − 28 = −12.', latex: 'D = B^2 - 4C' },
  ], 'A negative discriminant means there is no real pair, so there is certainly no integer pair. The expression is left unfactorised over the reals.'),
]

const guided = [
  choice('ua4-g1', 'In Ax² + Bx + C, which term is the quadratic term?', ['Ax²', 'Bx', 'C'], 'a', 'monic-factorisation', 'The quadratic term contains x². A monic quadratic has A = 1.', hints('Look at the power.', 'x² is the quadratic term.', 'Bx is linear and C is constant.', 'Ax² is the quadratic term.')),
  numeric('ua4-g2', 'How many positive factor pairs does 24 have?', '4', 'factor-pairs', '4\nThe pairs are 1 and 24, 2 and 12, 3 and 8, 4 and 6.', hints('Start at 1 and stop at the square root.', 'Test 1, 2, 3 and 4.', 'Each divides 24.', 'There are 4 positive pairs.')),
  factorise('ua4-g3', 'x^2 + 11x + 24', '(x + 3)(x + 8)', '3 and 8 are the pair with sum 11 and product 24.'),
  factorise('ua4-g4', 'x^2 + 7x + 12', '(x + 3)(x + 4)', '3 and 4 add to 7 and multiply to 12.'),
  numeric('ua4-g5', 'For sum 11 and product 24, what is D = S² − 4P?', '25', 'discriminant', '25\n121 − 96 = 25.', hints('Square the sum first.', '11² = 121 and 4 × 24 = 96.', 'Subtract.', 'D = 25.')),
  numeric('ua4-g6', 'The two numbers with sum 11 and product 24 sit around the midpoint S/2. What is that midpoint?', '5.5', 'midpoint', '5.5\n11 ÷ 2 = 5.5. The numbers are 3 and 8, equally spaced about 5.5.', hints('The midpoint is half the sum.', 'Divide 11 by 2.', 'The result is a half.', 'The midpoint is 5.5.')),
  factorise('ua4-g7', 'x^2 + 6x + 9', '(x + 3)^2', 'The pair is 3 and 3.'),
  choice('ua4-g8', 'The equation (x + 3)(x + 8) = 0 has solutions', ['x = −3 or x = −8', 'x = 3 or x = 8', 'x = −11 or x = 24'], 'a', 'quadratic-roots', 'A product is zero when a factor is zero. The roots are the negations of the bracket constants.', hints('Use the zero-product principle.', 'x + 3 = 0 or x + 8 = 0.', 'Subtract the constants.', 'The roots are −3 and −8.')),
]

const independent = [
  factorise('ua4-i1', 'x^2 - 9x + 20', '(x - 4)(x - 5)', 'Both numbers are negative.'),
  factorise('ua4-i2', 'x^2 + 2x - 15', '(x + 5)(x - 3)', 'The signs differ and the positive number is larger in magnitude.'),
  factorise('ua4-i3', 'x^2 - 2x - 15', '(x - 5)(x + 3)', 'The signs differ and the negative number is larger in magnitude.'),
  factorise('ua4-i4', 'x^2 + 5x', 'x(x + 5)', 'One bracket constant is zero.'),
  factorise('ua4-i5', 'x^2 + 10x + 25', '(x + 5)^2', '5 and 5 add to 10 and multiply to 25.'),
  factorise('ua4-i6', 'x^2 + 9x + 20', '(x + 4)(x + 5)', '4 and 5 add to 9 and multiply to 20.'),
  factorise('ua4-i7', 'x^2 - 8x + 12', '(x - 2)(x - 6)', '−2 and −6 add to −8 and multiply to 12.'),
  factorise('ua4-i8', 'x^2 + x - 12', '(x + 4)(x - 3)', '4 and −3 add to 1 and multiply to −12.'),
  numeric('ua4-i9', 'What is the discriminant of x² + 4x + 7?', '-12', 'discriminant', '−12\n16 − 28 = −12, so there is no real factor pair.', hints('Use B² − 4C.', '4² = 16 and 4 × 7 = 28.', '16 − 28 is negative.', 'The discriminant is −12.')),
  choice('ua4-i10', 'A discriminant of zero means', ['one repeated real solution', 'two distinct real solutions', 'no real solutions'], 'a', 'discriminant', 'The two formulas agree when the square root is zero, so there is one repeated real solution.', hints('Look at (S ± √D) / 2.', 'The square root of zero is zero.', 'The two formulas agree.', 'There is one repeated real solution.'), 'State what a positive discriminant means.'),
  choice('ua4-i11', 'For integer S and P, an integer pair also needs', ['D to be a perfect square, and S and √D to have the same parity', 'D to be negative', 'S to be a square'], 'a', 'number-classification', 'The square root must be an integer, and adding it to S must be divisible by 2.', hints('The formulas divide by 2.', '√D needs to be an integer for an integer pair.', 'S and √D must both be even or both odd.', 'D is a perfect square and the parity matches.')),
  factorise('ua4-i12', 'x^2 - 4', '(x - 2)(x + 2)', 'The sum is zero and the product is −4.'),
]

const conceptual = [
  choice('ua4-c1', 'A monic quadratic in this lesson has', ['leading coefficient 1', 'no constant term', 'a negative discriminant'], 'a', 'monic-factorisation', 'Monic means the coefficient of x² is 1.', hints('Look at A in Ax² + Bx + C.', 'Monic fixes A.', 'A = 1.', 'The leading coefficient is 1.')),
  choice('ua4-c2', 'Why must both conditions be used together?', ['Many pairs have the right product, and only one of those pairs has the right sum.', 'The sum is enough on its own.', 'The product is enough on its own.'], 'a', 'constraints', 'The factor pairs of 24 show four candidates. The sum selects one.', hints('List more than one factor pair.', 'Their sums differ.', 'Both constraints are doing work.', 'The sum selects among the pairs.')),
  choice('ua4-c3', 'From (x + a)(x + b) = x² + (a + b)x + ab, the factorisation of x² + Bx + C asks for', ['a + b = B and ab = C', 'a + b = C and ab = B', 'a = B and b = C'], 'a', 'vieta', 'The sum is the middle coefficient and the product is the constant.', hints('Match the coefficients.', 'The middle one is the sum.', 'The constant is the product.', 'a + b = B and ab = C.')),
  choice('ua4-c4', 'Why does (a − b)² = S² − 4P?', ['(a + b)² − (a − b)² = 4ab, so (a − b)² = S² − 4P.', 'Because a square root is always a half.', 'Because a and b are positive.'], 'a', 'direct-method', 'Expanding and subtracting isolates 4ab.', hints('Expand both squares.', 'Subtract.', 'The cross terms leave 4ab.', 'Then replace the sum and the product.')),
  choice('ua4-c5', 'D < 0 means', ['no real pair', 'a repeated real pair', 'two integer pairs'], 'a', 'discriminant', 'A negative number has no real square root.', hints('The formula needs √D.', 'A negative number is not a real square.', 'There is no real pair.', 'D < 0 means no real pair.')),
  choice('ua4-c6', 'The graph of y = x² + 11x + 24 crosses the x-axis at', ['the roots −3 and −8', 'the bracket constants 3 and 8', 'the sum and the product'], 'a', 'quadratic-roots', 'The intercepts are the solutions of the equation, which are the negations of the bracket constants.', hints('Set y = 0.', 'Use the zero-product principle.', 'Solve x + 3 = 0.', 'The intercepts are the roots, not the bracket constants.')),
  choice('ua4-c7', 'x² + 11x + 24 and x² + 11x + 24 = 0 differ because', ['the first is an expression and the second is an equation', 'they have different factorisations', 'only the equation can be expanded'], 'a', 'strategy', 'Factorising the expression rewrites it. The equation asks for the values that make it zero.', hints('Look for the equals sign.', 'One names a quantity.', 'The other asserts that the quantity is zero.', 'One is an expression and the other is an equation.')),
  choice('ua4-c8', 'An irrational pair can occur when', ['D is positive but not a perfect square', 'D is a perfect square and the parity matches', 'C = 0'], 'a', 'number-classification', 'The square root is then real but not an integer.', hints('Separate real from integer.', 'A positive D gives real numbers.', 'A non-square gives an irrational root.', 'D is positive but not a perfect square.')),
]

const misconception = [
  choice('ua4-m1', 'A student factorises x² + 7x + 12 as (x + 2)(x + 6). What was checked?', ['The product, but not the sum. 2 + 6 = 8, not 7.', 'The sum, but not the product.', 'Neither condition.'], 'a', 'factor-pairs', '2 × 6 = 12, but the sum is 8. The pair is 3 and 4.', hints('Test both conditions.', 'The product is 12.', 'The sum is 8, not 7.', 'Only the product was right.'), 'Factorise x² + 8x + 12, where 2 and 6 do work.'),
  choice('ua4-m2', 'A student gives the roots 3 and 8 as the factorisation of x² + 11x + 24. What was confused?', ['The roots were written in place of the bracket constants.', 'The sum was used as a bracket.', 'The expression has no factors.'], 'a', 'bracket-roots', 'The factorisation is (x + 3)(x + 8). The roots of the equation are −3 and −8.', hints('Compare (x + 3) with the root −3.', 'The signs are opposite.', 'The student used the roots as the constants.', 'Bracket constants and roots were exchanged.'), 'State the roots of (x + 1)(x + 6) = 0.'),
  choice('ua4-m3', 'A student stops after finding that 1 and 24 multiply to 24. What is missing?', ['The sum has not been checked.', '24 has no other factors.', 'The pair must include 0.'], 'a', 'constraints', 'A factor pair is only a candidate until the sum matches.', hints('There are several pairs.', 'Each has a sum.', 'Only one sum is 11.', 'The sum still has to be checked.'), 'Which positive pair of 18 adds to 9?'),
  choice('ua4-m4', 'A student says x² + 4x + 7 = (x + 4)(x + 7). Why does expansion reject it?', ['The product would be 28, not 7, and the sum would be 11, not 4.', 'The discriminant is positive.', 'Every quadratic factorises over the integers.'], 'a', 'monic-factorisation', 'The coefficients do not match, and D = −12 confirms there is no real pair.', hints('Expand the proposal.', 'Compare the constant.', 'Then compare the middle.', 'Neither coefficient matches.')),
  choice('ua4-m5', 'A student treats x² + 5x as prime because it has no constant pair from a non-zero number. What was missed?', ['Zero is a possible bracket constant, so x is a factor.', 'The leading coefficient is not 1.', 'The middle term must be even.'], 'a', 'monic-factorisation', 'x² + 5x = x(x + 5).', hints('The constant term is zero.', 'A product of zero needs a zero factor.', 'x is that factor.', 'Zero was missed.'), 'Factorise x² − 7x.'),
  choice('ua4-m6', 'A student says a negative discriminant means the quadratic was expanded wrongly. What is the distinction?', ['A negative discriminant describes the number of real solutions. It is not an arithmetic error.', 'It means the leading coefficient is negative.', 'It means the brackets were written in the wrong order.'], 'a', 'discriminant', 'D < 0 is a conclusion about real numbers, not a signal that the expression is invalid.', hints('The discriminant is calculated from B and C.', 'A negative result is possible.', 'It classifies the solutions.', 'It is not an expansion error.'), 'Compute D for x² + x + 1.'),
]

const extension = [
  factorise('ua4-e1', 'x^2 - 12x + 36', '(x - 6)^2', '−6 and −6 add to −12 and multiply to 36.'),
  factorise('ua4-e2', 'x^2 - 36', '(x - 6)(x + 6)', 'The sum is zero, so the numbers are opposites.'),
  numeric('ua4-e3', 'For sum 7 and product 10, what is the larger of the two numbers?', '5', 'direct-method', '5\nD = 49 − 40 = 9. (7 + 3) / 2 = 5 and (7 − 3) / 2 = 2.', hints('Compute D first.', '√9 = 3.', 'Add it to the sum and divide by 2.', 'The larger number is 5.')),
  choice('ua4-e4', 'Finding the Unknown develops this same sum-and-product story in much more detail. Which use of that course fits this lesson?', ['Use it when you want a longer investigation of the same relationship.', 'Replace this lesson with it and skip the quadratic connection.', 'Treat its answers as official GCSE grades.'], 'a', 'strategy', 'The other course is a deeper investigation of the same idea. This lesson keeps the path into factorisation.', hints('The courses are complementary.', 'This lesson does not delete the other one.', 'A longer investigation is optional.', 'Use it when you want more depth.')),
]

const assessment = [
  factorise('ua4-a1', 'x^2 + 11x + 24', '(x + 3)(x + 8)', 'Use the pair 3 and 8.'),
  factorise('ua4-a2', 'x^2 + 7x + 12', '(x + 3)(x + 4)', 'Use the pair 3 and 4.'),
  factorise('ua4-a3', 'x^2 - 9x + 20', '(x - 4)(x - 5)', 'Both numbers are negative.'),
  factorise('ua4-a4', 'x^2 + 2x - 15', '(x + 5)(x - 3)', 'The positive number has the greater magnitude.'),
  factorise('ua4-a5', 'x^2 - 2x - 15', '(x - 5)(x + 3)', 'The negative number has the greater magnitude.'),
  factorise('ua4-a6', 'x^2 + 6x + 9', '(x + 3)^2', 'The factor is repeated.'),
  factorise('ua4-a7', 'x^2 + 5x', 'x(x + 5)', 'Extract the common factor x.'),
  choice('ua4-a8', 'Which statement about x² + 4x + 7 is correct?', ['It has no integer linear factors.', 'It factorises as (x + 4)(x + 7).', 'Its discriminant is 12.'], 'a', 'discriminant', 'D = −12, so there is no real pair.', hints('Compute B² − 4C.', '16 − 28 is negative.', 'A negative discriminant gives no real pair.', 'There are no integer linear factors.')),
  numeric('ua4-a9', 'What is the half-difference √D / 2 when S = 11 and P = 24?', '2.5', 'midpoint', '2.5\n√25 = 5 and half of 5 is 2.5. The numbers are 5.5 ± 2.5.', hints('D = 25.', 'The square root is 5.', 'Halve it.', 'The half-difference is 2.5.')),
  choice('ua4-a10', 'The zero-product principle says that if (x + 3)(x + 8) = 0, then', ['x + 3 = 0 or x + 8 = 0', 'x + 3 + x + 8 = 0', 'x = 3 or x = 8'], 'a', 'quadratic-roots', 'A product of real numbers is zero only when at least one factor is zero.', hints('A product is zero only in a special case.', 'One of the factors is zero.', 'Solve each simple equation.', 'x + 3 = 0 or x + 8 = 0.')),
]

const reflections = [
  reflection('ua4-r1', 'Explain why the pair for a monic quadratic must satisfy both a sum and a product.', ['Start from (x + a)(x + b).', 'Identify the two coefficients.', 'Say why one condition is not enough.'], ['Expands the brackets.', 'Matches sum to B and product to C.', 'Uses more than one factor pair as a reason.'], 'The expansion is x² + (a + b)x + ab. Matching coefficients gives both conditions. Several pairs can share a product, so the sum is needed as well.', 'vieta'),
  reflection('ua4-r2', 'Explain the formulas a = (S + √D) / 2 and b = (S − √D) / 2.', ['Say what D is.', 'Say what the midpoint and half-difference are.', 'Check them on sum 11 and product 24.'], ['Defines D = S² − 4P.', 'Places the numbers symmetrically about S/2.', 'Recovers 8 and 3.'], 'D = S² − 4P. The numbers are the midpoint S/2 plus and minus √D / 2. For 11 and 24, D = 25, so the numbers are 5.5 ± 2.5, which are 8 and 3.', 'direct-method'),
  reflection('ua4-r3', 'Why are the roots of (x + 3)(x + 8) = 0 equal to −3 and −8?', ['Use the zero-product principle.', 'Solve each factor.', 'Explain the sign.'], ['Says a factor must be zero.', 'Solves both equations.', 'Connects the sign to the bracket form x + a.'], 'The product is zero when x + 3 = 0 or x + 8 = 0. Those equations give x = −3 and x = −8. For a factor written as x + a, the root is the negation of a.', 'quadratic-roots'),
]

const questions = [...guided, ...independent, ...conceptual, ...misconception, ...extension, ...assessment, ...reflections]
const ids = (items: Question[]) => items.map((item) => item.id)
const section = (id: string, title: string, paragraphs: string[], extra: Partial<LessonSection> = {}): LessonSection => ({ id, title, paragraphs, ...extra })

export const understandingQuadraticsLesson = assemble({
  meta: {
    id: 'understanding-quadratics',
    courseId,
    version: 1,
    sequence: 4,
    title: 'Understanding Quadratics',
    subtitle: 'From a sum and a product to a monic factorisation',
    description: 'A monic quadratic hides two numbers. Their sum is the middle coefficient and their product is the constant term.',
    estimatedMinutes: 60,
    available: true,
    objectives: [
      'Identify the quadratic, linear and constant terms of a monic quadratic.',
      'Find a factor pair that meets a sum and a product at the same time.',
      'Use the direct formulas, the midpoint and the discriminant.',
      'Connect bracket constants with the roots of the related equation.',
    ],
    prerequisites: ['seeing-algebra'],
    competencies: ['simultaneous-constraints', 'factor-pair-enumeration', 'sum-and-product-deduction', 'monic-quadratic-factorisation', 'quadratic-roots', 'mathematical-verification'],
  },
  glossary: [
    { id: 'ua4-monic', term: 'Monic', definition: 'A quadratic whose leading coefficient is 1. Its bracket constants add to the middle coefficient and multiply to the constant term.' },
    { id: 'ua4-discriminant', term: 'Discriminant', definition: 'For two numbers with sum S and product P, D = S² − 4P. It is positive for two distinct real numbers, zero for a repeated real number, and negative when there is no real pair.' },
    { id: 'ua4-root', term: 'Root', definition: 'A value that makes an equation true. For (x + a)(x + b) = 0 the roots are −a and −b.' },
  ],
  examples,
  activities: ['constraint-explorer', 'factor-pair-explorer', 'quadratic-construction', 'direct-solution', 'midpoint-explorer', 'discriminant-lab', 'quadratic-graph', 'reverse-factorisation'],
  questions,
  pools: { guided: ids(guided), independent: ids(independent), conceptual: ids(conceptual), misconception: ids(misconception), extension: ids(extension), assessment: ids(assessment), reflection: ids(reflections) },
  sections: [
    section('l4-structure', 'Recognising a quadratic', [
      'Ax² + Bx + C has a quadratic term, a linear term and a constant term. A, B and C are coefficients.',
      'This lesson starts with monic quadratics, where A = 1. Non-monic expressions are Lesson 6.',
    ]),
    section('l4-constraints', 'Two constraints at once', [
      'Find two numbers that add to 11 and multiply to 24. The sum and the product are known. The two numbers are unknown until both constraints are satisfied.',
      'A candidate that meets only one constraint is not yet a solution. The check is to add and to multiply.',
      'The same relationship is studied at greater length in Finding the Unknown. This lesson uses it as the route into factorisation.',
    ], { activityId: 'constraint-explorer' }),
    section('l4-pairs', 'The positive pairs of 24', [
      'The complete positive pairs are 1 and 24, 2 and 12, 3 and 8, and 4 and 6. Their sums are 25, 14, 11 and 10.',
      'Only 3 and 8 add to 11. That is why x² + 11x + 24 = (x + 3)(x + 8).',
    ], { activityId: 'factor-pair-explorer', examples: [examples[0], examples[1]] }),
    section('l4-link', 'From the pair to the brackets', [
      'The expansion (x + a)(x + b) = x² + (a + b)x + ab is the reason the pair works. Here a + b = 11 and ab = 24.',
      'Reconstructing the brackets is the reverse of building the quadratic.',
    ], { activityId: 'quadratic-construction', maths: [{ latex: 'x^2 + 11x + 24 = (x + 3)(x + 8)' }] }),
    section('l4-direct', 'A direct deduction', [
      'Let a + b = S and ab = P. Then (a + b)² = a² + 2ab + b² and (a − b)² = a² − 2ab + b².',
      'Subtracting gives (a + b)² − (a − b)² = 4ab, so (a − b)² = S² − 4P.',
      'Define D = S² − 4P. Then a − b = √D when we take the non-negative root for the difference, and solving the pair of linear equations gives a = (S + √D) / 2 and b = (S − √D) / 2.',
      'For S = 11 and P = 24, D = 25, so the numbers are (11 + 5) / 2 = 8 and (11 − 5) / 2 = 3. Enumeration and the formula agree.',
    ], { activityId: 'direct-solution', proof: { title: 'From the sum and product to the two numbers', steps: [
      { title: 'Square the sum', text: 'Expand (a + b)².', latex: '(a + b)^2 = a^2 + 2ab + b^2' },
      { title: 'Compare the difference', text: 'Expand (a − b)² and subtract.', latex: '(a + b)^2 - (a - b)^2 = 4ab' },
      { title: 'Solve', text: 'The numbers are equally spaced about the midpoint.', latex: 'a, b = \\dfrac{S \\pm \\sqrt{S^2 - 4P}}{2}' },
    ] } }),
    section('l4-midpoint', 'Midpoint and difference', [
      'The midpoint is S/2. The half-difference is √D / 2. The two numbers are those two quantities added and subtracted.',
      'On a number line they sit symmetrically about the midpoint.',
    ], { activityId: 'midpoint-explorer' }),
    section('l4-discriminant', 'The discriminant', [
      'D > 0 gives two distinct real numbers. D = 0 gives one repeated real number. D < 0 gives no real number.',
      'For integer S and P, the numbers are integers only when D is a perfect square and S and √D are both even or both odd, so that the division by 2 stays inside the integers.',
      'A real number that is not rational is an irrational solution. It is still a real solution. An integer solution is a stronger condition.',
    ], { activityId: 'discriminant-lab', examples: [examples[5], examples[7]] }),
    section('l4-graphs', 'Graphs and roots', [
      'x² + 11x + 24 is an expression. x² + 11x + 24 = 0 is an equation.',
      'From (x + 3)(x + 8) = 0, the zero-product principle gives x = −3 or x = −8.',
      'For a factor written x + a, the root is the negation of the bracket constant. The graph crosses the x-axis at the roots, not at the bracket constants.',
    ], { activityId: 'quadratic-graph' }),
    section('l4-practice-note', 'Choosing a method', [
      'Enumeration, the direct formula and a checked guess are all valid. The check is expansion. A quadratic with no integer factors, such as x² + 4x + 7, is a result, not a failure of the method.',
    ], { activityId: 'reverse-factorisation', examples: [examples[2], examples[3], examples[4], examples[6]] }),
    section('l4-worked', 'Worked examples', ['The eight examples cover positive pairs, negative pairs, a repeated factor, a zero constant and an expression with no real linear factors.'], { examples }),
    section('l4-guided', 'Guided practice', ['Keep both constraints visible while you work.'], { questionIds: ids(guided) }),
    section('l4-independent', 'Independent practice', ['The signs change. Predict them before you search for a pair.'], { questionIds: ids(independent) }),
    section('l4-concepts', 'Conceptual questions', ['These ask why the method works and what the discriminant classifies.'], { questionIds: ids(conceptual) }),
    section('l4-misconceptions', 'Misconceptions', ['A pair can meet one condition only. Roots are not bracket constants. A negative discriminant is not an arithmetic slip.'], { questionIds: ids(misconception) }),
    section('l4-extension', 'Further cases', ['The extension includes a repeated negative factor and a link to the longer course. Lesson 5 consolidates the signed reasoning used here.'], { questionIds: ids(extension) }),
    section('l4-assessment', 'Lesson assessment', ['Factorise the monic expressions and classify the one that has no integer factors.'], { questionIds: ids(assessment) }),
    section('l4-reflection', 'Reflection', ['The model explanations include the derivation. Write yours first.'], { questionIds: ids(reflections) }),
  ],
})
