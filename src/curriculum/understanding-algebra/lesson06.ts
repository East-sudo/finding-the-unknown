import type { Question } from '../../types/question.ts'
import type { LessonSection, WorkedExample } from '../schema.ts'
import { assemble, choice, example, expression, hints, numeric, reflection } from './author.ts'

const courseId = 'understanding-algebra'

function factorise(id: string, polynomial: string, answer: string, why: string, followUp?: string): Question {
  return expression(id, `Factorise ${polynomial} completely over the integers.`, polynomial, 'factorised-integer', 'non-monic-factorisation', `${answer}\n${why}`, hints(
    'If the leading coefficient is not 1, the pair multiplies to AC and adds to B. Extract a common factor first when there is one.',
    why,
    'Split the middle term, group, and expand the result as a check.',
    `One complete factorisation is ${answer}.`,
  ), followUp)
}

const examples: WorkedExample[] = [
  example('ua6-ex-1', 'The AC method', 'Factorise 6x² + 11x + 3.', [
    { text: 'AC = 18. The pair 9 and 2 adds to 11.', latex: '6x^2 + 9x + 2x + 3' },
    { text: 'Group and extract the common bracket.', latex: '3x(2x + 3) + 1(2x + 3) = (3x + 1)(2x + 3)' },
  ], 'Expansion returns 6x² + 6x + 5x + 3 = 6x² + 11x + 3.'),
  example('ua6-ex-2', 'A negative constant', 'Factorise 12x² − 7x − 10.', [
    { text: 'AC = −120. One pair that adds to −7 is −15 and 8.', latex: '12x^2 - 15x + 8x - 10 = 3x(4x - 5) + 2(4x - 5)' },
  ], 'The factorisation is (3x + 2)(4x − 5). Another split of the middle term can be valid if it uses a pair with the same sum and product.'),
  example('ua6-ex-3', 'A common factor first', 'Factorise 3x² + 21x + 30.', [
    { text: '3 is common. Stopping there leaves a quadratic.', latex: '3(x^2 + 7x + 10) = 3(x + 5)(x + 2)' },
  ], 'The first extraction is equivalent and incomplete.'),
  example('ua6-ex-4', 'A common factor and a difference of squares', 'Factorise 4x² − 36.', [
    { text: 'Extract 4, then use a difference of squares.', latex: '4(x^2 - 9) = 4(x - 3)(x + 3)' },
  ], '4x² − 36 is also (2x − 6)(2x + 6), which still has common factors inside the brackets. The form with 4 outside and primitive brackets is the complete integer factorisation.'),
  example('ua6-ex-5', 'A non-monic perfect square', 'Factorise 9x² + 24x + 16.', [
    { text: '3x and 4 are the repeated factors.', latex: '9x^2 + 24x + 16 = (3x + 4)^2' },
  ], 'The middle term is 2 × 3x × 4.'),
  example('ua6-ex-6', 'Factorising in stages', 'Factorise x⁴ − 16.', [
    { text: 'Treat it first as a difference of squares.', latex: 'x^4 - 16 = (x^2 - 4)(x^2 + 4)' },
    { text: 'Only x² − 4 factorises further over the reals.', latex: '(x - 2)(x + 2)(x^2 + 4)' },
  ], 'x² + 4 has no real linear factors. Over the complex numbers it would split further. The permitted number system changes where the factorisation stops.'),
  example('ua6-ex-7', 'A hidden quadratic', 'Factorise x⁴ + 5x² + 4.', [
    { text: 'Let u = x². Then u² + 5u + 4 = (u + 1)(u + 4).', latex: '(x^2 + 1)(x^2 + 4)' },
  ], 'Neither quadratic factor has real linear factors. Substitution found the structure; it did not invent roots that are not there.'),
]

const guided = [
  numeric('ua6-g1', 'For (3x + 1)(2x + 3), what is the leading coefficient pr?', '6', 'non-monic-factorisation', '6\n3 × 2 = 6.', hints('The leading coefficient is the product of the x coefficients.', 'Multiply 3 by 2.', 'The constant term is a different product.', 'The leading coefficient is 6.')),
  numeric('ua6-g2', 'For 6x² + 11x + 3, what is AC?', '18', 'non-monic-factorisation', '18\n6 × 3 = 18. The pair adds to 11 and multiplies to 18.', hints('A is 6 and C is 3.', 'Multiply them.', 'Do not multiply by B.', 'AC = 18.')),
  factorise('ua6-g3', '6x^2 + 11x + 3', '(3x + 1)(2x + 3)', 'The pair is 9 and 2.'),
  factorise('ua6-g4', '3x^2 + 21x + 30', '3(x + 5)(x + 2)', 'Extract 3 before factorising the quadratic.'),
  choice('ua6-g5', 'Which grouping of ax + 2a + bx + 2b is valid?', ['a(x + 2) + b(x + 2)', 'a(x + b) + 2(a + b)', 'x(a + 2) + 2(a + b)'], 'a', 'common-factors', 'The first grouping produces the common bracket x + 2. The third does as well if the last term is read carefully: x(a + b) + 2(a + b) is the other valid grouping. The printed third option uses x(a + 2), which is not a correct grouping of these terms.', hints('Factor each pair.', 'The first pair shares a.', 'The second pair shares b.', 'Both pairs leave x + 2.')),
  factorise('ua6-g6', '4x^2 - 36', '4(x - 3)(x + 3)', 'Extract 4, then factorise x² − 9.'),
  factorise('ua6-g7', '9x^2 + 24x + 16', '(3x + 4)^2', 'This is a perfect square.'),
  choice('ua6-g8', 'After substituting u = x², x⁴ + 5x² + 4 becomes', ['u² + 5u + 4', 'u + 5u + 4', 'x² + 5x + 4'], 'a', 'monic-factorisation', 'Every x² is one u, and x⁴ is u².', hints('Replace the repeated power.', 'x⁴ = (x²)².', 'The middle term contains x² once.', 'The quadratic is u² + 5u + 4.')),
]

const independent = [
  factorise('ua6-i1', '12x^2 - 7x - 10', '(3x + 2)(4x - 5)', 'AC = −120, and one working pair is 8 and −15.'),
  factorise('ua6-i2', '2x^2 + 7x + 3', '(2x + 1)(x + 3)', 'AC = 6, and the pair is 1 and 6.'),
  factorise('ua6-i3', '6x^2 + 9x', '3x(2x + 3)', 'The highest common factor is 3x.'),
  factorise('ua6-i4', '4x^2 - 49', '(2x - 7)(2x + 7)', 'This is a difference of squares with no extra numerical factor to extract.'),
  choice('ua6-i5', 'Which expression equals x⁴ − 16 and stops at real factors that do not split further into real linear factors?', ['(x − 2)(x + 2)(x² + 4)', '(x − 2)⁴', '(x − 4)(x + 4)'], 'a', 'identities', 'x² + 4 has no real linear factors. The other options are different polynomials.', hints('Start with a difference of squares in x².', 'Then factor x² − 4.', 'Leave x² + 4.', 'The complete real factorisation is (x − 2)(x + 2)(x² + 4).')),
  choice('ua6-i6', 'Which factorisation matches x⁴ + 5x² + 4?', ['(x² + 1)(x² + 4)', '(x + 1)(x + 4)', '(x² + 2)(x² + 2)'], 'a', 'monic-factorisation', 'With u = x², the pair is 1 and 4. Neither factor is linear over the reals.', hints('Substitute u = x².', 'Factor u² + 5u + 4.', 'Substitute back.', '(x² + 1)(x² + 4) is the factorisation.')),
  factorise('ua6-i7', '2x^2 - 8', '2(x - 2)(x + 2)', 'Extract 2, then use a difference of squares.'),
  factorise('ua6-i8', '4x^2 + 12x + 9', '(2x + 3)^2', '2x and 3 form a perfect square.'),
  numeric('ua6-i9', 'In (px + q)(rx + s), the two middle contributions multiply to AC. If p = 3, q = 1, r = 2 and s = 3, what is that product?', '18', 'non-monic-factorisation', '18\nThe contributions are 9 and 2, and AC = 6 × 3 = 18.', hints('Compute ps and qr.', '9 and 2.', 'Their product is 18.', 'The product is 18.')),
  choice('ua6-i10', 'Why must the two middle contributions multiply to AC?', ['(ps)(qr) = (pr)(qs) = AC', 'Because B is always prime.', 'Because the brackets are monic.'], 'a', 'non-monic-factorisation', 'Rearranging the product of the two middle contributions gives A times C.', hints('Write the two contributions.', 'Multiply them.', 'Regroup as (pr)(qs).', 'That product is AC.')),
  factorise('ua6-i11', '6x^2 - 7x - 3', '(3x + 1)(2x - 3)', 'AC = −18. The pair −9 and 2 adds to −7.'),
  choice('ua6-i12', '3(x² + 7x + 10), offered as a full factorisation of 3x² + 21x + 30, is', ['equivalent but incomplete', 'not equal to the original', 'fully factorised over the integers'], 'a', 'common-factors', 'The quadratic still factorises.', hints('Expand the 3.', 'The equality holds.', 'Look at the quadratic.', 'It is equivalent and incomplete.')),
]

const conceptual = [
  choice('ua6-c1', 'The ordinary monic method cannot be applied directly to B and C of 6x² + 11x + 3 because', ['the leading coefficient is not 1, so the constant is not the product of the numbers that add to B', 'the expression is not quadratic', '11 is prime'], 'a', 'non-monic-factorisation', 'The numbers that add to B multiply to AC, not necessarily to C.', hints('Compare (px + q)(rx + s) with (x + a)(x + b).', 'C is qs, while the middle uses a different pairing.', 'The product needed is AC.', 'C is not the product required by the monic shortcut.')),
  choice('ua6-c2', 'In (px + q)(rx + s), B equals', ['ps + qr', 'pr', 'qs'], 'a', 'non-monic-factorisation', 'The two cross-products are the middle contributions.', hints('Expand the product.', 'Collect the terms in x.', 'There are two of them.', 'B = ps + qr.')),
  choice('ua6-c3', 'Grouping works when', ['two groups produce the same bracket', 'every expression has four terms', 'the leading coefficient is 1'], 'a', 'common-factors', 'The shared bracket is then a common factor.', hints('Factor each group.', 'Compare the brackets.', 'A shared bracket can be extracted.', 'The groups need the same bracket.')),
  choice('ua6-c4', 'Extracting a common factor first matters because', ['the remaining expression may still factorise', 'a common factor prevents any further algebra', 'the AC method replaces the need to look for one'], 'a', 'common-factors', 'Stopping early leaves a factorised quadratic inside, or a difference of squares.', hints('Look at 3x² + 21x + 30.', '3 comes out.', 'The quadratic still has factors.', 'Further factorisation may remain.')),
  choice('ua6-c5', '4x² − 49 is recognised before any pair search because', ['it is a difference of squares', 'it is a perfect square with a middle term', 'its leading coefficient is prime'], 'a', 'identities', 'There is no middle term, and both remaining terms are squares.', hints('Look for a missing middle term.', 'Both terms are squares.', 'The sign between them is minus.', 'It is a difference of squares.')),
  choice('ua6-c6', 'Substitution u = x² is useful when', ['the powers of x are all even and form a quadratic in x²', 'every quartic has integer roots', 'the expression is linear'], 'a', 'monic-factorisation', 'The substitution makes the repeated structure visible. It does not guarantee linear factors.', hints('Look at the powers.', 'They are 4, 2 and 0.', 'Those are a quadratic in x².', 'Use the substitution when that pattern appears.')),
  choice('ua6-c7', 'x⁴ − 16 stops at (x − 2)(x + 2)(x² + 4) over the reals because', ['x² + 4 has no real linear factors', 'the difference of squares was used too many times', '16 is not a square'], 'a', 'number-classification', 'A different number system would allow a different last step. This course does not require complex factors.', hints('Try to write x² + 4 as a difference of squares over the reals.', 'A sum of squares does not factor that way.', 'The linear factors already found are genuine.', 'The remaining factor has no real linear factors.')),
  choice('ua6-c8', 'The factor theorem, used in the optional extension, says that if a polynomial is zero at x = 1, then', ['x − 1 is a factor', 'the polynomial is linear', 'every cubic factorises into three integer factors'], 'a', 'quadratic-roots', 'A zero value identifies one linear factor. It does not factorise arbitrary polynomials.', hints('This is a bounded test, not a general solver.', 'Evaluate at 1.', 'A zero value means that factor.', 'x − 1 is a factor.')),
]

const misconception = [
  choice('ua6-m1', 'A student looks for two numbers adding to 11 and multiplying to 3 in order to factorise 6x² + 11x + 3. What was missed?', ['The product should be AC = 18.', 'The sum should be 3.', 'The leading coefficient should be added to 11.'], 'a', 'non-monic-factorisation', 'The monic shortcut does not apply to C when A is not 1.', hints('A is not 1.', 'The required product is AC.', '6 × 3 = 18.', 'The product 3 is the wrong target.'), 'State the product needed for 2x² + 7x + 3.'),
  choice('ua6-m2', 'A student leaves 6x² + 9x as 3(2x² + 3x) and stops. What remains?', ['A common factor of x inside the bracket.', 'An unequal expression.', 'A non-monic quadratic with no common factor.'], 'a', 'common-factors', 'The complete extraction is 3x(2x + 3).', hints('Expand the proposal.', 'It is equal.', 'Look inside the bracket.', 'x is still common.'), 'Factorise 4x² + 10x completely.'),
  choice('ua6-m3', 'A student writes 4x² − 36 = (2x − 6)(2x + 6) and calls it complete. Why is the form incomplete over the integers?', ['Each bracket still has a common factor.', 'The expression is not a difference of squares.', 'The leading coefficient cannot be even.'], 'a', 'common-factors', '2 can be extracted from each bracket, giving 4(x − 3)(x + 3).', hints('Look at 2x − 6.', '2 is common there.', 'The same happens in the other bracket.', 'Common factors remain.')),
  choice('ua6-m4', 'A student factorises x⁴ + 5x² + 4 as (x + 1)(x + 4). What substitution was lost?', ['The factors belong to u = x², so they are x² + 1 and x² + 4.', 'The constant should be 20.', 'The powers should be added.'], 'a', 'monic-factorisation', '1 and 4 are the numbers for u, not for x.', hints('The original powers are even.', 'u + 1 becomes x² + 1.', 'A linear factor would give an odd power when expanded against another linear factor only if the total degree were 2.', 'The factors are quadratic.'), 'Give the factors of x⁴ + 5x² + 6 in the same style.'),
  choice('ua6-m5', 'A student says x⁴ − 16 = (x − 2)²(x + 2)². Does that equal x⁴ − 16?', ['No. That product is (x² − 4)² = x⁴ − 8x² + 16.', 'Yes. Repeated factors do not change a product.', 'Yes, because 16 is 2⁴.'], 'a', 'identities', 'The correct further factorisation of (x² − 4)(x² + 4) does not square x² − 4.', hints('Expand (x² − 4)².', 'A middle term appears.', 'x⁴ − 16 has no x² term.', 'The expressions differ.'), 'Write the correct real factorisation of x⁴ − 16.'),
  choice('ua6-m6', 'A student applies the AC method to 4x² − 36 without noticing a common factor and a difference of squares. The result may still be equivalent. What is the better first recognition?', ['Name the structure: a common factor and then a difference of squares.', 'There is no correct method except AC.', 'The expression is not quadratic.'], 'a', 'strategy', 'AC can work, and recognising the identity is shorter and less open to an incomplete bracket.', hints('Look at the missing middle term.', 'Both terms share 4.', 'What remains is a difference of squares.', 'Name that structure first.')),
]

const extension = [
  choice('ua6-e1', 'Optional. Evaluating x³ − 1 at x = 1 gives 0. What follows?', ['x − 1 is a factor', 'x³ − 1 cannot be factorised', 'the other factor is linear'], 'a', 'quadratic-roots', 'The factor theorem gives x − 1. The other factor is the quadratic x² + x + 1, which this course does not ask you to derive in general.', hints('A zero value identifies a linear factor.', 'The test value was 1.', 'The factor is x − 1.', 'x − 1 is a factor.')),
  factorise('ua6-e2', '8x^2 - 18', '2(2x - 3)(2x + 3)', 'Extract 2, then recognise a difference of squares.'),
  numeric('ua6-e3', 'Optional. What is 2³ + 2³? This is arithmetic beside the sum-of-cubes identity, not a request to factorise a cube in general.', '16', 'number-classification', '16\n8 + 8 = 16. The optional identity a³ + b³ = (a + b)(a² − ab + b²) is not required for the core lesson.', hints('Cube 2 first.', '8 + 8.', 'Add.', 'The value is 16.')),
  choice('ua6-e4', 'Which statement about number systems is accurate?', ['Factorisation can stop in different places over the integers, the reals and the complex numbers.', 'Every polynomial splits into linear factors over the integers.', 'Complex numbers are required for GCSE Higher Tier.'], 'a', 'number-classification', 'x² + 4 is a real factor that splits only if complex numbers are allowed. Complex factorisation is optional and is not required here.', hints('Use x⁴ − 16 as the example.', 'x² + 4 does not split over the reals.', 'It would be discussed differently over the complex numbers.', 'The stopping point depends on the number system.')),
]

const assessment = [
  factorise('ua6-a1', '6x^2 + 11x + 3', '(3x + 1)(2x + 3)', 'Use AC = 18.'),
  factorise('ua6-a2', '12x^2 - 7x - 10', '(3x + 2)(4x - 5)', 'Use a pair that multiplies to −120 and adds to −7.'),
  factorise('ua6-a3', '3x^2 + 21x + 30', '3(x + 5)(x + 2)', 'Extract 3 first.'),
  factorise('ua6-a4', '4x^2 - 36', '4(x - 3)(x + 3)', 'Extract 4, then use a difference of squares.'),
  factorise('ua6-a5', '9x^2 + 24x + 16', '(3x + 4)^2', 'Recognise a perfect square.'),
  choice('ua6-a6', 'A complete factorisation of x⁴ − 16 over the reals is', ['(x − 2)(x + 2)(x² + 4)', '(x² − 4)²', 'x⁴ − 16 left as a sum'], 'a', 'identities', 'The repeated difference of squares is a different polynomial.', hints('Factor as a difference of squares twice, where that is possible.', 'Stop at x² + 4.', 'Do not square x² − 4.', 'The real factorisation is (x − 2)(x + 2)(x² + 4).')),
  choice('ua6-a7', 'A factorisation of x⁴ + 5x² + 4 is', ['(x² + 1)(x² + 4)', '(x + 1)(x² + 4)', '(x² + 5)(x² + 4)'], 'a', 'monic-factorisation', 'Substitute u = x² and use the pair 1 and 4.', hints('Use u = x².', 'The monic quadratic is u² + 5u + 4.', 'Substitute back.', '(x² + 1)(x² + 4).')),
  choice('ua6-a8', 'Which first move fits 4x² − 36?', ['Extract the common factor.', 'Look for two numbers that add to 0 and multiply to −36, ignoring the 4.', 'Substitute u = x⁴.'], 'a', 'strategy', 'The common factor simplifies the difference of squares.', hints('Both terms are divisible by 4.', 'Then look at what remains.', 'A substitution is unnecessary.', 'Extract the common factor.')),
  numeric('ua6-a9', 'What is AC for 6x² − 7x − 3?', '-18', 'non-monic-factorisation', '−18\n6 × −3 = −18.', hints('Multiply A by C.', 'C is negative.', 'The product is negative.', 'AC = −18.')),
  factorise('ua6-a10', '6x^2 + 9x', '3x(2x + 3)', 'Extract the highest common factor 3x.'),
]

const reflections = [
  reflection('ua6-r1', 'Explain why the two numbers in the AC method multiply to AC and add to B.', ['Expand (px + q)(rx + s).', 'Name A, B and C.', 'Show the product of the middle contributions.'], ['Expands correctly.', 'Defines A = pr, B = ps + qr and C = qs.', 'Shows (ps)(qr) = AC.'], 'The expansion is prx² + (ps + qr)x + qs. The middle contributions ps and qr add to B and multiply to prqs, which is AC.', 'non-monic-factorisation'),
  reflection('ua6-r2', 'Why is 3(x² + 7x + 10) an incomplete factorisation of 3x² + 21x + 30?', ['Show that it is equal.', 'Show what remains.', 'Write the complete form.'], ['States equality.', 'Factorises the quadratic.', 'Writes 3(x + 5)(x + 2).'], 'The factor 3 has been extracted, so the expressions are equal. The quadratic is (x + 5)(x + 2), so the complete integer factorisation has three factors.', 'common-factors'),
  reflection('ua6-r3', 'Why can the same polynomial stop factorising at different stages in different number systems?', ['Use x⁴ − 16.', 'Say what happens over the reals.', 'Say what is not required in this course.'], ['Gives the real factorisation.', 'Explains that x² + 4 has no real linear factors.', 'Does not claim a complex calculation is required.'], 'Over the reals, x⁴ − 16 = (x − 2)(x + 2)(x² + 4), and x² + 4 does not factor further. A larger number system could split that last factor. GCSE Higher Tier does not require that step.', 'number-classification'),
]

const questions = [...guided, ...independent, ...conceptual, ...misconception, ...extension, ...assessment, ...reflections]
const ids = (items: Question[]) => items.map((item) => item.id)
const section = (id: string, title: string, paragraphs: string[], extra: Partial<LessonSection> = {}): LessonSection => ({ id, title, paragraphs, ...extra })

export const advancedFactorisationLesson = assemble({
  meta: {
    id: 'advanced-factorisation',
    courseId,
    version: 1,
    sequence: 6,
    title: 'Advanced Factorisation',
    subtitle: 'Non-monic quadratics, grouping, and where a factorisation stops',
    description: 'When the leading coefficient is not 1, the pair that adds to the middle coefficient multiplies to AC. Some structures are quicker to name than to search for.',
    estimatedMinutes: 70,
    available: true,
    objectives: [
      'Expand (px + q)(rx + s) and read off A, B and C.',
      'Use the AC method and grouping, then check by expansion.',
      'Extract a common factor before using a quadratic method or an identity.',
      'Use substitution for a quadratic in x², and say where a real factorisation stops.',
    ],
    prerequisites: ['negative-numbers'],
    competencies: ['non-monic-quadratic-factorisation', 'ac-method', 'grouping', 'substitution', 'hidden-quadratic-structures', 'complete-factorisation'],
  },
  glossary: [
    { id: 'ua6-ac', term: 'AC method', definition: 'For Ax² + Bx + C, find two numbers that add to B and multiply to AC, split the middle term, and group.' },
    { id: 'ua6-grouping', term: 'Grouping', definition: 'Arranging terms so that each group has the same bracket, which can then be extracted as a common factor.' },
    { id: 'ua6-substitution', term: 'Substitution', definition: 'Replacing a repeated expression, such as u = x², so that a familiar quadratic becomes visible.' },
  ],
  examples,
  activities: ['non-monic-lab', 'ac-relationship', 'ac-workspace', 'grouping-workspace', 'factor-tree', 'identity-classifier', 'hidden-quadratic', 'cubic-lab'],
  questions,
  pools: { guided: ids(guided), independent: ids(independent), conceptual: ids(conceptual), misconception: ids(misconception), extension: ids(extension), assessment: ids(assessment), reflection: ids(reflections) },
  sections: [
    section('l6-non-monic', 'A leading coefficient other than 1', [
      'This is core GCSE Higher Tier material. (px + q)(rx + s) expands to a quadratic with A = pr, B = ps + qr and C = qs.',
      'The monic habit of finding two numbers that add to B and multiply to C fails when A is not 1, because those numbers are not the constant terms on their own.',
    ], { activityId: 'non-monic-lab' }),
    section('l6-ac-reason', 'Where AC comes from', [
      'The middle contributions are ps and qr. They add to B. Their product is (ps)(qr) = (pr)(qs) = AC.',
      'That is why a pair adding to B and multiplying to AC is not a trick. It is the same pair of contributions written without the letters p, q, r and s.',
    ], { activityId: 'ac-relationship', maths: [{ latex: '(ps)(qr) = AC' }] }),
    section('l6-apply', 'Using the method', [
      'For 6x² + 11x + 3, AC = 18. The numbers 9 and 2 add to 11. Split the middle term as 9x + 2x, group as 3x(2x + 3) + 1(2x + 3), and extract the bracket.',
      'The result is (3x + 1)(2x + 3). Expansion is the check.',
    ], { activityId: 'ac-workspace', examples: [examples[0], examples[1]] }),
    section('l6-grouping', 'Grouping', [
      'a(x + 2) + b(x + 2) = (a + b)(x + 2). The bracket is the common factor.',
      'A negative sign in a group has to travel with the factor that is extracted. Another grouping is acceptable when it produces an equivalent complete factorisation.',
    ], { activityId: 'grouping-workspace' }),
    section('l6-first', 'Common factors first', [
      '3x² + 21x + 30 = 3(x² + 7x + 10) = 3(x + 5)(x + 2). The first equality is progress. It is not the end, because the quadratic still factorises.',
    ], { activityId: 'factor-tree', examples: [examples[2]] }),
    section('l6-identities', 'Special identities', [
      'a² − b² = (a − b)(a + b), a² + 2ab + b² = (a + b)² and a² − 2ab + b² = (a − b)² still apply when a and b are multiples of x.',
      '4x² − 49 = (2x − 7)(2x + 7). 9x² + 24x + 16 = (3x + 4)². 4x² − 36 needs the common factor before the difference of squares, or an equivalent complete form.',
    ], { activityId: 'identity-classifier', examples: [examples[3], examples[4]] }),
    section('l6-hidden', 'A quadratic hiding inside another power', [
      'x⁴ + 5x² + 4 uses only even powers. Let u = x². Then u² + 5u + 4 = (u + 1)(u + 4), so the original is (x² + 1)(x² + 4).',
      'Those factors have no real linear factors. The substitution has finished its work.',
    ], { activityId: 'hidden-quadratic', examples: [examples[6]] }),
    section('l6-repeated', 'How far the factorisation goes', [
      'x⁴ − 16 = (x² − 4)(x² + 4) = (x − 2)(x + 2)(x² + 4). Over the reals, x² + 4 stays as it is. Over the complex numbers it could be split again. This course asks for the real factorisation and labels anything beyond that as optional.',
    ], { examples: [examples[5]] }),
    section('l6-optional', 'Optional: a bounded cubic example', [
      'The factor theorem says that a polynomial which is zero at a number has a corresponding linear factor. For x³ − 1, the value at 1 is zero, so x − 1 is a factor.',
      'Sum and difference of cubes, and factorisation over the complex numbers, are not required to complete this lesson. The activity does not claim to factorise arbitrary cubics.',
    ], { activityId: 'cubic-lab', questionIds: ids(extension) }),
    section('l6-worked', 'Worked examples', ['Seven examples cover AC, a negative constant, a common factor, two identities, a quartic and a substitution.'], { examples }),
    section('l6-guided', 'Guided practice', ['Core questions. Name the structure before you calculate when an identity is visible.'], { questionIds: ids(guided) }),
    section('l6-independent', 'Independent practice', ['These are still GCSE Higher Tier structures, including one decision about where a real factorisation stops.'], { questionIds: ids(independent) }),
    section('l6-concepts', 'Conceptual questions', ['The reasons matter as much as the brackets.'], { questionIds: ids(conceptual) }),
    section('l6-misconceptions', 'Misconceptions', ['The usual slips are using C instead of AC, stopping too early, and substituting back into x instead of x².'], { questionIds: ids(misconception) }),
    section('l6-assessment', 'Lesson assessment', ['The assessment is core material, including the two quartic structures as recognition rather than as unrestricted polynomial factorisation.'], { questionIds: ids(assessment) }),
    section('l6-reflection', 'Reflection', ['Lesson 7 asks you to choose the method yourself. The explanations you write here are the preparation.'], { questionIds: ids(reflections) }),
  ],
})
