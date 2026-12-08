import type { Question } from '../../types/question.ts'
import type { LessonSection, WorkedExample } from '../schema.ts'
import { assemble, choice, example, expression, hints, numeric, reflection } from './author.ts'

const courseId = 'understanding-algebra'

function factorise(id: string, polynomial: string, answer: string, why: string, followUp?: string): Question {
  return expression(id, `Factorise ${polynomial}.`, polynomial, 'factorised-integer', 'sign-deduction', `${answer}\n${why}`, hints(
    'Predict the signs from the product and the sum before you list pairs.',
    why,
    'The number with the greater absolute value takes the sign of the sum when the signs differ.',
    `One factorisation is ${answer}.`,
  ), followUp)
}

const examples: WorkedExample[] = [
  example('ua5-ex-1', 'Both constants negative', 'Factorise x² − 11x + 24.', [
    { text: 'The product is positive and the sum is negative, so both numbers are negative.', latex: 'x^2 - 11x + 24 = (x - 3)(x - 8)' },
  ], '−3 and −8 add to −11 and multiply to 24.'),
  example('ua5-ex-2', 'A positive sum and a negative product', 'Factorise x² + 5x − 24.', [
    { text: 'The signs differ. The positive number is larger in magnitude because the sum is positive.', latex: 'x^2 + 5x - 24 = (x + 8)(x - 3)' },
  ], '8 and −3 add to 5 and multiply to −24.'),
  example('ua5-ex-3', 'A negative sum and a negative product', 'Factorise x² − 5x − 24.', [
    { text: 'The signs differ again, and now the negative number is larger in magnitude.', latex: 'x^2 - 5x - 24 = (x - 8)(x + 3)' },
  ], 'Compare the previous example. Only the middle sign has changed, and the larger magnitude has changed sign with it.'),
  example('ua5-ex-4', 'A smaller positive product', 'Factorise x² − 7x + 12.', [
    { text: 'Both numbers are negative.', latex: 'x^2 - 7x + 12 = (x - 3)(x - 4)' },
  ], '−3 and −4 add to −7 and multiply to 12.'),
  example('ua5-ex-5', 'A difference of squares', 'Factorise x² − 16.', [
    { text: 'The sum is zero, so the numbers are opposites.', latex: 'x^2 - 16 = (x - 4)(x + 4)' },
  ], 'This is not (x − 4)², which expands to x² − 8x + 16.'),
  example('ua5-ex-6', 'A common factor of x', 'Factorise x² − 6x.', [
    { text: 'The product of the bracket constants is zero.', latex: 'x^2 - 6x = x(x - 6)' },
  ], 'Zero is a solution of the related equation, and x is a factor of the expression.'),
]

const guided = [
  numeric('ua5-g1', 'What is the absolute value of −8?', '8', 'sign-deduction', '8\nAbsolute value is the magnitude, without the sign.', hints('Separate the sign from the size.', 'The number is 8 units from zero.', 'The sign is not part of the magnitude.', 'The absolute value is 8.')),
  numeric('ua5-g2', 'What is 3 × −2?', '-6', 'sign-deduction', '−6\nThe pattern 3 × 2, 3 × 1, 3 × 0 continues downwards by 3.', hints('Continue the pattern through zero.', 'Each step decreases the product by 3.', 'Two steps below zero give −6.', 'The product is −6.')),
  choice('ua5-g3', 'A positive product of two real numbers requires', ['the same sign', 'opposite signs', 'a negative sum'], 'a', 'sign-deduction', 'Positive times positive and negative times negative are both positive.', hints('Use the pattern, or the distributive law.', 'A negative times a negative continues the pattern through zero.', 'The signs agree.', 'The numbers have the same sign.')),
  choice('ua5-g4', 'For product −24 and sum 5, the pair is', ['−3 and 8', '3 and −8', '−4 and 6'], 'a', 'factor-pairs', '8 and −3 multiply to −24 and add to 5. The positive number has the greater magnitude.', hints('The product is negative, so the signs differ.', 'The sum is positive, so the positive number is larger in magnitude.', 'Compare 8 and 3.', 'The pair is −3 and 8.')),
  factorise('ua5-g5', 'x^2 - 11x + 24', '(x - 3)(x - 8)', 'Both numbers are negative.'),
  factorise('ua5-g6', 'x^2 + 5x - 24', '(x + 8)(x - 3)', 'The signs differ and the positive number is larger.'),
  factorise('ua5-g7', 'x^2 - 16', '(x - 4)(x + 4)', 'The numbers are opposites.'),
  choice('ua5-g8', 'ab = 0 means', ['at least one of a or b is zero', 'both a and b are zero', 'a = −b'], 'a', 'quadratic-roots', 'A product is zero when a factor is zero. Both can be zero, but that is not required.', hints('Test a = 0 and b = 5.', 'The product is already zero.', 'The other factor can be non-zero.', 'At least one factor is zero.')),
]

const independent = [
  factorise('ua5-i1', 'x^2 - 5x - 24', '(x - 8)(x + 3)', 'The negative number has the greater magnitude.'),
  factorise('ua5-i2', 'x^2 - 7x + 12', '(x - 3)(x - 4)', 'Both numbers are negative.'),
  factorise('ua5-i3', 'x^2 - 6x', 'x(x - 6)', 'One factor is x.'),
  factorise('ua5-i4', 'x^2 + 3x - 10', '(x + 5)(x - 2)', '5 and −2 add to 3 and multiply to −10.'),
  factorise('ua5-i5', 'x^2 - 3x - 10', '(x - 5)(x + 2)', '−5 and 2 add to −3 and multiply to −10.'),
  factorise('ua5-i6', 'x^2 - 10x + 21', '(x - 3)(x - 7)', 'Both numbers are negative.'),
  factorise('ua5-i7', 'x^2 + 4x - 21', '(x + 7)(x - 3)', '7 and −3 add to 4 and multiply to −21.'),
  factorise('ua5-i8', 'x^2 - 9', '(x - 3)(x + 3)', 'This is a difference of squares.'),
  numeric('ua5-i9', 'What is −4 × −5?', '20', 'sign-deduction', '20\nThe distributive argument that makes 4 × −5 = −20 also makes −4 × −5 = 20.', hints('Start from a known positive product.', 'Changing one sign changes the product’s sign.', 'Changing the second sign changes it back.', 'The product is 20.')),
  numeric('ua5-i10', 'Two numbers multiply to 18 and add to −9. What is the larger of them?', '-3', 'sign-deduction', '−3\nBoth are negative, and the pair is −3 and −6. The larger is −3.', hints('A positive product and a negative sum means both are negative.', 'The pairs of 18 include 3 and 6.', 'Both signs are negative.', 'The larger is −3.')),
  choice('ua5-i11', 'Which of these is a negative root of an equation rather than a negative coefficient?', ['The solution x = −8 of (x + 8) = 0', 'The middle term of x² − 8x + 15', 'The constant term of x² + x − 8'], 'a', 'quadratic-roots', 'A root is a solution. A coefficient is a number in the expression. A negative discriminant is a third, different idea.', hints('A root solves an equation.', 'A coefficient is written in the expression.', 'The first statement names a solution.', 'It is the root.')),
  factorise('ua5-i12', 'x^2 - 4x - 12', '(x - 6)(x + 2)', '−6 and 2 add to −4 and multiply to −12.'),
]

const conceptual = [
  choice('ua5-c1', 'The sign of a number and its absolute value', ['describe direction and size separately', 'are always equal', 'must both be negative'], 'a', 'sign-deduction', 'Position on the number line uses both pieces of information.', hints('A number line has two directions.', 'Distance from zero is the magnitude.', 'The sign is the direction.', 'They are separate descriptions.')),
  choice('ua5-c2', 'Why does 3 × −1 equal −3, rather than because a table says so?', ['3 × (0 − 1) = 3 × 0 − 3 × 1 by the distributive law.', 'A negative factor always means subtraction of the other factor’s square.', 'The product of any two numbers is negative.'], 'a', 'sign-deduction', 'The sign rule used here is a consequence of distributivity.', hints('Write −1 as 0 − 1.', 'Distribute 3.', 'The result is 0 − 3.', 'The distributive law gives −3.')),
  choice('ua5-c3', 'If the product is positive and the sum is negative, both numbers are', ['negative', 'positive', 'zero'], 'a', 'sign-deduction', 'The same sign comes from the product. The shared sign comes from the sum.', hints('The product fixes whether the signs agree.', 'The sum fixes which sign that is.', 'A negative sum means the shared sign is negative.', 'Both are negative.')),
  choice('ua5-c4', 'If the product is negative, the sum has the sign of', ['the number with the greater absolute value', 'the number with the smaller absolute value', 'neither number'], 'a', 'sign-deduction', 'The larger magnitude determines the direction of the sum.', hints('Add a large positive to a small negative.', 'The sum is positive.', 'The larger magnitude wins.', 'The greater absolute value takes the sign of the sum.')),
  choice('ua5-c5', '(x − 3)(x − 8) expands to a quadratic whose constant term is', ['positive', 'negative', 'zero'], 'a', 'sign-deduction', 'A negative times a negative is positive, so C = 24.', hints('Multiply the constants.', 'Both are negative.', 'The product is positive.', 'The constant term is positive.')),
  choice('ua5-c6', '(x − 3)(x + 8) has a middle coefficient equal to', ['5', '−5', '−24'], 'a', 'monic-factorisation', '−3 + 8 = 5, and the constant is −24.', hints('Add the bracket constants.', 'One is negative.', '8 is larger.', 'The middle coefficient is 5.')),
  choice('ua5-c7', 'A negative discriminant is different from a negative root because', ['it says there is no real solution, whereas a negative root is a real solution', 'they are two names for the same number', 'a negative root means the expression cannot be expanded'], 'a', 'discriminant', 'A negative root is a genuine solution. A negative discriminant means there is none in the reals.', hints('A root is a value of x.', 'A discriminant classifies how many real roots there are.', 'Negative is being used in two roles.', 'One is a real solution and the other says there is no real solution.')),
  choice('ua5-c8', 'x² − 6x = 0 and x² − 6x are different because', ['only the equation asks for the values of x', 'the expression has no factor x', 'zero cannot be a root'], 'a', 'strategy', 'The expression factorises as x(x − 6). The equation then uses the zero-product principle.', hints('Look for the equals sign.', 'Factorising the expression is still valid.', 'Solving is a further request.', 'Only the equation asks for x.')),
]

const misconception = [
  choice('ua5-m1', 'A student expands (x − 3)(x − 8) as x² − 11x − 24. What failed?', ['The constant should be +24.', 'The middle term should be +11x.', 'The brackets should be added.'], 'a', 'sign-deduction', '(−3)(−8) = 24, so the constant is positive.', hints('Multiply the two negative constants.', 'The product is positive.', 'The middle term −11x is the part that was already right.', 'The constant sign is wrong.'), 'Expand (x − 2)(x − 5).'),
  choice('ua5-m2', 'For product −24 and sum 5, a student chooses 3 and −8. What was ignored?', ['The sum would be −5, so the larger magnitude has the wrong sign.', 'The product is not −24.', 'The numbers are not integers.'], 'a', 'sign-deduction', 'The magnitudes are right and the signs are the wrong way round.', hints('Multiply first.', 'The product is correct.', 'Then add.', 'The sum has the wrong sign.'), 'Give the pair for product −24 and sum −5.'),
  choice('ua5-m3', 'A student writes x² − 16 = (x − 4)². Which object was confused?', ['A difference of squares was replaced by a squared difference.', 'A negative root was replaced by a coefficient.', 'The discriminant was calculated.'], 'a', 'identities', '(x − 4)² = x² − 8x + 16. The difference of squares has no middle term.', hints('Expand the proposed square.', 'Look for a middle term.', 'x² − 16 has none.', 'The two forms were confused.'), 'Factorise x² − 36.'),
  choice('ua5-m4', 'A student says x² + 5x − 24 has two negative bracket constants because the middle term looks complicated. What decides the signs?', ['The constant is negative, so the signs differ.', 'The leading coefficient decides both signs.', 'A middle term always means both constants are negative.'], 'a', 'sign-deduction', 'The sign of the product decides whether the signs agree. The middle term then decides which magnitude is larger.', hints('Look at the constant first.', 'It is negative.', 'The signs therefore differ.', 'The constant decides that the signs differ.'), 'Predict the signs for x² − 5x − 24.'),
  choice('ua5-m5', 'A student treats a negative coefficient, a negative root and a negative discriminant as the same warning. Why is that unhelpful?', ['They answer three different questions.', 'All three mean there is no solution.', 'All three mean a bracket constant is negative.'], 'a', 'discriminant', 'A coefficient is part of an expression, a root is a solution, and a discriminant counts real solutions.', hints('Ask what each number describes.', 'One is in the expression.', 'One is a solution.', 'They are different questions.'), 'Give an equation with a negative root and a positive discriminant.'),
  choice('ua5-m6', 'A student factorises x² − 6x as (x − 6)². What product did they invent?', ['A constant of 36, although the original constant is 0.', 'A sum of 0.', 'A leading coefficient of −1.'], 'a', 'monic-factorisation', 'The correct factorisation is x(x − 6).', hints('The original expression has no constant term.', 'A squared bracket would create one.', 'The constant of the original is 0.', 'A constant of 36 was invented.'), 'Factorise x² + 6x.'),
]

const extension = [
  factorise('ua5-e1', 'x^2 - 2x - 35', '(x - 7)(x + 5)', '−7 and 5 add to −2 and multiply to −35.'),
  factorise('ua5-e2', 'x^2 + 2x - 35', '(x + 7)(x - 5)', '7 and −5 add to 2 and multiply to −35.'),
  numeric('ua5-e3', 'What is (−6) × (−1) + (−6) × 2, written as a single integer?', '-6', 'sign-deduction', '−6\nThis is −6 × (−1 + 2) by the distributive law, which is −6 × 1.', hints('Factor −6 out of both products.', 'The bracket becomes −1 + 2.', 'That sum is 1.', 'The value is −6.')),
  choice('ua5-e4', 'Which sequence justifies a negative times a negative without memorising a table?', ['Continue a decreasing pattern through zero, or distribute across 0 − 1.', 'Copy the sign of the first factor only.', 'Square both factors.'], 'a', 'sign-deduction', 'Either the pattern or the distributive law supplies the reason.', hints('The lesson used both arguments.', 'A table without a reason is not the aim.', 'The pattern and the distributive law agree.', 'Use the pattern or distributivity.')),
]

const assessment = [
  factorise('ua5-a1', 'x^2 - 11x + 24', '(x - 3)(x - 8)', 'Both constants are negative.'),
  factorise('ua5-a2', 'x^2 + 5x - 24', '(x + 8)(x - 3)', 'The positive constant has the greater magnitude.'),
  factorise('ua5-a3', 'x^2 - 5x - 24', '(x - 8)(x + 3)', 'The negative constant has the greater magnitude.'),
  factorise('ua5-a4', 'x^2 - 7x + 12', '(x - 3)(x - 4)', 'Both constants are negative.'),
  factorise('ua5-a5', 'x^2 - 16', '(x - 4)(x + 4)', 'Use a difference of squares.'),
  factorise('ua5-a6', 'x^2 - 6x', 'x(x - 6)', 'Extract x.'),
  numeric('ua5-a7', 'What is −7 × 4?', '-28', 'sign-deduction', '−28\nA positive times a negative is negative.', hints('The signs differ.', 'The magnitude is 28.', 'The product is negative.', 'The product is −28.')),
  choice('ua5-a8', 'For a positive product and a negative sum, you should look for', ['two negative numbers', 'two positive numbers', 'one number equal to zero'], 'a', 'sign-deduction', 'The product forces the same sign and the sum chooses the negative sign.', hints('Same sign first.', 'Then use the sum.', 'The sum is negative.', 'Both numbers are negative.')),
  choice('ua5-a9', 'Which line is already a complete factorisation?', ['x² − 6x = x(x − 6)', 'x² − 16 = (x − 4)²', 'x² + 5x − 24 = (x + 3)(x − 8)'], 'a', 'monic-factorisation', 'The first is complete. The second is a different expression. The third has the right product and the wrong sum.', hints('Check each by expansion or by the sum.', 'The second introduces a middle term.', 'The third adds to −5.', 'The first line is complete.')),
  choice('ua5-a10', 'A negative bracket constant and a negative root are', ['related by a change of sign for a factor x + a, and still different roles', 'always the same number', 'both discriminants'], 'a', 'bracket-roots', 'In x + 8 the constant is positive and the root is −8. The roles are different even when a sign connects them.', hints('Solve x + 8 = 0.', 'The constant in the factor is +8.', 'The root is −8.', 'The roles differ, and the sign connects them for this factor form.')),
]

const reflections = [
  reflection('ua5-r1', 'Explain how to predict the signs of a factor pair.', ['Use the sign of the product.', 'Use the sign of the sum.', 'Apply it to product −24 and sum 5.'], ['Says a positive product means the same sign.', 'Says a negative product means opposite signs and compares magnitudes.', 'Recovers −3 and 8.'], 'A positive product means the signs agree, and the sum says which sign. A negative product means the signs differ, and the larger magnitude takes the sign of the sum. For −24 and 5, the pair is −3 and 8.', 'sign-deduction'),
  reflection('ua5-r2', 'Why is a negative times a negative positive?', ['Give the pattern through zero or a distributive argument.', 'Use a numerical example.', 'Say what this means for a quadratic constant term.'], ['Gives a reason rather than a table alone.', 'Includes an example.', 'Connects it to a positive constant.'], '3 × (0 − 1) = −3 by distributivity, and the same reasoning extends to a negative first factor. (−3)(−8) = 24, so (x − 3)(x − 8) has a positive constant.', 'sign-deduction'),
  reflection('ua5-r3', 'Distinguish a negative coefficient, a negative bracket constant, a negative root and a negative discriminant.', ['Say what each one describes.', 'Give one example of a negative root.', 'Say which of them means there is no real solution.'], ['Separates the four ideas.', 'Gives a root such as −8.', 'Identifies the discriminant.'], 'A coefficient is a number in an expression. A bracket constant is a number in a factor. A root is a solution, such as x = −8. Only a negative discriminant means there is no real solution.', 'discriminant'),
]

const questions = [...guided, ...independent, ...conceptual, ...misconception, ...extension, ...assessment, ...reflections]
const ids = (items: Question[]) => items.map((item) => item.id)
const section = (id: string, title: string, paragraphs: string[], extra: Partial<LessonSection> = {}): LessonSection => ({ id, title, paragraphs, ...extra })

export const negativeNumbersLesson = assemble({
  meta: {
    id: 'negative-numbers',
    courseId,
    version: 1,
    sequence: 5,
    title: 'Mastering Negative Numbers',
    subtitle: 'Signed reasoning for factorisation',
    description: 'Signs can be predicted from the product and the sum. A negative root, a negative coefficient and a negative discriminant are different ideas.',
    estimatedMinutes: 45,
    available: true,
    objectives: [
      'Separate the sign of a number from its absolute value.',
      'Justify the multiplication sign pattern from distributivity.',
      'Predict signs before listing factor pairs.',
      'Factorise quadratics whose coefficients are negative, including a zero factor.',
    ],
    prerequisites: ['understanding-quadratics'],
    competencies: ['signed-multiplication', 'sign-prediction', 'monic-quadratic-factorisation', 'quadratic-roots'],
  },
  glossary: [
    { id: 'ua5-magnitude', term: 'Absolute magnitude', definition: 'The size of a number, ignoring its sign. The absolute magnitude of −8 is 8.' },
    { id: 'ua5-same-sign', term: 'Same-sign pair', definition: 'Two numbers whose product is positive. The sum then says whether both are positive or both are negative.' },
    { id: 'ua5-opposite', term: 'Opposite-sign pair', definition: 'Two numbers whose product is negative. The sum has the sign of the number with the greater absolute magnitude.' },
  ],
  examples,
  activities: ['signed-number-line', 'multiplication-pattern', 'same-sign-lab', 'signed-magnitude', 'negative-pairs', 'signed-quadratic-lab', 'zero-case', 'sign-error-workspace'],
  questions,
  pools: { guided: ids(guided), independent: ids(independent), conceptual: ids(conceptual), misconception: ids(misconception), extension: ids(extension), assessment: ids(assessment), reflection: ids(reflections) },
  sections: [
    section('l5-line', 'Sign and size', [
      'A number line shows direction as well as distance. The sign is the direction. The absolute magnitude is the distance from zero.',
      'This lesson assumes you have already met negative numbers. It uses them in the decisions factorisation requires.',
    ], { activityId: 'signed-number-line' }),
    section('l5-pattern', 'Why the sign pattern continues', [
      '3 × 2 = 6, 3 × 1 = 3, 3 × 0 = 0, and the products fall by 3 at each step. The next values are 3 × −1 = −3 and 3 × −2 = −6.',
      'The same step is the distributive law: 3 × (0 − 1) = 0 − 3. Extending the first factor below zero uses the same law. A memorised table is a summary of this pattern, not a substitute for it.',
    ], { activityId: 'multiplication-pattern' }),
    section('l5-same', 'A positive product', [
      'A positive product means the two numbers have the same sign. If their sum is positive, both are positive. If their sum is negative, both are negative. This assumes a real pair exists.',
    ], { activityId: 'same-sign-lab', examples: [examples[0], examples[3]] }),
    section('l5-opposite', 'A negative product', [
      'A negative product means the signs differ. The sum is then a comparison of magnitudes: the larger magnitude keeps its sign in the sum.',
      'For product −24 and sum 5, the pair is −3 and 8. The magnitudes 3 and 8 compare, and the positive one is larger.',
    ], { activityId: 'signed-magnitude', examples: [examples[1], examples[2]] }),
    section('l5-pairs', 'Signed factor pairs', [
      'List the positive pairs first, then attach the two possible sign patterns. Reject a pair whose product is right and whose sum is not.',
    ], { activityId: 'negative-pairs' }),
    section('l5-build', 'Four signed quadratics', [
      '(x + 3)(x + 8) gives a positive sum and a positive product. (x − 3)(x − 8) changes both signs and keeps the product positive. (x − 3)(x + 8) and (x + 3)(x − 8) have a negative product, and their middle signs disagree.',
      'Predict the signs of B and C before expanding.',
    ], { activityId: 'signed-quadratic-lab' }),
    section('l5-zero', 'Zero', [
      'ab = 0 only when at least one of a or b is zero. In a quadratic, a zero constant means x is a factor: x² + 5x = x(x + 5), and x² − 6x = x(x − 6).',
      'A zero sum with a negative product is a difference of squares. A repeated zero is the equation x² = 0.',
    ], { activityId: 'zero-case', examples: [examples[4], examples[5]] }),
    section('l5-errors', 'Four different negatives', [
      'A negative bracket constant, a negative coefficient, a negative root and a negative discriminant answer different questions. Mixing them up produces confident but unrelated corrections.',
    ], { activityId: 'sign-error-workspace', questionIds: ids(misconception) }),
    section('l5-worked', 'Worked examples', ['Predict the sign pattern in words before you read the brackets.'], { examples }),
    section('l5-guided', 'Guided practice', ['The first questions are about signs. The later ones use those predictions.'], { questionIds: ids(guided) }),
    section('l5-independent', 'Independent practice', ['Write the sign prediction beside the question, then factorise.'], { questionIds: ids(independent) }),
    section('l5-concepts', 'Conceptual questions', ['These ask for the reason, not only the pair.'], { questionIds: ids(conceptual) }),
    section('l5-extension', 'Harder signed pairs', ['The extension keeps the same sign logic with larger magnitudes. Lesson 6 leaves monic quadratics.'], { questionIds: ids(extension) }),
    section('l5-assessment', 'Lesson assessment', ['Predict, then factorise. One item asks you to spot a finished line among incorrect ones.'], { questionIds: ids(assessment) }),
    section('l5-reflection', 'Reflection', ['The model answers are there for comparison after you have written.'], { questionIds: ids(reflections) }),
  ],
})
