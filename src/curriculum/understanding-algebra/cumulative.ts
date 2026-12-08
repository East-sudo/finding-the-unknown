import type { ConceptId } from '../../types/course.ts'
import type { Question } from '../../types/question.ts'
import { choice, expression, hints, numeric } from './author.ts'

function factor(id: string, polynomial: string, answer: string, why: string, concept: ConceptId, mode: 'common-factor' | 'factorised-integer' = 'factorised-integer'): Question {
  return expression(id, `Factorise ${polynomial}.`, polynomial, mode, concept, `${answer}\n${why}`, hints(
    'Decide the structure before you calculate.',
    why,
    'Check by expanding.',
    `One complete form is ${answer}.`,
  ))
}

/** Forty-two original questions. They are not the lesson assessments. */
export const cumulativeQuestions: Question[] = [
  numeric('uac-l1-1', 'How many positive factor pairs does 36 have?', '5', 'factor-pairs', '5\n1 and 36, 2 and 18, 3 and 12, 4 and 9, 6 and 6.', hints('Stop at the square root.', '6 × 6 is the last pair.', 'Count a square pair once.', 'There are 5 pairs.')),
  numeric('uac-l1-2', 'What is the highest common factor of 18 and 30?', '6', 'divisibility', '6\n18 = 2 × 3² and 30 = 2 × 3 × 5.', hints('List the common primes.', '2 and 3 are common.', '5 is not.', 'The highest common factor is 6.')),
  choice('uac-l1-3', 'Which statement about 1 is correct?', ['1 is neither prime nor composite.', '1 is prime.', '1 is composite.'], 'a', 'divisibility', 'A prime has exactly two positive factors. 1 has one.', hints('Count the positive factors of 1.', 'There is only one.', 'A prime needs two.', '1 is neither prime nor composite.')),
  factor('uac-l1-4', '9x + 12', '3(3x + 4)', '3 is the highest common factor.', 'common-factors', 'common-factor'),
  numeric('uac-l1-5', 'What is the greatest integer whose square is at most 48?', '6', 'square-root-bound', '6\n6² = 36 and 7² = 49.', hints('Square consecutive integers.', '6² is below 48.', '7² is above 48.', 'The integer is 6.')),
  choice('uac-l1-6', 'Different prime trees for 60 can disagree in', ['the order of the factors, not the primes themselves', 'the highest common factor of 60', 'whether 60 is even'], 'a', 'divisibility', 'The prime factors are the same apart from order.', hints('Multiply the branches back.', 'The product is 60 either way.', 'The primes match.', 'Only the order can differ.')),

  expression('uac-l2-1', 'Expand 4(x − 5).', '4x-20', 'expanded', 'common-factors', '4x − 20\n4 times −5 is −20.', hints('Distribute 4.', 'Include the second term.', '4 × −5 = −20.', 'The expansion is 4x − 20.')),
  factor('uac-l2-2', '20x + 15', '5(4x + 3)', '5 divides both terms.', 'common-factors', 'common-factor'),
  choice('uac-l2-3', '4(2x + 6) compared with 8x + 24 is', ['equivalent and incompletely factorised', 'not equal', 'fully factorised'], 'a', 'common-factors', 'The bracket still has a common factor of 2.', hints('Expand 4(2x + 6).', 'The value matches.', 'Look inside the bracket.', 'It is equivalent and incomplete.')),
  factor('uac-l2-4', '18x^2 + 12x', '6x(3x + 2)', 'The shared power is x and the numerical factor is 6.', 'common-factors', 'common-factor'),
  choice('uac-l2-5', '4x + 8 is', ['an expression', 'an equation', 'a root'], 'a', 'strategy', 'There is no equals sign.', hints('Look for an equality.', 'There is none.', 'It names a quantity.', 'It is an expression.')),
  factor('uac-l2-6', '-8x - 20', '-4(2x + 5)', '−4 divides both terms.', 'common-factors', 'common-factor'),

  expression('uac-l3-1', 'Expand (x + 1)(x + 5).', 'x^2+6x+5', 'expanded', 'identities', 'x² + 6x + 5\nThe cross-products add to 6x.', hints('Write four products.', 'Combine the terms in x.', 'The constant is 5.', 'The expansion is x² + 6x + 5.')),
  expression('uac-l3-2', 'Expand (x − 6)².', 'x^2-12x+36', 'expanded', 'identities', 'x² − 12x + 36\nThe two cross-products make −12x.', hints('Include both cross-products.', 'The constant is positive.', '6 × 6 = 36.', 'The expansion is x² − 12x + 36.')),
  choice('uac-l3-3', '(a + b)² equals', ['a² + 2ab + b²', 'a² + b²', 'a² − 2ab + b²'], 'a', 'identities', 'The cross-products supply 2ab.', hints('Count the regions.', 'There are two rectangles.', 'Each has area ab.', 'The identity includes 2ab.')),
  factor('uac-l3-4', 'x^2 - 49', '(x - 7)(x + 7)', 'Difference of squares.', 'identities'),
  choice('uac-l3-5', 'x² and 4x are', ['unlike terms', 'like terms', 'both constants'], 'a', 'identities', 'The powers differ.', hints('Compare the powers.', 'One is x².', 'The other is x.', 'They are unlike.')),
  numeric('uac-l3-6', 'What is the middle coefficient of (x − 2)(x + 9)?', '7', 'monic-factorisation', '7\n−2 + 9 = 7.', hints('Add the bracket constants.', 'One is negative.', '9 is larger.', 'The coefficient is 7.')),

  factor('uac-l4-1', 'x^2 + 8x + 15', '(x + 3)(x + 5)', '3 and 5 add to 8 and multiply to 15.', 'monic-factorisation'),
  factor('uac-l4-2', 'x^2 - 10x + 21', '(x - 3)(x - 7)', 'Both numbers are negative.', 'monic-factorisation'),
  factor('uac-l4-3', 'x^2 + x - 20', '(x + 5)(x - 4)', '5 and −4 add to 1.', 'monic-factorisation'),
  numeric('uac-l4-4', 'What is D for sum 8 and product 15?', '4', 'discriminant', '4\n64 − 60 = 4.', hints('Square the sum.', 'Subtract four times the product.', '64 − 60.', 'D = 4.')),
  choice('uac-l4-5', 'The roots of (x + 2)(x + 9) = 0 are', ['−2 and −9', '2 and 9', '11 and 18'], 'a', 'quadratic-roots', 'Each factor is zero, so the roots are the negations of the constants.', hints('Use the zero-product principle.', 'Solve x + 2 = 0.', 'Solve x + 9 = 0.', 'The roots are −2 and −9.')),
  choice('uac-l4-6', 'x² + x + 1 has', ['no real linear factors', 'factors (x + 1)²', 'a common factor x'], 'a', 'discriminant', 'D = 1 − 4 = −3.', hints('Compute the discriminant.', '1 − 4 is negative.', 'There is no real pair.', 'There are no real linear factors.')),

  factor('uac-l5-1', 'x^2 - 8x + 15', '(x - 3)(x - 5)', 'Both numbers are negative.', 'sign-deduction'),
  factor('uac-l5-2', 'x^2 + 4x - 12', '(x + 6)(x - 2)', 'The positive number has the greater magnitude.', 'sign-deduction'),
  factor('uac-l5-3', 'x^2 - 4x - 12', '(x - 6)(x + 2)', 'The negative number has the greater magnitude.', 'sign-deduction'),
  numeric('uac-l5-4', 'What is −6 × −4?', '24', 'sign-deduction', '24\nA negative times a negative is positive.', hints('The signs agree.', 'The magnitude is 24.', 'The product is positive.', 'The product is 24.')),
  factor('uac-l5-5', 'x^2 - 25', '(x - 5)(x + 5)', 'The numbers are opposites.', 'identities'),
  factor('uac-l5-6', 'x^2 + 8x', 'x(x + 8)', 'One factor is x.', 'monic-factorisation'),

  factor('uac-l6-1', '2x^2 + 5x + 3', '(2x + 3)(x + 1)', 'AC = 6, and the pair is 2 and 3.', 'non-monic-factorisation'),
  factor('uac-l6-2', '6x^2 + 7x + 2', '(2x + 1)(3x + 2)', 'AC = 12, and the pair is 3 and 4.', 'non-monic-factorisation'),
  factor('uac-l6-3', '2x^2 + 10x + 12', '2(x + 2)(x + 3)', 'Extract 2 first.', 'non-monic-factorisation'),
  factor('uac-l6-4', '9x^2 - 4', '(3x - 2)(3x + 2)', 'Difference of squares.', 'identities'),
  choice('uac-l6-5', 'A factorisation of x⁴ + 6x² + 8 is', ['(x² + 2)(x² + 4)', '(x + 2)(x + 4)', '(x² + 6)(x² + 8)'], 'a', 'monic-factorisation', 'Let u = x². The pair is 2 and 4.', hints('Substitute u = x².', 'Factor u² + 6u + 8.', 'Substitute back.', '(x² + 2)(x² + 4).')),
  choice('uac-l6-6', 'Over the reals, x⁴ − 81 factorises as', ['(x − 3)(x + 3)(x² + 9)', '(x − 3)⁴', '(x − 9)(x + 9)'], 'a', 'identities', 'x² + 9 has no real linear factors.', hints('Use a difference of squares twice where possible.', 'x² − 9 splits.', 'x² + 9 does not, over the reals.', '(x − 3)(x + 3)(x² + 9).')),

  factor('uac-x-1', '14x + 21', '7(2x + 3)', 'Common factor, with no method named in advance.', 'common-factors', 'common-factor'),
  factor('uac-x-2', 'x^2 - 36', '(x - 6)(x + 6)', 'An identity, not a three-term search.', 'identities'),
  factor('uac-x-3', 'x^2 - 9x + 18', '(x - 3)(x - 6)', 'A signed monic pair.', 'sign-deduction'),
  factor('uac-x-4', '6x^2 - x - 2', '(3x - 2)(2x + 1)', 'AC = −12. The pair −4 and 3 adds to −1.', 'non-monic-factorisation'),
  choice('uac-x-5', 'Which first move fits 9x² − 4?', ['Recognise a difference of squares.', 'Substitute u = x⁴.', 'Extract x.'], 'a', 'strategy', 'There is no middle term and no common factor of x.', hints('Count the terms.', 'Both are squares.', 'x does not divide 4.', 'Use a difference of squares.')),
  choice('uac-x-6', 'Three numerical checks of an identity are', ['evidence, until a general argument is given', 'a proof', 'a factorisation'], 'a', 'strategy', 'Samples do not cover every permitted value.', hints('Each number is one case.', 'The claim is general.', 'Expansion or another general argument is the proof.', 'The checks are evidence.')),
]

export const cumulativeLessonLinks: Record<string, { lessonId: string; label: string }> = {
  'uac-l1': { lessonId: 'hidden-structure', label: 'Lesson 1, numerical structure' },
  'uac-l2': { lessonId: 'thinking-backwards', label: 'Lesson 2, reversing an expansion' },
  'uac-l3': { lessonId: 'seeing-algebra', label: 'Lesson 3, grids and identities' },
  'uac-l4': { lessonId: 'understanding-quadratics', label: 'Lesson 4, monic quadratics' },
  'uac-l5': { lessonId: 'negative-numbers', label: 'Lesson 5, signed reasoning' },
  'uac-l6': { lessonId: 'advanced-factorisation', label: 'Lesson 6, non-monic structure' },
  'uac-x': { lessonId: 'synthesis', label: 'Lesson 7, choosing a method' },
}
