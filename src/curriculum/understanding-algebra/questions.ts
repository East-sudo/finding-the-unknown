import type { ConceptId } from '../../types/course.ts'
import type { Competency, Question } from '../../types/question.ts'

function hints(a: string, b: string, c: string, d: string): Question['hints'] {
  return [a, b, c, d]
}

function numeric(
  id: string,
  prompt: string,
  exact: string,
  concept: ConceptId,
  competency: Competency,
  hint: Question['hints'],
  solution: string,
): Question {
  return {
    id,
    concept,
    difficulty: 'gcse',
    competency,
    format: 'numeric',
    prompt,
    marks: 1,
    numeric: { exact },
    hints: hint,
    solution,
  }
}

function choice(
  id: string,
  prompt: string,
  options: [string, string, string],
  correct: 'a' | 'b' | 'c',
  concept: ConceptId,
  hint: Question['hints'],
  solution: string,
): Question {
  return {
    id,
    concept,
    difficulty: 'gcse',
    competency: 'conceptual',
    format: 'choice',
    prompt,
    marks: 1,
    choices: [
      { id: 'a', text: options[0] },
      { id: 'b', text: options[1] },
      { id: 'c', text: options[2] },
    ],
    correctChoiceIds: [correct],
    hints: hint,
    solution,
  }
}

function expression(
  id: string,
  prompt: string,
  target: string,
  concept: ConceptId,
  hint: Question['hints'],
  solution: string,
): Question {
  return {
    id,
    concept,
    difficulty: 'gcse',
    competency: 'algebra',
    format: 'expression',
    prompt,
    marks: 2,
    expression: { target, mode: 'common-factor' },
    hints: hint,
    solution,
  }
}

function misconception(
  id: string,
  prompt: string,
  options: { id: string; text: string }[],
  correctIds: string[],
  hint: Question['hints'],
  solution: string,
): Question {
  return {
    id,
    concept: 'common-factors',
    difficulty: 'gcse',
    competency: 'reasoning',
    format: 'error',
    prompt,
    marks: 1,
    errorOptions: options,
    correctErrorIds: correctIds,
    hints: hint,
    solution,
  }
}

const factorHints = hints(
  'A factor of n divides n with no remainder.',
  'List the pairs in order, starting at 1, and stop after the square root.',
  'Reversed pairs such as 8 and 3 are the same unordered pair as 3 and 8.',
  'Count each unordered pair once, including a square pair only once.',
)

export const guidedQuestions: Question[] = [
  numeric('ua1-g1', 'How many unordered positive factor pairs does 24 have?', '4', 'factor-pairs', 'fluency', factorHints, 'The pairs are 1 and 24, 2 and 12, 3 and 8, 4 and 6. There are 4.'),
  numeric('ua1-g2', 'What is the largest integer that must be tested when listing positive factor pairs of 24? Use the floor of the square root.', '4', 'square-root-bound', 'fluency', hints('Assume the first factor is the smaller one.', 'Then a² ≤ 24.', 'The square root of 24 is between 4 and 5.', 'The greatest integer to test is 4. The pair 4 and 6 is the last new pair.'), '⌊√24⌋ = 4.'),
  choice('ua1-g3', 'Which statement correctly describes 8 in relation to 24?', ['8 is a factor of 24, because 24 = 3 × 8.', '8 is a multiple of 24.', '8 is a prime factor of 24.'], 'a', 'divisibility', hints('Check whether 24 divided by 8 is an integer.', 'A multiple of 24 is 24, 48, 72, and so on.', '8 = 2 × 4, so 8 is not prime.', '3 × 8 = 24, so 8 is a factor.'), '8 divides 24. It is a factor, and it is not prime.'),
  numeric('ua1-g4', 'What is the highest common factor of 12 and 18?', '6', 'common-factors', 'fluency', hints('List the positive factors of each number.', 'The factors of 12 include 1, 2, 3, 4, 6 and 12.', 'The factors of 18 include 1, 2, 3, 6, 9 and 18.', 'The greatest number in both lists is 6.'), 'The common factors are 1, 2, 3 and 6. The highest is 6.'),
  expression('ua1-g5', 'Factorise 6x + 12 completely.', '6x+12', 'common-factors', hints('Both terms are multiples of 6.', '6x = 6 × x and 12 = 6 × 2.', 'The bracket should be x + 2.', '2(3x + 6) still has a common factor inside the bracket.'), '6x + 12 = 6(x + 2).'),
  numeric('ua1-g6', 'Evaluate 3(4 + 5) by using the distributive law, as a single integer.', '27', 'identities', 'fluency', hints('The 3 multiplies both terms inside the bracket.', '3 × 4 = 12 and 3 × 5 = 15.', 'Add those products.', '12 + 15 = 27, which is also 3 × 9.'), '3(4 + 5) = 12 + 15 = 27.'),
  expression('ua1-g7', 'Factorise 8x² + 12x completely.', '8x^2+12x', 'common-factors', hints('Both terms contain x, and the coefficients have a common factor.', 'The highest common factor of 8 and 12 is 4.', 'Each term also contributes one factor of x.', '4x(2x + 3) multiplies back to 8x² + 12x. 2x(4x + 6) is incomplete.'), '8x² + 12x = 4x(2x + 3).'),
  numeric('ua1-g8', '12 + 18 = 6(2 + 3). What is the common factor that was extracted?', '6', 'common-factors', 'reasoning', hints('Compare 12 = 6 × 2 and 18 = 6 × 3.', 'The numbers inside the bracket, 2 and 3, share no further common factor greater than 1.', 'A smaller common factor such as 2 would leave 6 + 9, which can still be factored.', 'The highest common factor of 12 and 18 is the complete extraction.'), 'The extracted factor is 6.'),
]

export const independentQuestions: Question[] = [
  numeric('ua1-i1', 'How many unordered positive factor pairs does 36 have? Count the square pair once.', '5', 'factor-pairs', 'fluency', factorHints, 'The pairs are 1 and 36, 2 and 18, 3 and 12, 4 and 9, 6 and 6. There are 5.'),
  numeric('ua1-i2', 'What is the floor of the square root of 48, the point at which a positive factor search may stop?', '6', 'square-root-bound', 'fluency', hints('Find consecutive squares around 48.', '36 = 6² and 49 = 7².', '48 is between them, closer to 49, but the floor is the smaller integer.', 'The search stops at 6. The pair 6 and 8 is included.'), '⌊√48⌋ = 6.'),
  numeric('ua1-i3', 'What is the highest common factor of 24 and 36?', '12', 'common-factors', 'fluency', hints('Use prime factors or lists of divisors.', '24 = 2³ × 3 and 36 = 2² × 3².', 'Shared primes are kept at the lower power.', '2² × 3 = 12.'), 'The highest common factor is 12.'),
  numeric('ua1-i4', 'What is the highest common factor of 8 and 12?', '4', 'common-factors', 'fluency', hints('Factors of 8: 1, 2, 4, 8.', 'Factors of 12: 1, 2, 3, 4, 6, 12.', 'The common list is 1, 2 and 4.', 'The greatest of those is 4.'), 'The highest common factor is 4.'),
  expression('ua1-i5', 'Factorise 10x + 15 completely.', '10x+15', 'common-factors', hints('Look at the coefficients 10 and 15.', 'Their highest common factor is 5.', 'There is no shared power of x, because 15 has none.', '5(2x + 3) is complete. 5(2x + 3) should be preferred to an unextracted sum.'), '10x + 15 = 5(2x + 3).'),
  expression('ua1-i6', 'Factorise 12x² + 18x completely.', '12x^2+18x', 'common-factors', hints('Both terms have x.', 'The highest common factor of 12 and 18 is 6.', 'Take 6x outside.', '6x(2x + 3) expands to 12x² + 18x.'), '12x² + 18x = 6x(2x + 3).'),
  expression('ua1-i7', 'Factorise 9x + 12 completely.', '9x+12', 'common-factors', hints('The coefficients are 9 and 12.', 'Their highest common factor is 3.', 'The bracket is 3x + 4.', 'Check by expansion: 3 × 3x + 3 × 4.'), '9x + 12 = 3(3x + 4).'),
  numeric('ua1-i8', 'How many unordered positive factor pairs does 30 have?', '4', 'factor-pairs', 'fluency', factorHints, 'The pairs are 1 and 30, 2 and 15, 3 and 10, 5 and 6. There are 4.'),
  choice('ua1-i9', 'Is 5 a factor of 24?', ['No. 24 ÷ 5 is not an integer.', 'Yes, because 5 is smaller than 24.', 'Yes, because 5 is prime.'], 'a', 'divisibility', hints('A factor must divide exactly.', '24 = 4 × 6 and 24 = 3 × 8. Five does not appear.', '24 ÷ 5 = 4.8.', 'Being smaller, or being prime, is not enough.'), '5 does not divide 24, so it is not a factor.'),
  numeric('ua1-i10', 'What is the lowest common multiple of 8 and 12?', '24', 'divisibility', 'fluency', hints('Multiples of 8 include 8, 16, 24 and 32.', 'Multiples of 12 include 12, 24 and 36.', 'The common multiples include 24.', '24 is the smallest positive common multiple.'), 'The lowest common multiple is 24.'),
  numeric('ua1-i11', 'Expand 6(x + 4) and give the constant term.', '24', 'identities', 'fluency', hints('Distribute 6 across both terms.', '6 × x is the x term.', '6 × 4 is the constant term.', 'The constant term is 24.'), '6(x + 4) = 6x + 24, so the constant term is 24.'),
  numeric('ua1-i12', 'What is the highest common factor of 15 and 25?', '5', 'common-factors', 'fluency', hints('15 = 3 × 5 and 25 = 5 × 5.', 'The only shared prime is 5.', '3 is a factor of 15 only.', 'The highest common factor is 5.'), 'The highest common factor is 5.'),
]

export const conceptualQuestions: Question[] = [
  choice('ua1-c1', 'Why may a search for positive factor pairs of P stop at √P?', ['If 0 < a ≤ b and ab = P, then a² ≤ P, so a ≤ √P. Later factors repeat earlier pairs.', 'Because every integer greater than √P is prime.', 'Because √P is always an integer factor.'], 'a', 'square-root-bound', hints('Take the smaller factor first.', 'Multiply a ≤ b by a, which is positive.', 'That gives a² ≤ ab = P.', 'Every pair has therefore already appeared once the smaller factor passes √P.'), 'The inequality a² ≤ P is the reason for the stopping rule.'),
  choice('ua1-c2', 'What is the difference between a factor and a multiple?', ['A factor of n divides n. A multiple of n is n multiplied by an integer.', 'They are two names for the same idea.', 'A factor is always larger than the number.'], 'a', 'divisibility', hints('Start from 24 = 3 × 8.', '3 and 8 are factors of 24.', '24, 48 and 72 are multiples of 24.', 'The factor is what you multiply. The multiple is a result of multiplying.'), 'Factors divide the number. Multiples are the number scaled by an integer.'),
  choice('ua1-c3', 'Why do two valid prime factor trees for 24 end with the same primes?', ['Each composite split replaces a number by factors whose product is that number, so the multiset of prime leaves is fixed.', 'Because there is only one shape of tree.', 'Because 24 is even.'], 'a', 'divisibility', hints('24 = 4 × 6 and 24 = 3 × 8 are both true.', 'Continue until every leaf is prime.', '2 × 2 × 2 × 3 and 3 × 2 × 2 × 2 list the same primes.', 'Order can change. The primes, with repetition, cannot.'), 'The prime factorisation is unique apart from order.'),
  choice('ua1-c4', 'Why is 6, rather than 2, the preferred common factor of 12 and 18?', ['6 is the highest common factor. Extracting only 2 leaves a sum that still has a common factor.', '2 is not a common factor.', '6 is prime.'], 'a', 'common-factors', hints('2 does divide both 12 and 18.', '12 + 18 = 2(6 + 9), and 6 and 9 are both divisible by 3.', '3 also divides both original numbers.', 'The complete numerical extraction uses the highest common factor.'), '2 is a common factor, but it is not the highest, so the factorisation is incomplete.'),
  choice('ua1-c5', 'Why does 3(4 + 5) equal 3 × 4 + 3 × 5?', ['Multiplication repeats the bracket. Three copies of 4 + 5 are three copies of 4 and three copies of 5.', 'Because addition can be done in any order, with no reference to the 3.', 'Because 4 + 5 is prime.'], 'a', 'identities', hints('Think of 4 + 5 as one length, repeated 3 times.', 'The rectangle splits into a 3 by 4 part and a 3 by 5 part.', 'The areas add.', 'The 3 has to meet both parts of the sum.'), 'The distributive law is repeated addition of the whole bracket, split into its parts.'),
  choice('ua1-c6', 'In what sense does factorisation reverse expansion?', ['Expansion multiplies a factor across a sum. Factorisation recovers that shared factor from the expanded terms.', 'Factorisation always makes a number larger.', 'Expansion removes brackets, so the reverse must delete numbers.'], 'a', 'identities', hints('Start from 6(2 + 3) = 12 + 18.', 'The forward step distributes 6.', 'The reverse step asks what is shared by 12 and 18.', 'Recovering 6(2 + 3) undoes the distribution.'), 'The shared factor was distributed. Extracting it undoes that step.'),
  choice('ua1-c7', 'Which factorisation of 4x + 10 is complete?', ['2(2x + 5), because 2 and 5 share no common factor greater than 1.', '2(2x + 5) is incomplete, and 4x + 10 is already complete.', '4(x + 2.5), and decimals are required.'], 'a', 'common-factors', hints('The highest common factor of 4 and 10 is 2.', 'Inside 2x + 5, the coefficients 2 and 5 are coprime.', '4(x + 10/4) hides the integer structure.', 'Complete, here, means the integer content has been extracted and the bracket is primitive.'), '2(2x + 5) is the complete integer factorisation.'),
  choice('ua1-c8', 'What do prime factors provide that a single composite factor does not?', ['A complete list of the multiplicative building blocks, unique apart from order.', 'A shorter sum.', 'A way to avoid factors altogether.'], 'a', 'divisibility', hints('8 is a factor of 24, but 8 = 2 × 2 × 2.', 'Stopping at 8 leaves structure inside the factor.', 'Continuing to primes finishes the decomposition.', 'Any other tree reaches the same primes.'), 'Primes are the building blocks that do not factor further.'),
]

export const misconceptionQuestions: Question[] = [
  misconception('ua1-m1', 'A student lists the positive factor pairs of 24 as 1 and 24, 2 and 12, 3 and 8, 4 and 6, 6 and 4, 8 and 3. Which description of the error is right? Select every line that applies.', [
    { id: 'reversed', text: '6 and 4 repeats 4 and 6, and 8 and 3 repeats 3 and 8.' },
    { id: 'missing', text: 'The pair 2 and 12 is missing.' },
    { id: 'five', text: '5 and 24/5 should be included as an integer pair.' },
  ], ['reversed'], hints('Check the products first. Each listed pair does multiply to 24.', 'Unordered pairs do not change when the order is swapped.', 'The first four pairs are the complete set.', 'The last two lines are duplicates, not new factors.'), 'The list is complete and then written again in reverse. Those reverses are not new pairs.'),
  misconception('ua1-m2', 'Which claims about factors of 24 are wrong? Select every wrong claim.', [
    { id: 'five', text: '5 is a factor of 24 because it is less than 24.' },
    { id: 'eight', text: '8 is a factor of 24.' },
    { id: 'multiple', text: '48 is a factor of 24.' },
  ], ['five', 'multiple'], hints('Test each claim by division.', '24 ÷ 5 is not an integer.', '24 ÷ 8 = 3, so 8 is a factor.', '48 is a multiple of 24, not a factor.'), '5 does not divide 24. 48 is a multiple. 8 is a genuine factor, so that claim is not an error.'),
  misconception('ua1-m3', 'Someone says the highest common factor of 12 and 18 is 36. What is wrong with that?', [
    { id: 'lcm', text: '36 is a common multiple, not a common factor. It does not divide 12 or 18.' },
    { id: 'correct', text: 'Nothing is wrong. 36 is the highest common factor.' },
    { id: 'prime', text: '36 is prime, so it cannot be a factor.' },
  ], ['lcm'], hints('Does 36 divide 12?', 'A common factor has to be a factor of both numbers.', '36 is 12 × 3 and 18 × 2, so it is a multiple of each.', 'The highest common factor is 6.'), '36 is the lowest common multiple of 12 and 18, not their highest common factor.'),
  misconception('ua1-m4', 'A student writes 3(4 + 5) = 3 × 4 + 5. Which statements identify the mistake? Select every line that applies.', [
    { id: 'missed', text: 'The 3 was not multiplied by the 5.' },
    { id: 'value', text: 'The written right-hand side equals 17, while 3(4 + 5) equals 27.' },
    { id: 'order', text: 'The mistake is that 4 and 5 were added before multiplying, which the distributive law forbids.' },
  ], ['missed', 'value'], hints('Distribution sends the factor to every term.', '3 × 4 is present. 3 × 5 is not.', 'Adding first is allowed: 3 × 9 = 27. The error is not the order of the correct operations.', '3 × 4 + 5 = 17, which is a different number.'), 'The second term was not multiplied by 3. Adding inside the bracket first would have been valid.'),
  misconception('ua1-m5', 'Which factorisation of 6x + 12 is wrong?', [
    { id: 'bad', text: '6(x + 12)' },
    { id: 'good', text: '6(x + 2)' },
    { id: 'also', text: '2(3x + 6), as an equivalent but incomplete step' },
  ], ['bad'], hints('Expand each candidate.', '6(x + 12) = 6x + 72, not 6x + 12.', '6(x + 2) = 6x + 12.', '2(3x + 6) expands correctly but the bracket still has a common factor, so it is incomplete rather than a wrong expansion.'), '6(x + 12) does not expand to 6x + 12. The question asks for the wrong factorisation.'),
  misconception('ua1-m6', 'Why is 2(3x + 6) not a complete factorisation of 6x + 12?', [
    { id: 'inside', text: '3x and 6 still have a common factor of 3, so another extraction is possible.' },
    { id: 'expand', text: 'It does not expand to 6x + 12.' },
    { id: 'sign', text: 'The bracket should contain a difference, not a sum.' },
  ], ['inside'], hints('Expand 2(3x + 6). The product is 6x + 12, so the expression is equivalent.', 'Look inside the bracket.', '3x + 6 = 3(x + 2).', 'The complete form is 6(x + 2).'), 'The expression is equivalent, but the factorisation is not finished.'),
]

export const extensionQuestions: Question[] = [
  numeric('ua1-e1', 'What is the highest common factor of 12, 18 and 30?', '6', 'common-factors', 'reasoning', hints('A common factor of three numbers divides all three.', 'Find the highest common factor of 12 and 18 first.', 'That value is 6. Check whether 6 divides 30.', 'No larger candidate from the first pair divides the third number.'), '6 divides 12, 18 and 30, and no larger factor of 12 does so.'),
  numeric('ua1-e2', 'How many unordered positive factor pairs does 96 have?', '6', 'factor-pairs', 'fluency', hints('Test integers from 1 up to ⌊√96⌋.', '√96 is between 9 and 10, so test up to 9.', 'The successful smaller factors are 1, 2, 3, 4, 6 and 8.', 'Each gives one unordered pair. 96 is not a square, so there is no repeated square pair.'), 'The pairs are 1×96, 2×48, 3×32, 4×24, 6×16 and 8×12. There are 6.'),
  expression('ua1-e3', 'Factorise 24x² + 36x completely.', '24x^2+36x', 'common-factors', hints('Both terms contain x.', 'The highest common factor of 24 and 36 is 12.', 'The common factor is 12x.', '12x(2x + 3) should expand to the original expression.'), '24x² + 36x = 12x(2x + 3).'),
  {
    id: 'ua1-e4',
    concept: 'square-root-bound',
    difficulty: 'advanced',
    competency: 'reasoning',
    format: 'reasoning',
    prompt: 'Explain, for a general positive integer P, why every unordered positive factor pair is found by the time the smaller factor reaches √P. This explanation is not auto-marked.',
    marks: 0,
    reasoning: {
      prompts: ['Which factor do you call a?', 'Which inequality produces a² ≤ P?', 'What would go wrong if the search stopped earlier?'],
      rubric: ['Assumes 0 < a ≤ b and ab = P.', 'Derives a² ≤ P and a ≤ √P.', 'Explains that stopping earlier could omit a pair, and that continuing past √P only reverses pairs already found.'],
    },
    hints: hints('Name the smaller factor.', 'Use a ≤ b together with ab = P.', 'Square the smaller factor.', 'State both completeness and the reason reverses are not new pairs.'),
    solution: 'If 0 < a ≤ b and ab = P, then a² ≤ ab = P, so a ≤ √P. Every unordered pair has its smaller member at or below that bound.',
  },
]

export const assessmentQuestions: Question[] = [
  numeric('ua1-a1', 'How many unordered positive factor pairs does 24 have?', '4', 'factor-pairs', 'fluency', factorHints, 'There are 4 pairs: 1×24, 2×12, 3×8 and 4×6.'),
  choice('ua1-a2', 'A factor search for 24 stops after testing 4. Why is that valid?', ['Because if the smaller factor exceeded √24, it would no longer be the smaller factor.', 'Because 5, 6, 7 and 8 are prime.', 'Because 24 has no factors greater than 4.'], 'a', 'square-root-bound', hints('6 is a factor of 24, so factors greater than 4 do exist.', 'They appear as the larger member of a pair whose smaller member is at most 4.', 'The bound is about the smaller factor.', 'It comes from a² ≤ 24.'), 'The bound limits the smaller factor. Larger factors are the partners already found.'),
  numeric('ua1-a3', 'What is the highest common factor of 12 and 18?', '6', 'common-factors', 'fluency', hints('List both factor sets.', 'Circle the shared values.', 'They are 1, 2, 3 and 6.', 'Choose the greatest.'), 'The highest common factor is 6.'),
  expression('ua1-a4', 'Factorise 6x + 12 completely.', '6x+12', 'common-factors', hints('Find the highest common factor of 6 and 12.', 'It is 6.', 'Divide each term by 6.', 'The bracket is x + 2.'), '6x + 12 = 6(x + 2).'),
  expression('ua1-a5', 'Factorise 8x² + 12x completely.', '8x^2+12x', 'common-factors', hints('There is a numerical common factor and a factor of x.', '4 is the highest common factor of 8 and 12.', 'One x is shared.', '4x(2x + 3) is complete.'), '8x² + 12x = 4x(2x + 3).'),
  numeric('ua1-a6', 'What is the value of 3(4 + 5)?', '27', 'identities', 'fluency', hints('Either add inside the bracket first, or distribute.', '4 + 5 = 9.', '3 × 9 = 27.', 'Distribution gives 12 + 15, the same value.'), 'The value is 27.'),
  misconception('ua1-a7', 'Which lines in this factor list for 18 are errors? Select every error.', [
    { id: 'reverse', text: 'Listing both 2 and 9, and 9 and 2, as different pairs.' },
    { id: 'pair', text: 'Including 2 and 9 at all.' },
    { id: 'four', text: 'Including 4 and 18/4 as an integer pair.' },
  ], ['reverse', 'four'], hints('2 × 9 = 18, so that pair is genuine.', 'Order does not create a second unordered pair.', '4 does not divide 18.', 'The integer pairs are 1×18, 2×9 and 3×6.'), 'The reverse is a duplicate, and 4 is not an integer factor. The pair 2 and 9 belongs in the list.'),
  choice('ua1-a8', 'Two prime trees for 24, one starting at 4 × 6 and one at 3 × 8, are both finished. What must be true?', ['They contain the same prime leaves, possibly in a different order.', 'They must contain different primes, because the first splits differed.', 'One of them must be wrong.'], 'a', 'divisibility', hints('Finish both trees.', '4 × 6 leads to 2, 2, 2 and 3.', '3 × 8 leads to 3, 2, 2 and 2.', 'The products of the leaves are both 24, and the leaves match.'), 'The finished trees agree apart from order.'),
  expression('ua1-a9', 'Factorise 4x + 10 completely.', '4x+10', 'common-factors', hints('The highest common factor of 4 and 10 is 2.', '2(2x + 5) expands correctly.', 'The coefficients 2 and 5 inside the bracket are coprime.', 'Leaving the expression expanded does not meet a request for factorisation.'), '4x + 10 = 2(2x + 5).'),
  choice('ua1-a10', 'Why can a common factor be taken outside a bracket?', ['Because it was multiplied by every term, so those terms share it as structure, not as a coincidence of digits.', 'Because brackets make expressions shorter, whether or not the factor is shared.', 'Because the highest common factor is always 1.'], 'a', 'common-factors', hints('Look at 6x + 12 = 6 × x + 6 × 2.', 'The same 6 is a multiplier of each term.', 'The distributive law read backwards collects that multiplier.', 'If a number does not divide every term, it is not a common factor.'), 'The factor is common because each term was produced by multiplying by it.'),
]

export const reflectionQuestions: Question[] = [
  {
    id: 'ua1-r1',
    concept: 'divisibility',
    difficulty: 'gcse',
    competency: 'reasoning',
    format: 'reasoning',
    prompt: 'Explain what a factor represents, and why writing a multiplication reveals structure that the single number 24 does not show on its own.',
    marks: 0,
    reasoning: {
      prompts: ['What must be true if d is a factor of 24?', 'What extra information does 3 × 8 give that the numeral 24 does not?', 'How is a multiple different?'],
      rubric: ['Says a factor divides the number exactly.', 'Explains that a product names the parts whose product is 24.', 'Distinguishes a multiple as a result of scaling 24, not a divisor of 24.'],
    },
    hints: hints('Use 24 = 3 × 8 as the example.', 'Say what “divides exactly” means.', 'Contrast 8 with 48.', 'Keep the explanation about structure, not about a memorised list.'),
    solution: 'A factor of 24 is an integer d for which 24/d is an integer. A product such as 3 × 8 names two such factors. A multiple of 24, such as 48, is 24 scaled by an integer.',
  },
  {
    id: 'ua1-r2',
    concept: 'square-root-bound',
    difficulty: 'higher',
    competency: 'reasoning',
    format: 'reasoning',
    prompt: 'Explain why a complete search for unordered positive factor pairs can stop at the square root.',
    marks: 0,
    reasoning: {
      prompts: ['Which member of the pair is assumed smaller?', 'How does a² ≤ P arise?', 'Why is a pair found again after the square root not a new pair?'],
      rubric: ['States 0 < a ≤ b and ab = P.', 'Derives a ≤ √P.', 'Explains that the later partner is the reverse of a pair already listed.'],
    },
    hints: hints('Do not treat the bound as a convention.', 'Start from a ≤ b.', 'Multiply by the positive number a.', 'Mention reverses explicitly.'),
    solution: 'From 0 < a ≤ b and ab = P, a² ≤ P, so a ≤ √P. Beyond that point the search only swaps pairs that have been found.',
  },
  {
    id: 'ua1-r3',
    concept: 'identities',
    difficulty: 'gcse',
    competency: 'reasoning',
    format: 'reasoning',
    prompt: 'Explain why a common factor can be extracted, and why that extraction reverses an expansion. Use 12 + 18 or 6x + 12 as the example.',
    marks: 0,
    reasoning: {
      prompts: ['What was multiplied by every term?', 'What does the distributive law say in the forward direction?', 'What remains incomplete if a smaller common factor is chosen?'],
      rubric: ['Identifies the shared multiplier.', 'Connects extraction with the reverse of distribution.', 'Notes that a proper factor of the highest common factor leaves a further common factor inside.'],
    },
    hints: hints('Write each term as the common factor times something.', 'Quote a(b + c) = ab + ac in this example.', 'Expand the extracted form to check.', 'Compare 6(2 + 3) with 2(6 + 9).'),
    solution: '12 + 18 = 6 × 2 + 6 × 3 = 6(2 + 3). Extracting 6 undoes the distribution. Extracting only 2 leaves 6 + 9, which still shares 3.',
  },
]

export const bivariateFactorQuestion = expression(
  'ua1-bivariate',
  'Factorise 15ab + 10a completely.',
  '15ab+10a',
  'common-factors',
  hints('Both terms share 5 and a factor of a.', 'The second term has no b, so b stays inside the bracket.', '5a(3b + 2) expands to the original sum.', 'a(15b + 10) is equivalent, but 15 and 10 still share 5.'),
  '15ab + 10a = 5a(3b + 2).',
)

export const lessonQuestions: Question[] = [
  ...guidedQuestions,
  ...independentQuestions,
  ...conceptualQuestions,
  ...misconceptionQuestions,
  ...extensionQuestions,
  ...assessmentQuestions,
  ...reflectionQuestions,
]

export const questionById = new Map([...lessonQuestions, bivariateFactorQuestion].map((question) => [question.id, question]))

export function lessonQuestion(id: string): Question {
  const question = questionById.get(id)
  if (!question) throw new Error(`Unknown Understanding Algebra question ${id}`)
  return question
}
