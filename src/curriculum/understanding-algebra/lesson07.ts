import type { Question } from '../../types/question.ts'
import type { LessonSection, WorkedExample } from '../schema.ts'
import { assemble, choice, example, expression, hints, numeric, reflection } from './author.ts'

const courseId = 'understanding-algebra'

function factorise(id: string, polynomial: string, answer: string, why: string, mode: 'common-factor' | 'factorised-integer' = 'factorised-integer', followUp?: string): Question {
  return expression(id, `Factorise ${polynomial}.`, polynomial, mode, 'strategy', `${answer}\n${why}`, hints(
    'Name the structure before you calculate. A common factor, an identity, a monic pair and an AC pair are different first moves.',
    why,
    'Do the first move, then look again at what remains.',
    `One complete form is ${answer}.`,
  ), followUp)
}

const examples: WorkedExample[] = [
  example('ua7-ex-1', 'Choosing a common factor', 'Factorise 8x² + 12x without being told the method.', [
    { text: 'Both terms share 4x.', latex: '8x^2 + 12x = 4x(2x + 3)' },
  ], 'The bracket has no further common factor.'),
  example('ua7-ex-2', 'Choosing an identity', 'Factorise x² − 16.', [
    { text: 'There is no middle term, and both terms are squares.', latex: 'x^2 - 16 = (x - 4)(x + 4)' },
  ], 'A squared difference would have produced a middle term, so that was the wrong structure.'),
  example('ua7-ex-3', 'Choosing a monic pair', 'Factorise x² + 7x + 12.', [
    { text: 'The leading coefficient is 1, so the pair adds to 7 and multiplies to 12.', latex: '(x + 3)(x + 4)' },
  ], '2 and 6 multiply to 12 but add to 8, so they are not the pair.'),
  example('ua7-ex-4', 'Choosing AC', 'Factorise 6x² + 11x + 3.', [
    { text: 'The leading coefficient is not 1. AC = 18, and the pair is 9 and 2.', latex: '(3x + 1)(2x + 3)' },
  ], 'Using the product 3 instead of 18 is the monic method applied in the wrong place.'),
  example('ua7-ex-5', 'Two stages', 'Factorise 4x² − 36.', [
    { text: 'Extract 4, then use a difference of squares.', latex: '4(x - 3)(x + 3)' },
  ], 'One stage would have left a factorable quadratic, or left common factors inside the brackets.'),
]

const diagnostic = [
  factorise('ua7-d1', '6x + 12', '6(x + 2)', 'The highest common numerical factor is 6.', 'common-factor'),
  expression('ua7-d2', 'Expand 3(x + 4).', '3x+12', 'expanded', 'common-factors', '3x + 12\nDistribute 3.', hints('Multiply both terms.', 'Keep the second product.', '3 times 4 is 12.', 'The expansion is 3x + 12.')),
  factorise('ua7-d3', 'x^2 + 7x + 12', '(x + 3)(x + 4)', 'The pair is 3 and 4.'),
  factorise('ua7-d4', 'x^2 + 5x - 24', '(x + 8)(x - 3)', 'The signs differ.'),
  factorise('ua7-d5', '6x^2 + 11x + 3', '(3x + 1)(2x + 3)', 'AC = 18.'),
  choice('ua7-d6', 'Which statement is wrong?', ['(x + 3)² = x² + 9', '(x + 3)² = x² + 6x + 9', 'x² − 9 = (x − 3)(x + 3)'], 'a', 'identities', 'The square is missing its middle term.', hints('Expand the square fully.', 'There should be a middle term.', 'x² + 9 has none.', 'The first statement is wrong.')),
]

const guided = [
  choice('ua7-g1', 'What is a sensible first move for 8x² + 12x?', ['Extract the common factor 4x.', 'Use the AC method on 8 and 12 as if both were constants in a three-term quadratic.', 'Substitute u = x².'], 'a', 'strategy', 'There are two terms and a shared factor. A substitution is for a repeated higher power.', hints('Count the terms.', 'Both are divisible by 4x.', 'No constant term is present.', 'Extract 4x.')),
  choice('ua7-g2', 'What is a sensible first move for x² − 25?', ['Recognise a difference of squares.', 'Look for a middle term that is not there.', 'Extract x from both terms.'], 'a', 'strategy', 'There is no middle term. x does not divide 25.', hints('Look at the number of terms.', 'Both are squares.', 'The sign between them is minus.', 'Use a difference of squares.')),
  choice('ua7-g3', 'What is a sensible first move for x² + 6x + 9?', ['Recognise a perfect square.', 'Treat it as a difference of squares.', 'Divide the whole expression by x.'], 'a', 'strategy', '3 and 3 add to 6 and multiply to 9.', hints('Check whether the middle term is twice a product.', '3² = 9 and 2 × 3x = 6x.', 'It matches a square.', 'Recognise the perfect square.')),
  choice('ua7-g4', 'What is a sensible first move for 6x² + 11x + 3?', ['Use a pair that multiplies to 18 and adds to 11.', 'Use a pair that multiplies to 3 and adds to 11.', 'Substitute u = 6x.'], 'a', 'strategy', 'The leading coefficient means the product is AC.', hints('A is not 1.', 'Multiply A by C.', 'Then find the pair.', 'The product is 18.')),
  factorise('ua7-g5', 'x^2 - 9', '(x - 3)(x + 3)', 'Difference of squares.'),
  factorise('ua7-g6', '3x^2 + 21x + 30', '3(x + 5)(x + 2)', 'Extract 3, then factorise.'),
  choice('ua7-g7', 'Testing x = 1 in a claimed identity is best described as', ['one piece of evidence, not a proof', 'a proof for every x', 'a factorisation'], 'a', 'identities', 'One value cannot police every other value.', hints('A sample has a limited domain.', 'Another value might disagree.', 'Expansion covers every permitted x.', 'The test is evidence.')),
  numeric('ua7-g8', 'How many of the conditions “common factor, difference of squares, perfect square” apply to 4x² − 36 before it is rewritten? Count a common factor and a difference of squares, and do not count a perfect square.', '2', 'strategy', '2\nIt has a common factor, and the structure that remains is a difference of squares. It is not a perfect square, because a perfect square of this kind has a middle term.', hints('Look for a common factor.', 'Then look at the two square terms.', 'There is no middle term, so it is not a perfect square trinomial.', 'Two of the descriptions apply.')),
]

const independent = [
  ...diagnostic,
  factorise('ua7-i1', '10x + 15', '5(2x + 3)', 'The highest common factor is 5.', 'common-factor'),
  factorise('ua7-i2', 'x^2 - 2x - 15', '(x - 5)(x + 3)', 'The signs differ.'),
  factorise('ua7-i3', '4x^2 - 36', '4(x - 3)(x + 3)', 'Two stages.'),
  factorise('ua7-i4', 'x^2 + 6x + 9', '(x + 3)^2', 'A repeated factor.'),
  choice('ua7-i5', 'x² + 4x + 7 should be left unfactorised over the reals because', ['its discriminant is negative', 'its leading coefficient is 1', 'it has a common factor of 7'], 'a', 'discriminant', 'D = 16 − 28 = −12.', hints('Compute B² − 4C.', 'The result is negative.', 'There is no real pair.', 'The discriminant is negative.')),
  factorise('ua7-i6', '2x^2 + 7x + 3', '(2x + 1)(x + 3)', 'AC = 6.'),
  choice('ua7-i7', 'Which factorisation matches x⁴ + 5x² + 4?', ['(x² + 1)(x² + 4)', '(x + 1)(x + 4)', '(x² + 5)(x + 4)'], 'a', 'monic-factorisation', '(x² + 1)(x² + 4)\nLet u = x². Then u² + 5u + 4 = (u + 1)(u + 4). Neither factor is linear over the reals.', hints('The powers are even.', 'Let u = x².', 'The pair is 1 and 4.', '(x² + 1)(x² + 4).')),
]

const conceptual = [
  choice('ua7-c1', 'A useful strategy list is', ['a guide that still allows another valid method', 'a rule that forbids every alternative', 'a list of formulas to memorise without meanings'], 'a', 'strategy', 'Common factor, identities, monic pairs, AC, substitution and a check are a sensible order of attention, not a ban on other reasoning.', hints('More than one correct route can exist.', 'The list prevents a missed common factor.', 'It does not forbid another valid route.', 'It is a guide.')),
  choice('ua7-c2', 'An expression may belong to more than one category when', ['a common factor reveals a second structure', 'categories are only names for the answer', 'a quadratic cannot be a difference of squares'], 'a', 'strategy', '4x² − 36 is a quadratic, a common-factor expression and, after extraction, a difference of squares.', hints('Look at 4x² − 36.', 'It has a common factor.', 'What remains is an identity.', 'More than one description applies.')),
  choice('ua7-c3', 'Enumeration and the direct formula for a sum and product should be compared by', ['whether they produce the same numbers and how the reasoning differs', 'which one is faster', 'which one uses fewer symbols'], 'a', 'direct-method', 'Speed is not the measure of understanding.', hints('Both can give 3 and 8 for sum 11 and product 24.', 'One lists pairs.', 'The other uses D.', 'Compare the reasoning.')),
  choice('ua7-c4', 'Three matching numerical values of an identity', ['do not by themselves prove it', 'prove it for every number', 'replace expansion'], 'a', 'identities', 'A fourth value could still fail. Expansion does not leave that gap.', hints('Each value is one case.', 'The identity claims every permitted value.', 'Expansion covers that claim.', 'The values do not prove it.')),
  choice('ua7-c5', 'Verification by expansion checks', ['symbolic equivalence of the two writings', 'that the student worked quickly', 'that the expression is an equation'], 'a', 'strategy', 'Expansion transforms one writing into the other for every permitted value.', hints('Start from the factorised writing.', 'Multiply.', 'Compare with the original.', 'This is symbolic equivalence.')),
  choice('ua7-c6', 'A transfer problem is one that', ['uses a familiar relationship in a form you have not just copied', 'repeats the previous line with the same numbers', 'can only be solved by guessing'], 'a', 'strategy', 'The relationship is familiar. The packaging is not a copy of the last example.', hints('Look for the relationship rather than the last template.', 'A common factor can hide inside a difference of squares.', 'The method is chosen, not announced.', 'The relationship is familiar and the form is not a copy.')),
  choice('ua7-c7', 'Constructing a quadratic with given bracket constants is', ['the reverse of factorising', 'only possible for monic expressions', 'a way of finding a GCSE grade'], 'a', 'monic-factorisation', 'You choose the structure and expand. More than one order is the same answer.', hints('Start from the brackets.', 'Expand.', 'The coefficients are determined.', 'It reverses factorising.')),
  choice('ua7-c8', 'This course’s assessments do not award an official GCSE grade because', ['they are internally authored checks of this curriculum', 'the questions are too short to mark', 'a timer is mandatory'], 'a', 'strategy', 'The score describes performance on these questions. It is not a public-exam grade.', hints('The questions were written for this course.', 'A public grade has a different standard-setting process.', 'The score is still useful.', 'They are internal checks.')),
]

const misconception = [
  choice('ua7-m1', 'The first incorrect step in “(x + 3)² = x² + 9” is', ['deleting the cross-product', 'squaring x', 'writing a bracket'], 'a', 'identities', 'x² is right and 9 is right. The missing 6x is the error.', hints('Expand term by term.', 'Two of the three terms are present.', 'The middle one is missing.', 'The cross-product was deleted.'), 'Expand (x + 4)².'),
  choice('ua7-m2', 'The statement x² − 16 = (x − 4)² is wrong because', ['the right-hand side has a middle term', '16 is not a square', 'a difference cannot be factorised'], 'a', 'identities', '(x − 4)² = x² − 8x + 16.', hints('Expand the square.', 'Compare middle terms.', 'The left-hand side has none.', 'The middle term shows they differ.'), 'Write the correct factorisation of x² − 16.'),
  choice('ua7-m3', '6x² + 9x = 3(2x² + 3x), presented as fully factorised, is', ['incomplete, because x is still common', 'unequal', 'the only possible writing'], 'a', 'common-factors', 'Continue to 3x(2x + 3).', hints('Check equality first.', 'Then look inside the bracket.', 'x divides both terms.', 'The factorisation is incomplete.'), 'Factorise 10x² + 15x completely.'),
  choice('ua7-m4', 'x² + 7x + 12 = (x + 2)(x + 6) fails because', ['the sum of 2 and 6 is 8, not 7', 'the product is not 12', 'the leading term is not x²'], 'a', 'factor-pairs', 'The product was checked and the sum was not.', hints('Multiply 2 by 6.', 'Then add them.', 'The sum is 8.', 'The sum does not match.'), 'Give a pair for 12 that does add to 7.'),
  choice('ua7-m5', 'A student expands to check a factorisation and compares only the first term. What is missing?', ['The other coefficients.', 'The decision to factorise.', 'A negative discriminant.'], 'a', 'strategy', 'Equivalence needs every coefficient.', hints('An expansion has more than a leading term.', 'Compare the middle and the constant.', 'One matching term is not enough.', 'The other coefficients were not checked.'), 'Expand (x + 1)(x + 6) and name every term.'),
  choice('ua7-m6', 'Selecting the AC method for x² + 7x + 12 is', ['possible but unnecessary, because the leading coefficient is already 1', 'the only correct method', 'incorrect because AC would not equal 12'], 'a', 'strategy', 'AC equals C when A is 1, so the monic method is the same arithmetic. It is not wrong; it is the monic case.', hints('Compute A.', 'A is 1.', 'AC = C.', 'The method collapses to the monic case, so it is unnecessary rather than forbidden.')),
]

const extension = [
  factorise('ua7-e1', '2x^2 - 18', '2(x - 3)(x + 3)', 'Extract 2, then use a difference of squares.'),
  choice('ua7-e2', 'A quadratic with roots −2 and 5 can be written', ['(x + 2)(x − 5)', '(x − 2)(x + 5)', 'x² − 2x + 5'], 'a', 'quadratic-roots', 'The bracket constants are the negations of the roots.', hints('A root of −2 gives the factor x + 2.', 'A root of 5 gives the factor x − 5.', 'Multiply those factors.', '(x + 2)(x − 5).')),
  numeric('ua7-e3', 'What constant term does (x + 4)(x − 4) have?', '-16', 'identities', '−16\n4 × −4 = −16.', hints('Multiply the constants.', 'The signs differ.', 'The product is −16.', 'The constant is −16.')),
  choice('ua7-e4', 'Which constructed expression has a repeated factor?', ['x² + 10x + 25', 'x² + 10x + 24', 'x² + 10x'], 'a', 'monic-factorisation', '(x + 5)² = x² + 10x + 25.', hints('A repeated factor has equal bracket constants.', 'Their product is a square.', '25 is 5² and the middle is 2 × 5x.', 'x² + 10x + 25.')),
]

const assessment = [
  factorise('ua7-a1', '8x^2 + 12x', '4x(2x + 3)', 'Extract 4x.', 'common-factor'),
  factorise('ua7-a2', 'x^2 - 16', '(x - 4)(x + 4)', 'Difference of squares.'),
  factorise('ua7-a3', 'x^2 + 7x + 12', '(x + 3)(x + 4)', 'Monic pair.'),
  factorise('ua7-a4', 'x^2 - 5x - 24', '(x - 8)(x + 3)', 'Signed pair.'),
  factorise('ua7-a5', '6x^2 + 11x + 3', '(3x + 1)(2x + 3)', 'AC method.'),
  factorise('ua7-a6', '4x^2 - 36', '4(x - 3)(x + 3)', 'Two stages.'),
  choice('ua7-a7', 'Which line is the first incorrect one? Line A: (x + 3)² = x² + 6x + 9. Line B: x² − 16 = (x − 4)². Line C: 6x + 12 = 6(x + 2).', ['Line B', 'Line A', 'Line C'], 'a', 'identities', 'Line B replaces a difference of squares by a squared difference.', hints('Expand each right-hand side.', 'Line A matches.', 'Line C matches.', 'Line B does not.')),
  choice('ua7-a8', 'A sensible first move for x⁴ + 5x² + 4 is', ['substitute u = x²', 'look for four integer roots immediately', 'extract x'], 'a', 'strategy', 'The powers are even. x does not divide the constant 4.', hints('Look at the powers.', 'They form a quadratic in x².', 'The constant has no factor x.', 'Substitute u = x².')),
  numeric('ua7-a9', 'What is the discriminant of x² + 4x + 7?', '-12', 'discriminant', '−12\nThere is no real factor pair.', hints('Use B² − 4C.', '16 − 28.', 'The result is negative.', 'The discriminant is −12.')),
  choice('ua7-a10', 'After an assessment, a suggested revision link is', ['a prompt based on the recorded attempts, not a validated educational diagnosis', 'an official statement of mathematical ability', 'a lock that prevents returning to an earlier lesson'], 'a', 'strategy', 'The record can point to a lesson section. It does not diagnose the student.', hints('The data are attempts on these questions.', 'A link can still be useful.', 'It is not a clinical or official diagnosis.', 'It is a prompt, not a diagnosis.')),
]

const reflections = [
  reflection('ua7-r1', 'Explain what factorisation means and why it reverses expansion.', ['Use one common-factor example.', 'Use one quadratic example.', 'Say how you would check either.'], ['Defines factorisation as a product.', 'Shows the reverse of an expansion.', 'Names expansion as the check.'], 'Factorisation writes an expression as a product. Expansion multiplies that product back out. For 6x + 12 the product is 6(x + 2). For x² + 7x + 12 it is (x + 3)(x + 4). Expanding either result recovers the start.', 'strategy'),
  reflection('ua7-r2', 'Explain why the monic method and the AC method are related.', ['Say what the monic pair multiplies to.', 'Say what the AC pair multiplies to.', 'Show that they agree when A = 1.'], ['States the monic product C.', 'States the product AC.', 'Checks the case A = 1.'], 'In (x + a)(x + b) the numbers add to B and multiply to C. In (px + q)(rx + s) the middle contributions add to B and multiply to AC. When A = 1, AC = C, so the monic method is the special case.', 'non-monic-factorisation'),
  reflection('ua7-r3', 'How has your understanding of algebra changed across the course? There is no single correct narrative.', ['Name one idea that became clearer.', 'Name one check you now use.', 'Name one confusion you can now separate.'], ['Refers to a specific idea.', 'Includes a check.', 'Separates two things that had been muddled.'], 'A strong response might say that factorising is no longer a list of templates: the structure suggests the move, and expansion checks it. Signs, roots and discriminants are now separate decisions.', 'strategy'),
]

const laterIndependent = independent.slice(diagnostic.length)
const questions = [...diagnostic, ...guided, ...laterIndependent, ...conceptual, ...misconception, ...extension, ...assessment, ...reflections]
const ids = (items: Question[]) => items.map((item) => item.id)
const section = (id: string, title: string, paragraphs: string[], extra: Partial<LessonSection> = {}): LessonSection => ({ id, title, paragraphs, ...extra })

export const synthesisLesson = assemble({
  meta: {
    id: 'synthesis',
    courseId,
    version: 1,
    sequence: 7,
    title: 'Putting Everything Together',
    subtitle: 'Choose a method, carry it out, and check',
    description: 'The structure of an expression suggests the first move. Expansion checks the result. A cumulative assessment sits separately from this lesson’s own assessment.',
    estimatedMinutes: 60,
    available: true,
    objectives: [
      'Attempt a mixed set before rereading the methods.',
      'Choose a first method and say why it fits.',
      'Correct a plausible wrong line and verify the correction.',
      'Construct an expression that meets a stated condition.',
    ],
    prerequisites: ['advanced-factorisation'],
    competencies: ['method-selection', 'mathematical-reasoning', 'mathematical-verification', 'transfer'],
  },
  glossary: [
    { id: 'ua7-strategy', term: 'Strategy', definition: 'A guide for what to look at first: a common factor, an identity, a monic pair, an AC pair, a substitution, and a check. Another valid method is still acceptable.' },
    { id: 'ua7-transfer', term: 'Transfer', definition: 'Using a familiar relationship on a problem that is not a copy of the last example.' },
    { id: 'ua7-proof', term: 'Proof', definition: 'An argument that covers every permitted value. A handful of matching numbers is evidence, not a proof.' },
  ],
  examples,
  activities: ['strategy-chooser', 'structure-classifier', 'method-comparison', 'error-investigation', 'problem-constructor', 'transfer-lab', 'verification-lab', 'strategy-selector'],
  questions,
  pools: {
    guided: ids(guided),
    independent: ids(independent),
    conceptual: ids(conceptual),
    misconception: ids(misconception),
    extension: ids(extension),
    assessment: ids(assessment),
    reflection: ids(reflections),
  },
  sections: [
    section('l7-diagnostic', 'Retrieval before the review', [
      'Attempt these six items before you read the later sections. Hints stay hidden until you ask. The results can point you back to an earlier lesson; they are not a diagnosis.',
    ], { questionIds: ids(diagnostic) }),
    section('l7-strategy', 'A flexible order of attention', [
      'Look for a common factor. Then ask whether you can see a difference of squares or a perfect square. Then decide whether the quadratic is monic or not. A hidden quadratic in x² may need a substitution. Ask whether another stage remains, and check by expansion.',
      'This is a guide. Another valid method is not excluded by the list.',
    ], { activityId: 'strategy-chooser' }),
    section('l7-classify', 'More than one label', [
      '4x² − 36 is a quadratic, it has a common factor, and what remains is a difference of squares. Forcing one label would hide a stage.',
    ], { activityId: 'structure-classifier' }),
    section('l7-compare', 'Comparing methods', [
      'Listing pairs, using D = S² − 4P, and expanding a guess can all finish at 3 and 8 for sum 11 and product 24. The comparison is about the reasoning. Speed is not the measure.',
    ], { activityId: 'method-comparison', examples: [examples[2]] }),
    section('l7-errors', 'Incorrect working', [
      '(x + 3)² = x² + 9 omits the cross-product. x² − 16 = (x − 4)² confuses two identities. 6x² + 9x = 3(2x² + 3x) is equal and incomplete. x² + 7x + 12 = (x + 2)(x + 6) has the right product and the wrong sum.',
      'Find the first incorrect or incomplete step, name the confusion, correct it, and expand the correction.',
    ], { activityId: 'error-investigation', questionIds: ids(misconception), examples: [examples[1], examples[4]] }),
    section('l7-construct', 'Building an expression', [
      'You can start from bracket constants, from roots, from a sum and a product, from a repeated factor, from a non-monic pair, or from a two-stage structure. More than one writing can meet the same condition.',
    ], { activityId: 'problem-constructor' }),
    section('l7-transfer', 'Unfamiliar packaging', [
      '2x² − 18 does not announce “common factor” or “difference of squares”. Both are present. The hint in the activity stays hidden until you ask, and it does not name the method in the question stem.',
    ], { activityId: 'transfer-lab', examples: [examples[0], examples[3]] }),
    section('l7-verify', 'Evidence, equivalence and proof', [
      'A few matching values support a claim and do not prove it. Symbolic expansion shows two writings are equivalent. A general identity, such as the difference of squares, needs an argument that does not depend on a chosen number.',
    ], { activityId: 'verification-lab' }),
    section('l7-mastery', 'What the course has been building', [
      'Factorisation writes a product. It reverses expansion. A common factor is divided out of every term. A monic pair adds to B and multiplies to C. An AC pair adds to B and multiplies to AC. Signs can be predicted from the product and the sum. The number system decides how far a factorisation continues. Expansion checks the result.',
      'The cumulative assessment of the whole course is separate from this lesson’s ten questions. It is linked from the course page.',
    ], { activityId: 'strategy-selector' }),
    section('l7-worked', 'Worked examples', ['Each example starts from the expression, not from the name of a method.'], { examples }),
    section('l7-guided', 'Guided practice', ['Choose the first move, then carry it out.'], { questionIds: ids(guided) }),
    section('l7-independent', 'Independent practice', ['The method is not named in the factorisation items.'], { questionIds: ids(laterIndependent) }),
    section('l7-concepts', 'Conceptual questions', ['These ask you to judge a method, a piece of evidence, or a score.'], { questionIds: ids(conceptual) }),
    section('l7-extension', 'Constructing and transferring', ['Build or recognise a structure from a condition.'], { questionIds: ids(extension) }),
    section('l7-assessment', 'Lesson assessment', ['This is the lesson assessment, not the cumulative course assessment. Hints are recorded separately.'], { questionIds: ids(assessment) }),
    section('l7-reflection', 'Final reflection', ['Describe the change in your understanding in specific mathematical language. Then compare it with the model, which is one adequate account rather than the only one.'], { questionIds: ids(reflections) }),
  ],
})
