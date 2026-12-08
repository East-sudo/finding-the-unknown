import type { Question } from '../../types/question.ts'
import type { LessonSection, WorkedExample } from '../schema.ts'
import { assemble, choice, example, expression, hints, numeric, reflection } from './author.ts'

const courseId = 'understanding-algebra'

function expanded(id: string, from: string, to: string, why: string, followUp?: string): Question {
  return expression(id, `Expand ${from}.`, to, 'expanded', 'common-factors', `${to}\n${why}`, hints(
    'The factor outside the bracket has to meet every term inside it.',
    why,
    `Multiply each term of ${from} separately, and keep the sign of the second product.`,
    `The expanded polynomial is ${to}.`,
  ), followUp)
}

function factored(id: string, from: string, answer: string, why: string, followUp?: string): Question {
  return expression(id, `Factorise ${from} completely by extracting the highest common factor.`, from, 'common-factor', 'common-factors', `${answer}\n${why}`, hints(
    'Look for the largest number and the lowest power that divide every term.',
    why,
    `Divide each term of ${from} by the common factor. The quotients stay inside the bracket.`,
    `One complete form is ${answer}.`,
  ), followUp)
}

const examples: WorkedExample[] = [
  example('ua2-ex-1', 'A numerical common factor', 'Factorise 6x + 12.', [
    { text: '6 divides 6 and 12. Dividing each term by 6 leaves x and 2.', latex: '6x + 12 = 6(x + 2)' },
  ], 'Expansion checks the result: 6(x + 2) = 6x + 12.'),
  example('ua2-ex-2', 'A shared power of x', 'Factorise 8x² + 12x.', [
    { text: 'The coefficients have highest common factor 4, and the lower power of x is x¹.', latex: '8x^2 + 12x = 4x(2x + 3)' },
  ], 'The bracket 2x + 3 has no further common factor.'),
  example('ua2-ex-3', 'The lower power is the one that can be extracted', 'Factorise 12x³ + 18x².', [
    { text: '12 and 18 have highest common factor 6. The shared power is x², not x³.', latex: '12x^3 + 18x^2 = 6x^2(2x + 3)' },
  ], 'An x remains inside the bracket because the first term had one extra factor of x.'),
  example('ua2-ex-4', 'Two letters', 'Factorise 15a²b + 20ab².', [
    { text: 'The numerical factor is 5. The shared letters are one a and one b.', latex: '15a^2b + 20ab^2 = 5ab(3a + 4b)' },
  ], '3a and 4b share neither a number greater than 1 nor a letter.'),
  example('ua2-ex-5', 'A negative common factor', 'Factorise −6x − 12.', [
    { text: 'Both terms are negative, so −6 is a common factor.', latex: '-6x - 12 = -6(x + 2)' },
  ], 'The equivalent form 6(−x − 2) is also fully factorised. Both expand to the original expression.'),
]

const guided = [
  numeric('ua2-g1', 'Start with 4. Add 5, then multiply by 2. If the output is 18, what was the starting number?', '4', 'constraints', '4\nUndo multiplication first: 18 ÷ 2 = 9, then subtract 5.', hints('Undo the last operation first.', 'Division reverses multiplication.', '18 ÷ 2 = 9, and 9 − 5 returns the start.', 'The starting number is 4.')),
  choice('ua2-g2', 'Which statement describes 3x + 6?', ['It is an expression for a quantity.', 'It asserts that the quantity equals 21.', 'It asks for the value of x.'], 'a', 'strategy', '3x + 6 names a quantity. An equation would state that two quantities are equal.', hints('An expression names a quantity.', 'An equation contains an equality.', 'There is no equals sign in 3x + 6.', 'It is an expression, not an equation and not a request to solve.')),
  expanded('ua2-g3', '3(x + 4)', '3x+12', 'Three copies of x + 4 give 3x + 12.'),
  factored('ua2-g4', '6x + 12', '6(x + 2)', '6 is the highest common factor of 6 and 12.'),
  factored('ua2-g5', '8x^2 + 12x', '4x(2x + 3)', '4 is the highest common factor of 8 and 12, and x is the shared power.'),
  numeric('ua2-g6', 'A rectangle is made of three copies of a strip of length x + 4. When x = 5, what is the total area if the strip has width 1?', '27', 'area-perimeter', '27\nEach strip is 9, and three strips make 27. This is 3(5 + 4).', hints('Use the value of x inside the bracket first.', 'x + 4 = 9 when x = 5.', 'Three copies give 3 × 9.', 'The area is 27.')),
  choice('ua2-g7', 'Which factorisation of 6x + 12 has extracted the highest common numerical factor?', ['2(3x + 6)', '3(2x + 4)', '6(x + 2)'], 'c', 'common-factors', 'All three are equivalent. Only 6(x + 2) leaves a bracket with no common numerical factor.', hints('Equivalent does not mean fully factorised.', 'Check the terms inside each bracket.', '3x + 6 and 2x + 4 still share a factor.', '6(x + 2) is the complete extraction.')),
  factored('ua2-g8', '-6x - 12', '-6(x + 2)', 'Both terms share −6. Dividing by −6 leaves x + 2.'),
]

const independent = [
  expanded('ua2-i1', '5(2x - 3)', '10x-15', '5 times 2x is 10x, and 5 times −3 is −15.'),
  expanded('ua2-i2', '2x(x + 6)', '2x^2+12x', '2x times x is 2x², and 2x times 6 is 12x.'),
  expanded('ua2-i3', '-4(x - 2)', '-4x+8', 'A negative outside factor changes the sign of every term.'),
  factored('ua2-i4', '12x^3 + 18x^2', '6x^2(2x + 3)', 'The lower power is x² and the numerical factor is 6.'),
  factored('ua2-i5', '15a^2b + 20ab^2', '5ab(3a + 4b)', 'Take 5, one a and one b.'),
  factored('ua2-i6', '10x + 15', '5(2x + 3)', '5 divides 10 and 15.'),
  factored('ua2-i7', '9x + 6', '3(3x + 2)', '3 divides 9 and 6, and the bracket has no further common factor.'),
  numeric('ua2-i8', 'The terms x⁵ and x² share a power of x. What is the largest exponent that can be extracted?', '2', 'common-factors', '2\nThe lower exponent is the largest shared power.', hints('A shared power cannot exceed either exponent.', 'Compare 5 and 2.', 'The smaller exponent is 2.', 'The extractable exponent is 2.')),
  choice('ua2-i9', 'Why is division by zero left undefined?', ['Every number would have to be the quotient, so the operation does not choose one result.', 'Zero divided by zero is 1.', 'A negative number cannot be a divisor.'], 'a', 'constraints', 'Multiplying the supposed quotient by zero always gives zero, so it cannot recover a non-zero number. Zero divided by zero is also undefined.', hints('Look at the inverse of multiplication.', 'Multiplying by zero collapses every number to zero.', 'No single quotient is consistent.', 'The operation does not determine one result.')),
  expanded('ua2-i10', '7(x - 1)', '7x-7', '7 times x is 7x and 7 times −1 is −7.'),
  choice('ua2-i11', 'Which expression uses the whole bracket x + 2 as a common factor of a(x + 2) + b(x + 2)?', ['(a + b)(x + 2)', 'ab(x + 2)', 'a + b + x + 2'], 'a', 'identities', 'The bracket is the common factor. The other factor is a + b.', hints('The repeated bracket can be extracted just as a repeated number can.', 'Do not multiply a and b.', 'The pieces outside the common bracket are a and b.', '(a + b)(x + 2) is the factorisation.')),
  factored('ua2-i12', '14x + 21', '7(2x + 3)', '7 divides 14 and 21.'),
]

const conceptual = [
  choice('ua2-c1', 'Both 3 and −3 square to 9. What does that show?', ['Squaring is not uniquely reversible without more information.', 'Every operation has exactly one inverse.', 'A square root is always negative.'], 'a', 'square-root-bound', 'Two different inputs can give the same square, so the inverse is not unique.', hints('Compare the two inputs.', 'An inverse should recover the input you started with.', 'Here two inputs are possible.', 'The square does not determine a unique original number.')),
  choice('ua2-c2', 'Checking 3(x + 2) and 3x + 6 at x = 0, 1 and 2 shows that they agree there. What else is needed for a proof?', ['An expansion that works for every permitted x.', 'One more numerical value.', 'A graph with no scale.'], 'a', 'identities', 'Selected values can support an identity. Expansion shows it for every permitted x.', hints('A sample is not the whole domain.', 'Use the distributive law.', 'The argument must not depend on a chosen number.', 'Expand the bracket.')),
  choice('ua2-c3', 'What does the bracket in 3(x + 4) group?', ['The quantity x + 4, which is then multiplied by 3.', 'Only the 4.', 'An equation to be solved.'], 'a', 'common-factors', 'The bracket is the quantity being copied three times.', hints('A bracket groups an expression before the next operation.', 'The 3 multiplies the whole group.', 'Both x and 4 are inside that group.', 'It groups x + 4.')),
  choice('ua2-c4', '2(3x + 6) equals 6x + 12. How should it be described?', ['Equivalent, but not a complete common-factor extraction.', 'Not equal to 6x + 12.', 'The only possible factorisation.'], 'a', 'common-factors', 'Equality and completeness are different judgements.', hints('Expand 2(3x + 6).', 'The value matches.', 'The bracket still has a common factor.', 'It is equivalent and incomplete.')),
  choice('ua2-c5', 'Why is x², rather than x³, extracted from 12x³ + 18x²?', ['x² is the greatest power that divides both terms.', 'The first term should lose all of its factors of x.', 'Exponents are added when factorising.'], 'a', 'common-factors', 'A common factor has to be present in every term. The second term only has x².', hints('Check the second term.', 'You cannot extract a factor that is not there.', 'The lower exponent wins.', 'Extract x².')),
  choice('ua2-c6', 'How can a factorisation be checked?', ['Expand it and compare the result with the original expression.', 'Count the number of letters.', 'Replace the expression by an equation and solve.'], 'a', 'strategy', 'Expansion is the inverse writing of the same quantity.', hints('Factorising was a reversal.', 'Reversal is checked by going forwards again.', 'The expanded form should match the start.', 'Expand and compare.')),
  choice('ua2-c7', 'Factorising 6x + 12 does which of these?', ['Rewrites the expression; it does not find x.', 'Solves 6x + 12 = 0.', 'Shows that x must be 2.'], 'a', 'strategy', 'An expression has no truth value to solve until it is placed in an equation.', hints('There is no equals sign.', 'Factorising changes the form.', 'It does not assign a value to x.', 'It rewrites the expression.')),
  choice('ua2-c8', 'a(b + c) = ab + ac is a statement about which law?', ['The distributive law.', 'The commutative law of addition only.', 'Division by zero.'], 'a', 'identities', 'The factor a is distributed across the sum.', hints('One factor meets every term of a sum.', 'That is distribution.', 'Commutativity would only change order.', 'It is the distributive law.')),
]

const misconception = [
  choice('ua2-m1', 'A student expands 5(2x − 3) as 10x − 3. What is the mistake?', ['The 5 was not multiplied by the second term.', 'The 5 should have been added to 2x.', 'Like terms were combined too early.'], 'a', 'common-factors', 'Both terms inside the bracket are multiplied by 5, so the constant term is −15.', hints('Count the products.', 'There should be two of them.', 'The second product is 5 × −3.', 'The second term was not multiplied by 5.'), 'Expand 4(x − 5) and check that both terms change.'),
  choice('ua2-m2', 'A student leaves 8x² + 12x as 4(2x² + 3x). What remains unfinished?', ['The bracket still has a common factor of x.', 'The expression is not equal to the original.', 'The power of x should have increased.'], 'a', 'common-factors', '4(2x² + 3x) is equivalent, and x can still be extracted.', hints('Expand the proposed answer.', 'The value is right.', 'Look inside the bracket.', 'x is still common.'), 'Factorise 6x² + 9x and decide whether 3(2x² + 3x) is complete.'),
  choice('ua2-m3', 'A student writes 6x + 12 = 6x + 12 and calls it factorised. What is missing?', ['A product has not been written.', 'The arithmetic is wrong.', 'The letter should have been removed.'], 'a', 'common-factors', 'The expression is the same, but it is still a sum.', hints('Factorised form is a product.', 'Equivalence is not enough.', 'An outside factor is needed.', 'No product has been written.'), 'Rewrite 9x + 12 as a product.'),
  choice('ua2-m4', 'From 12x³ + 18x² a student extracts x³. Why is that impossible?', ['The second term does not contain three factors of x.', 'Powers are always taken from the first term.', '18 is not divisible by 12.'], 'a', 'common-factors', 'The common power is the lower one, x².', hints('A common factor must divide every term.', 'Inspect x².', 'x³ does not divide x².', 'The second term does not have x³.'), 'State the common power of 10x⁴ and 15x².'),
  choice('ua2-m5', 'A student treats 3x + 6 = 21 as the same task as factorising 3x + 6. What has been confused?', ['An equation has been confused with an expression.', 'The distributive law has been used twice.', 'The factor 3 is larger than 6.'], 'a', 'strategy', 'The equation asks for a value of x. Factorising only changes the form of the expression.', hints('Look for an equals sign.', 'Solving and rewriting are different requests.', '3x + 6 has no asserted value.', 'The equation and the expression are different objects.'), 'Say what question, if any, 4x + 8 asks.'),
  choice('ua2-m6', 'A student expands −4(x − 2) as −4x − 2. Which sign was missed?', ['The second term should become positive 8, because a negative times a negative is positive.', 'Both terms should stay unchanged.', 'The bracket should be deleted before multiplying.'], 'a', 'sign-deduction', '−4 times −2 is +8.', hints('Multiply −4 by each term.', 'The second term inside the bracket is −2.', 'Negative times negative is positive.', 'The constant term is +8.'), 'Expand −3(x − 5).'),
]

const extension = [
  factored('ua2-e1', '24x^2 + 36x', '12x(2x + 3)', '12 is the highest common factor of 24 and 36, and one x is shared.'),
  expression('ua2-e2', 'Enter an expression equivalent to a(x + 2) + b(x + 2). A factorised form is acceptable.', 'a(x+2)+b(x+2)', 'equivalent', 'identities', '(a + b)(x + 2)\nThe repeated bracket is the common factor.', hints('The same bracket appears twice.', 'Extract that bracket.', 'The other factor is a + b.', '(a + b)(x + 2) is equivalent.')),
  numeric('ua2-e3', 'What is the highest common factor of 36 and 48?', '12', 'divisibility', '12\n36 = 2²×3² and 48 = 2⁴×3, so the common part is 2²×3.', hints('List the common prime factors.', 'Both are divisible by 2 and by 3.', '2² × 3 = 12, and 24 does not divide 36.', 'The highest common factor is 12.')),
  factored('ua2-e4', '18a^2b - 12ab', '6ab(3a - 2)', 'The shared factor is 6ab. The second term supplies the minus sign inside the bracket.'),
]

const assessment = [
  expanded('ua2-a1', '3(x + 4)', '3x+12', 'Distribute 3 across both terms.'),
  factored('ua2-a2', '6x + 12', '6(x + 2)', 'Extract 6.'),
  factored('ua2-a3', '8x^2 + 12x', '4x(2x + 3)', 'Extract 4x.'),
  factored('ua2-a4', '12x^3 + 18x^2', '6x^2(2x + 3)', 'Extract 6x².'),
  factored('ua2-a5', '15a^2b + 20ab^2', '5ab(3a + 4b)', 'Extract 5ab.'),
  factored('ua2-a6', '-6x - 12', '-6(x + 2)', 'Extract −6.'),
  choice('ua2-a7', 'Which description of 2(3x + 6) is accurate?', ['It equals 6x + 12 and is incompletely factorised.', 'It does not equal 6x + 12.', 'It is fully factorised because a bracket has been used.'], 'a', 'common-factors', 'The equality holds and the factorisation is incomplete.', hints('Expand first.', 'Then inspect the bracket.', '3 and 6 still share 3.', 'It is equal and incomplete.')),
  numeric('ua2-a8', 'The output of “subtract 3, then multiply by 4” is 20. What was the input?', '8', 'constraints', '8\n20 ÷ 4 = 5, and 5 + 3 = 8.', hints('Reverse the last operation first.', 'Divide by 4.', 'Then add 3.', 'The input is 8.')),
  choice('ua2-a9', 'Samples of x where 4(x − 1) and 4x − 4 agree are best described as', ['evidence, until an expansion covers every permitted x', 'a completed proof by themselves', 'a solution of an equation'], 'a', 'identities', 'Matching samples do not replace a general expansion.', hints('A few numbers are not every number.', 'Expansion does not pick a sample.', 'The identity is general only after that argument.', 'The samples are evidence.')),
  expanded('ua2-a10', '-4(x - 2)', '-4x+8', 'Distribute −4 and watch the second sign.'),
]

const reflections = [
  reflection('ua2-r1', 'Explain why factorising reverses expansion.', ['Say what an expansion does to a bracket.', 'Say what dividing each term by the common factor recovers.', 'Use 6x + 12 as the example.'], ['Names expansion as distribution.', 'Names the reverse as division of each term.', 'Checks by expanding again.'], 'Expansion multiplies the outside factor by every term. Factorising divides each term by that factor and writes the product. For 6x + 12 the factor 6 returns 6(x + 2), and expanding brings back 6x + 12.', 'common-factors'),
  reflection('ua2-r2', 'Explain the difference between an equivalent factorisation and a complete one.', ['Give two equivalent forms of 6x + 12.', 'Say which bracket still has a common factor.', 'Say what “highest” adds to the request.'], ['States that the forms are equal.', 'Identifies a leftover common factor.', 'Names the highest common factor.'], '2(3x + 6) and 6(x + 2) are equal, but the first bracket is still divisible by 3. Completeness asks for the highest common factor.', 'common-factors'),
  reflection('ua2-r3', 'Why does a matching value of x not by itself prove an identity?', ['Say what a sample shows.', 'Say what it does not rule out.', 'Say what an expansion establishes.'], ['Limits the claim to the tested values.', 'Allows that another value could disagree.', 'Describes a general expansion.'], 'A sample shows agreement at that value only. Another value might disagree. Expansion uses the distributive law and therefore applies to every permitted value.', 'identities'),
]

const questions = [...guided, ...independent, ...conceptual, ...misconception, ...extension, ...assessment, ...reflections]

function ids(items: Question[]): string[] {
  return items.map((item) => item.id)
}

function section(id: string, title: string, paragraphs: string[], extra: Partial<LessonSection> = {}): LessonSection {
  return { id, title, paragraphs, ...extra }
}

export const thinkingBackwardsLesson = assemble({
  meta: {
    id: 'thinking-backwards',
    courseId,
    version: 1,
    sequence: 2,
    title: 'Thinking Backwards',
    subtitle: 'Factorisation as the reverse of expansion',
    description: 'Brackets group a quantity. Expansion and factorisation write that quantity in two directions.',
    estimatedMinutes: 40,
    available: true,
    objectives: [
      'Reverse a short chain of operations, and recognise when an inverse is not unique.',
      'Distinguish an expression from an equation.',
      'Expand a single bracket, including a negative factor.',
      'Extract the highest common numerical or algebraic factor and check by expanding.',
    ],
    prerequisites: ['hidden-structure'],
    competencies: ['mathematical-reversibility', 'distributive-law', 'algebraic-expansion', 'common-factor-extraction', 'complete-factorisation', 'algebraic-equivalence', 'algebraic-powers'],
  },
  glossary: [
    { id: 'ua2-expression', term: 'Expression', definition: 'A mathematical quantity written with numbers, letters and operations. It does not by itself claim that two quantities are equal.' },
    { id: 'ua2-equation', term: 'Equation', definition: 'A statement that two expressions are equal. Solving it asks for the values that make the statement true.' },
    { id: 'ua2-expand', term: 'Expand', definition: 'To multiply out brackets so that the expression is written as a sum of terms.' },
    { id: 'ua2-factorise', term: 'Factorise', definition: 'To write an expression as a product. For a common factor, each term is divided by the factor that was extracted.' },
  ],
  examples,
  activities: ['reverse-machine', 'expression-equivalence', 'distributive', 'expansion-workspace', 'reverse-puzzle', 'complete-factor-checker', 'power-comparison', 'symbolic-checker'],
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
    section('l2-objectives', 'Reversible operations', [
      'Addition is reversed by subtraction, and multiplication by a non-zero number is reversed by division. The last operation is the first one to undo.',
      'Squaring is different. Both 3 and −3 square to 9, so a square does not name a unique starting number.',
      'Division by zero is undefined. Multiplying any proposed quotient by zero gives zero, so a non-zero number cannot be recovered, and zero divided by zero does not select one quotient either.',
    ], { activityId: 'reverse-machine' }),
    section('l2-expressions', 'Expressions and equations', [
      '3x + 6 is an expression: it names a quantity. 3x + 6 = 21 is an equation: it asserts that the quantity equals 21.',
      'Factorising 3x + 6 rewrites it. It does not find x. Equivalent expressions have the same value for every permitted value of the letters.',
      'If 3(x + 2) and 3x + 6 agree at a few values of x, that is evidence. The proof is the expansion, which does not depend on the chosen value.',
    ], { activityId: 'expression-equivalence', maths: [{ latex: '3(x + 2) = 3x + 6', caption: 'The identity is the expansion, not a sample of x.' }] }),
    section('l2-brackets', 'Brackets as grouping', [
      '3(x + 4) means three copies of the quantity x + 4. The 3 multiplies both the x and the 4.',
      'The same idea is the distributive law: a(b + c) = ab + ac.',
    ], { activityId: 'distributive', maths: [{ latex: '3(x + 4) = 3x + 12' }] }),
    section('l2-expansion', 'Expansion', [
      '3(x + 4) = 3x + 12. 5(2x − 3) = 10x − 15. 2x(x + 6) = 2x² + 12x.',
      '−4(x − 2) = −4x + 8. The outside negative changes the sign of every term, and a negative times a negative is positive.',
      'Writing only the first product is an incomplete expansion, not a different identity.',
    ], { activityId: 'expansion-workspace' }),
    section('l2-reverse', 'Reversing an expansion', [
      '6x + 12 has 6 in both terms. Dividing each term by 6 gives x and 2, so 6x + 12 = 6(x + 2).',
      'The terms inside the bracket are the original terms divided by the extracted factor. Expanding is the check.',
    ], { activityId: 'reverse-puzzle', examples: [examples[0]] }),
    section('l2-complete', 'Complete and incomplete factorisation', [
      '2(3x + 6), 3(2x + 4) and 6(x + 2) all equal 6x + 12. The first two brackets still have a common numerical factor.',
      'Only 6(x + 2) has extracted the highest common numerical factor. Calling an incomplete form unequal would be a different, and incorrect, claim.',
    ], { activityId: 'complete-factor-checker' }),
    section('l2-powers', 'Algebraic common factors', [
      'In 8x² + 12x the numbers share 4 and the powers share x, so the factor is 4x.',
      'In 12x³ + 18x² the lower power is x². A higher power is not present in the second term, so it cannot be a common factor.',
      'In 15a²b + 20ab² the shared letters are a and b once each, together with the numerical factor 5.',
    ], { activityId: 'power-comparison', examples: [examples[1], examples[2], examples[3]] }),
    section('l2-check', 'Checking by expansion', [
      'A proposed factorisation can fail in three different ways: it may be unequal, it may be equal but incomplete, or it may be equal and complete for the common-factor request.',
      'Ask for the expansion when you want the forward writing of the product.',
    ], { activityId: 'symbolic-checker', examples: [examples[4]] }),
    section('l2-worked', 'Worked examples', [
      'Each example extracts the highest common factor and checks by expansion. The negative example has two acceptable complete forms.',
    ], { examples }),
    section('l2-guided', 'Guided practice', [
      'Use a hint when you need a direction. The worked solution stays hidden until you have submitted an attempt.',
    ], { questionIds: ids(guided) }),
    section('l2-independent', 'Independent practice', [
      'These questions use the same relationships with less scaffolding. Check a factorisation by expanding it yourself before you submit.',
    ], { questionIds: ids(independent) }),
    section('l2-misconceptions', 'Common misconceptions', [
      'The usual slips are distributing to only one term, leaving a common factor inside the bracket, treating a sum as already factorised, extracting a power that is not shared, confusing an expression with an equation, and losing a sign.',
    ], { questionIds: ids(misconception) }),
    section('l2-extension', 'A bracket can be a common factor', [
      'a(x + 2) + b(x + 2) repeats the whole quantity x + 2. That quantity can be extracted just as a number can, leaving (a + b)(x + 2).',
      'The next lesson looks at the same products geometrically, before quadratic factorisation is organised as a method.',
    ], { questionIds: ids(extension), maths: [{ latex: 'a(x + 2) + b(x + 2) = (a + b)(x + 2)' }] }),
    section('l2-assessment', 'Lesson assessment', [
      'The assessment asks you to expand, to factorise completely, and to distinguish equivalence from completeness. Hints are available and are recorded separately from an independent attempt.',
    ], { questionIds: ids(assessment) }),
    section('l2-reflection', 'Reflection', [
      'Write the explanation before you open the model. The comparison is yours to judge against the rubric.',
      'Lesson 3, Seeing Algebra, draws the products that this lesson has been reversing.',
    ], { questionIds: ids(reflections) }),
  ],
})
