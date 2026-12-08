import type { Question } from '../../types/question.ts'
import type { LessonSection, WorkedExample } from '../schema.ts'
import { assemble, choice, example, expression, hints, numeric, reflection } from './author.ts'

const courseId = 'understanding-algebra'

function expanded(id: string, from: string, to: string, why: string, followUp?: string): Question {
  return expression(id, `Expand ${from}.`, to, 'expanded', 'identities', `${to}\n${why}`, hints(
    'Every term in the first bracket multiplies every term in the second.',
    why,
    'Write the four products, then combine the two terms in x.',
    `The expanded form is ${to}.`,
  ), followUp)
}

function rebuild(id: string, polynomial: string, answer: string, why: string): Question {
  return expression(id, `Factorise ${polynomial}.`, polynomial, 'factorised-integer', 'monic-factorisation', `${answer}\n${why}`, hints(
    'The constant term is the product of the bracket constants, and the middle coefficient is their sum.',
    why,
    'List the factor pairs of the constant term before choosing the pair whose sum matches the middle.',
    `One factorisation is ${answer}.`,
  ))
}

const examples: WorkedExample[] = [
  example('ua3-ex-1', 'Two positive brackets', 'Expand (x + 2)(x + 3).', [
    { text: 'The four products are x², 3x, 2x and 6.', latex: '(x + 2)(x + 3) = x^2 + 5x + 6' },
  ], 'The middle coefficient is 2 + 3 and the constant is 2 × 3.'),
  example('ua3-ex-2', 'Mixed signs', 'Expand (x − 3)(x + 5).', [
    { text: 'The cross-products are 5x and −3x.', latex: '(x - 3)(x + 5) = x^2 + 2x - 15' },
  ], 'The constant term is negative because the bracket constants have opposite signs.'),
  example('ua3-ex-3', 'A square of a sum', 'Expand (x + 4)².', [
    { text: 'There are two cross-products, not one.', latex: '(x + 4)^2 = x^2 + 8x + 16' },
  ], 'x² + 16 would omit the 8x.'),
  example('ua3-ex-4', 'A square of a difference', 'Expand (x − 4)².', [
    { text: 'The cross-products are both −4x.', latex: '(x - 4)^2 = x^2 - 8x + 16' },
  ], 'The constant stays positive because (−4) × (−4) = 16.'),
  example('ua3-ex-5', 'A difference of squares', 'Expand (x − 5)(x + 5).', [
    { text: 'The cross-products are 5x and −5x.', latex: '(x - 5)(x + 5) = x^2 - 25' },
  ], 'They cancel, which is why a difference of squares has no middle term.'),
]

const guided = [
  numeric('ua3-g1', 'When x = 4, what is the value of x²?', '16', 'area-perimeter', '16\nx² means x times x, so 4 × 4 = 16. It is not 2x.', hints('A square is a product, not a doubling.', 'Use x as both factors.', '4 × 4 = 16.', 'The area is 16.')),
  numeric('ua3-g2', 'When x = 4, what is the value of 2x?', '8', 'area-perimeter', '8\n2x means two copies of x.', hints('2x is repeated length, not area.', 'Add x + x.', '4 + 4 = 8.', 'The value is 8.')),
  expanded('ua3-g3', '(x + 2)(x + 3)', 'x^2+5x+6', 'The cross-products 2x and 3x combine to 5x, and 2 × 3 = 6.'),
  expanded('ua3-g4', '(x + 4)^2', 'x^2+8x+16', 'The two cross-products are 4x and 4x.'),
  expanded('ua3-g5', '(x - 5)(x + 5)', 'x^2-25', 'The cross-products cancel and the constant is −25.'),
  choice('ua3-g6', 'Which identity is correct?', ['(a + b)² = a² + 2ab + b²', '(a + b)² = a² + b²', '(a + b)² = a² + ab + b²'], 'a', 'identities', 'Both cross-products are needed, so the middle term is 2ab.', hints('Draw or list both cross-products.', 'Each is ab.', 'Together they make 2ab.', 'The identity includes 2ab.')),
  rebuild('ua3-g7', 'x^2 + 5x + 6', '(x + 2)(x + 3)', '2 and 3 add to 5 and multiply to 6.'),
  numeric('ua3-g8', 'For (x + a)(x + b), if a = −3 and b = 5, what is the coefficient of x?', '2', 'monic-factorisation', '2\nThe coefficient is the sum −3 + 5.', hints('The middle coefficient is a + b.', 'Add the bracket constants.', '−3 + 5 = 2.', 'The coefficient is 2.')),
]

const independent = [
  expanded('ua3-i1', '(x - 3)(x + 5)', 'x^2+2x-15', 'The cross-products are −3x and 5x, and the constant is −15.'),
  expanded('ua3-i2', '(x - 4)^2', 'x^2-8x+16', 'The cross-products contribute −8x and the constant is 16.'),
  expanded('ua3-i3', '(x + 1)(x + 6)', 'x^2+7x+6', '1 and 6 add to 7 and multiply to 6.'),
  expanded('ua3-i4', '(x - 2)(x - 7)', 'x^2-9x+14', 'Both constants are negative, so the middle is negative and the constant is positive.'),
  rebuild('ua3-i5', 'x^2 + 7x + 12', '(x + 3)(x + 4)', '3 and 4 add to 7 and multiply to 12.'),
  rebuild('ua3-i6', 'x^2 - 25', '(x - 5)(x + 5)', 'A difference of squares has no middle term.'),
  rebuild('ua3-i7', 'x^2 + 8x + 16', '(x + 4)^2', '4 and 4 add to 8 and multiply to 16.'),
  numeric('ua3-i8', 'A square of side a + b is split into a², b² and two rectangles. If a = 5 and b = 2, what is the area of one rectangle?', '10', 'area-perimeter', '10\nOne rectangle has area ab = 10. The other has the same area.', hints('The rectangle has sides a and b.', 'Multiply those sides.', '5 × 2 = 10.', 'One rectangle has area 10.')),
  choice('ua3-i9', 'A zero pair of tiles is best described as', ['a positive unit and a negative unit whose sum is zero', 'two negative lengths', 'an x² tile replacing an x tile'], 'a', 'identities', 'The pair sums to zero. A negative tile is a signed quantity, not a negative length.', hints('Think of +1 and −1.', 'Their sum is zero.', 'They are not lengths below zero.', 'They form a zero pair.')),
  expanded('ua3-i10', '(x - 1)(x + 4)', 'x^2+3x-4', 'The cross-products are 4x and −x.'),
  rebuild('ua3-i11', 'x^2 - 6x + 9', '(x - 3)^2', '−3 and −3 add to −6 and multiply to 9.'),
  numeric('ua3-i12', 'What is a² − b² when a = 9 and b = 4?', '65', 'identities', '65\n81 − 16 = 65, and (9 − 4)(9 + 4) = 5 × 13 = 65.', hints('Either subtract the areas or use the rectangle.', '9² = 81 and 4² = 16.', '81 − 16 = 65.', 'The value is 65.')),
]

const conceptual = [
  choice('ua3-c1', 'Why are x² and 2x different kinds of quantity?', ['x² is an area and 2x is a repeated length.', 'They are two ways of writing the same term.', 'x² means x plus x.'], 'a', 'area-perimeter', 'Squaring and doubling are different operations.', hints('Compare the operations.', 'One multiplies x by x.', 'The other multiplies x by 2.', 'One is area and the other is length.')),
  choice('ua3-c2', 'In the grid for (x + a)(x + b), where does the constant term come from?', ['The product of the two bracket constants.', 'The sum of the two bracket constants.', 'The square of x only.'], 'a', 'monic-factorisation', 'The corner of the grid that does not involve x is ab.', hints('Look at the cell with no x.', 'It multiplies a by b.', 'The sum appears in the other two cells.', 'The constant is the product.')),
  choice('ua3-c3', 'Why does (a + b)² not equal a² + b²?', ['The two rectangular cross-products have been omitted.', 'Squares cannot be added.', 'The identity is only true when a = b.'], 'a', 'identities', 'Each cross-product has area ab.', hints('Count the regions in the square.', 'There are four, not two.', 'The rectangles are the extra terms.', 'The cross-products are missing.')),
  choice('ua3-c4', 'Which expression is a difference of squares?', ['x² − 16', '(x − 4)²', 'x² − 8x + 16'], 'a', 'identities', 'x² − 16 has no middle term. The other two are perfect squares.', hints('A difference of squares has two square terms and a minus between them.', 'A perfect square has a middle term.', 'x² − 16 has no middle term.', 'x² − 16 is the difference of squares.')),
  choice('ua3-c5', 'The algebraic proof of a² − b² = (a − b)(a + b) is needed because', ['a geometric picture only covers lengths that can be drawn', 'the identity is false for negative numbers', 'squares are always positive'], 'a', 'identities', 'The picture explains suitable positive lengths. The expansion proves the identity in general.', hints('A length is not a negative number.', 'The picture has a limited domain.', 'Expansion does not need that restriction.', 'The picture does not cover every number.')),
  choice('ua3-c6', 'Combining 2x and 3x in the grid is valid because', ['they are like terms: both are multiples of x', 'every term in an expansion may be added', 'x² and x are like terms'], 'a', 'identities', 'Like terms have the same variable part.', hints('Compare the powers.', '2x and 3x both contain x once.', 'x² is a different power.', 'They are like terms.')),
  choice('ua3-c7', 'A negative tile in this course represents', ['a signed quantity', 'a length less than zero', 'a factor pair'], 'a', 'sign-deduction', 'Negative quantities are not drawn as negative lengths.', hints('Length is a different kind of measure.', 'The sign is algebraic.', 'A zero pair uses that sign.', 'It is a signed quantity.')),
  choice('ua3-c8', 'Reconstructing a rectangle from x² + 5x + 6 reverses which process?', ['The multiplication grid.', 'Solving an equation.', 'Prime factorisation of 5.'], 'a', 'monic-factorisation', 'The grid built the quadratic; finding the sides reads it back.', hints('The four cells were products.', 'The sides were the brackets.', 'Finding the sides reverses the grid.', 'It reverses the multiplication grid.')),
]

const misconception = [
  choice('ua3-m1', 'A student replaces x² with 2x. What was confused?', ['A square and a repeated length.', 'Two like terms.', 'A root and a coefficient.'], 'a', 'area-perimeter', 'x² = x × x. 2x = x + x.', hints('Write both operations in words.', 'One is multiplication by x.', 'The other is multiplication by 2.', 'A square was confused with doubling.'), 'Calculate both when x = 3.'),
  choice('ua3-m2', 'A student simplifies x² + 3x to 4x². What went wrong?', ['Unlike terms were added.', 'The 3 should have been squared.', 'The expression is an equation.'], 'a', 'identities', 'x² and x are different powers and cannot be collected.', hints('Check the powers.', 'They are not the same.', 'Addition does not change a power into another power.', 'Unlike terms were added.'), 'Simplify x² + 5x only as far as like terms allow.'),
  choice('ua3-m3', 'A student expands (x + 2)(x + 3) as x² + 6. What is missing?', ['The cross-products 2x and 3x.', 'The constant 6.', 'The factor x².'], 'a', 'identities', 'Each term of the first bracket has to meet each term of the second.', hints('A two-by-two grid has four cells.', 'Two of those cells are the cross-products.', 'They combine to 5x.', 'The cross-products are missing.'), 'Expand (x + 1)(x + 4) and count the products.'),
  choice('ua3-m4', 'A student expands (x − 3)(x − 2) as x² − 5x − 6. Which sign failed?', ['The constant should be positive, because a negative times a negative is positive.', 'The middle term should be positive.', 'Both signs should be positive.'], 'a', 'sign-deduction', '(−3)(−2) = +6, so the expansion is x² − 5x + 6.', hints('Multiply the two constants.', 'Both are negative.', 'The product is positive.', 'The constant term should be +6.'), 'Expand (x − 1)(x − 6).'),
  choice('ua3-m5', 'A student writes (x + 4)² = x² + 16. What was omitted?', ['The middle term 8x.', 'The constant 16.', 'One of the brackets.'], 'a', 'identities', 'A square has two cross-products.', hints('Square means the bracket times itself.', 'There is a cross-product in each direction.', 'Together they make 8x.', 'The middle term is missing.'), 'Expand (x + 1)².'),
  choice('ua3-m6', 'A student writes x² − 16 = (x − 4)². Why are those not equal?', ['The square expands to x² − 8x + 16, which has a middle term.', 'A difference of squares cannot be factorised.', '16 is not a square.'], 'a', 'identities', 'x² − 16 = (x − 4)(x + 4). The squared difference is a different expression.', hints('Expand (x − 4)².', 'Look for a middle term.', 'x² − 16 has none.', 'The two expressions differ by that middle term.'), 'Factorise x² − 9.'),
]

const extension = [
  expanded('ua3-e1', '(x + 6)(x - 2)', 'x^2+4x-12', 'The cross-products are −2x and 6x.'),
  rebuild('ua3-e2', 'x^2 - 9x + 20', '(x - 4)(x - 5)', '−4 and −5 add to −9 and multiply to 20.'),
  numeric('ua3-e3', 'In (a − b)², with a = 7 and b = 2, what is the signed cross-product  −2ab?', '-28', 'identities', '−28\n2 × 7 × 2 = 28, and the identity uses −2ab.', hints('The identity is a² − 2ab + b².', 'Compute 2ab first.', '2 × 7 × 2 = 28.', 'The signed cross-product is −28.')),
  choice('ua3-e4', 'Which general statement has been proved by expansion rather than only drawn?', ['a² − b² = (a − b)(a + b) for every number a and b', 'A square can be drawn only when its side is positive', 'A tile is a physical object'], 'a', 'identities', 'The expansion does not require a and b to be drawable lengths.', hints('Separate the picture from the algebra.', 'The picture uses positive lengths.', 'The expansion does not.', 'The identity is the general statement.')),
]

const assessment = [
  expanded('ua3-a1', '(x + 2)(x + 3)', 'x^2+5x+6', 'Combine the cross-products.'),
  expanded('ua3-a2', '(x - 3)(x + 5)', 'x^2+2x-15', 'Keep the constant negative.'),
  expanded('ua3-a3', '(x + 4)^2', 'x^2+8x+16', 'Include both cross-products.'),
  expanded('ua3-a4', '(x - 4)^2', 'x^2-8x+16', 'The middle term is negative and the constant is positive.'),
  expanded('ua3-a5', '(x - 5)(x + 5)', 'x^2-25', 'The cross-products cancel.'),
  rebuild('ua3-a6', 'x^2 + 5x + 6', '(x + 2)(x + 3)', 'Find the pair with sum 5 and product 6.'),
  choice('ua3-a7', 'x² and 5x can be combined. Is that true?', ['No. The powers are different.', 'Yes, the result is 6x².', 'Yes, the result is 5x³.'], 'a', 'identities', 'They are unlike terms.', hints('Compare the powers of x.', 'One is x² and the other is x.', 'Unlike terms stay separate.', 'They cannot be combined.')),
  numeric('ua3-a8', 'What is the constant term of (x − 7)(x + 2)?', '-14', 'monic-factorisation', '−14\n(−7) × 2 = −14.', hints('The constant is the product of the bracket constants.', 'One constant is negative.', '−7 × 2 = −14.', 'The constant term is −14.')),
  choice('ua3-a9', 'Which expansion is wrong?', ['(x + 3)² = x² + 9', '(x + 3)² = x² + 6x + 9', '(x − 3)(x + 3) = x² − 9'], 'a', 'identities', 'The first omits the cross-product 6x.', hints('Expand the square fully.', 'There should be a middle term.', 'x² + 9 has none.', 'The first statement is wrong.')),
  rebuild('ua3-a10', 'x^2 - 16', '(x - 4)(x + 4)', 'Use the difference of squares.'),
]

const reflections = [
  reflection('ua3-r1', 'Explain how a multiplication grid produces the coefficients of a quadratic.', ['Name the four products.', 'Say which two are like terms.', 'Say what the sum and the product become.'], ['Lists the four cells.', 'Combines the cross-products.', 'Identifies the sum and the product.'], 'The cells are x², bx, ax and ab. The like terms ax and bx make (a + b)x, and ab is the constant term.', 'monic-factorisation'),
  reflection('ua3-r2', 'Why is a² + b² not the square of a sum?', ['Describe the missing regions.', 'Give the correct identity.', 'Test it with a = 2 and b = 1.'], ['Names the cross-products.', 'States a² + 2ab + b².', 'Shows a numerical disagreement.'], '(2 + 1)² = 9, while 4 + 1 = 5. The missing 4 is 2ab. The identity is a² + 2ab + b².', 'identities'),
  reflection('ua3-r3', 'What does a geometric picture of a² − b² establish, and what does the expansion add?', ['Say which values the picture uses.', 'Say what the expansion does not need.', 'State the identity.'], ['Restricts the picture to suitable positive lengths.', 'Says the expansion is general.', 'States a² − b² = (a − b)(a + b).'], 'The picture rearranges a larger square minus a smaller square when the lengths can be drawn. The expansion proves the same identity for every number a and b.', 'identities'),
]

const questions = [...guided, ...independent, ...conceptual, ...misconception, ...extension, ...assessment, ...reflections]
const ids = (items: Question[]) => items.map((item) => item.id)
const section = (id: string, title: string, paragraphs: string[], extra: Partial<LessonSection> = {}): LessonSection => ({ id, title, paragraphs, ...extra })

export const seeingAlgebraLesson = assemble({
  meta: {
    id: 'seeing-algebra',
    courseId,
    version: 1,
    sequence: 3,
    title: 'Seeing Algebra',
    subtitle: 'Areas, tiles, and the shape of a quadratic',
    description: 'A quadratic expression records a multiplication grid. Its coefficients are the sum and product of the bracket constants.',
    estimatedMinutes: 45,
    available: true,
    objectives: [
      'Distinguish a length, a repeated length, an area and a repeated area.',
      'Expand a pair of brackets, a perfect square and a difference of squares.',
      'Explain why the middle coefficient is a sum and the constant term is a product.',
      'Rebuild a simple quadratic from that structure.',
    ],
    prerequisites: ['thinking-backwards'],
    competencies: ['like-terms', 'double-bracket-expansion', 'perfect-squares', 'difference-of-squares', 'algebraic-equivalence'],
  },
  glossary: [
    { id: 'ua3-like', term: 'Like terms', definition: 'Terms with the same variable part. x² and x are unlike, so they cannot be collected into one term.' },
    { id: 'ua3-perfect', term: 'Perfect square', definition: 'The square of a binomial. (a + b)² = a² + 2ab + b² and (a − b)² = a² − 2ab + b².' },
    { id: 'ua3-difference', term: 'Difference of squares', definition: 'An expression of the form a² − b². It factorises as (a − b)(a + b).' },
  ],
  examples,
  activities: ['dimension-explorer', 'tile-laboratory', 'bracket-grid', 'quadratic-construction', 'perfect-square-visual', 'difference-of-squares', 'rectangle-reconstruction', 'signed-tile-explorer'],
  questions,
  pools: { guided: ids(guided), independent: ids(independent), conceptual: ids(conceptual), misconception: ids(misconception), extension: ids(extension), assessment: ids(assessment), reflection: ids(reflections) },
  sections: [
    section('l3-dimensions', 'Variables as dimensions', [
      'x can be read as a length. 2x repeats that length. x² is the area of a square with that side, and 2x² repeats the area.',
      'x + 2 is a longer length. 2x + 2 is two copies of the length, then two more units. None of these is a rewrite of the others.',
    ], { activityId: 'dimension-explorer' }),
    section('l3-tiles', 'Algebraic tiles', [
      'A unit tile, an x tile and an x² tile record three different terms. Like terms can be collected. Unlike terms cannot.',
      'A negative tile is a signed quantity. It is not a length below zero. A positive unit and a negative unit make a zero pair.',
      'The controls are buttons, so the construction does not depend on dragging.',
    ], { activityId: 'tile-laboratory' }),
    section('l3-grid', 'Two brackets', [
      '(x + 2)(x + 3) fills a grid with x², 2x, 3x and 6. The like terms combine to x² + 5x + 6.',
      'The same grid works for negative and zero constants. A zero constant removes a row or column of products.',
    ], { activityId: 'bracket-grid', examples: [examples[0], examples[1]] }),
    section('l3-middle', 'The middle coefficient', [
      '(x + a)(x + b) = x² + ax + bx + ab = x² + (a + b)x + ab.',
      'The coefficient of x is the sum of the bracket constants. The constant term is their product. That is the structure Lesson 4 will use deliberately.',
    ], { activityId: 'quadratic-construction', maths: [{ latex: '(x + a)(x + b) = x^2 + (a + b)x + ab' }] }),
    section('l3-squares', 'Perfect squares', [
      '(a + b)² = a² + 2ab + b². The middle term is there because there are two cross-products.',
      '(a − b)² = a² − 2ab + b². The constant is still positive.',
      '(a + b)² is not a² + b². The numerical check 3² = 9 and 1² + 2² = 5 is enough to reject that shortcut.',
    ], { activityId: 'perfect-square-visual', examples: [examples[2], examples[3]] }),
    section('l3-difference', 'A difference of two squares', [
      'For positive a greater than b, a square of side a with a square of side b removed can be rearranged into a rectangle of sides a − b and a + b.',
      'The expansion (a − b)(a + b) = a² + ab − ab − b² = a² − b² proves the identity for every number, including values that cannot be drawn as lengths.',
    ], { activityId: 'difference-of-squares', examples: [examples[4]], maths: [{ latex: 'a^2 - b^2 = (a - b)(a + b)' }] }),
    section('l3-rebuild', 'Reconstructing the brackets', [
      'Reading the grid backwards means finding two constants with a given sum and a given product. Positive constants come first; signed constants use the same structure.',
    ], { activityId: 'rectangle-reconstruction' }),
    section('l3-errors', 'Misconceptions to investigate', [
      'The recurring errors are confusing x² with 2x, adding unlike terms, omitting a cross-product, mishandling a negative product, expanding a square as a sum of squares, and confusing a difference of squares with a squared difference.',
    ], { activityId: 'signed-tile-explorer', questionIds: ids(misconception) }),
    section('l3-worked', 'Worked examples', ['Each example shows the products before the combined expression.'], { examples }),
    section('l3-guided', 'Guided practice', ['Predict the middle term before you expand.'], { questionIds: ids(guided) }),
    section('l3-independent', 'Independent practice', ['Expand or rebuild. Then multiply back as a check.'], { questionIds: ids(independent) }),
    section('l3-concepts', 'Conceptual questions', ['These ask what the grid, the picture and the identity each establish.'], { questionIds: ids(conceptual) }),
    section('l3-extension', 'Further identities', ['The extension uses the same identities with less obvious numbers. Lesson 4 turns the sum and product into a method for monic quadratics.'], { questionIds: ids(extension) }),
    section('l3-assessment', 'Lesson assessment', ['The assessment mixes expansion, reconstruction and recognition of a false identity.'], { questionIds: ids(assessment) }),
    section('l3-reflection', 'Reflection', ['Explain the grid in your own words before reading the model.'], { questionIds: ids(reflections) }),
  ],
})
