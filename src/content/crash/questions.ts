import type { ConceptId } from '../../types/course.ts'
import type { Competency, Question } from '../../types/question.ts'

type Hints = [string, string, string, string]

const pairHints: Hints = [
  'Use the sign of the product first. A positive product means the numbers share a sign. A negative product means the signs differ.',
  'List the positive factor pairs of the absolute value of the product. Stop when the smaller factor reaches the square root.',
  'Put the signs on those pairs and keep the pair whose sum is the required sum.',
  'Check by adding the two numbers and multiplying them. Either order is accepted.',
]

const countHints: Hints = [
  'Start at 1 and test each whole number up to the square root.',
  'Record a pair only when the division is exact.',
  'Count a square pair once. Do not count a reversed pair as a new pair.',
  'Enter how many unordered positive pairs you found.',
]

const boundHints: Hints = [
  'Every positive pair has a factor at or below the square root. That is where the search stops.',
  'Find the greatest whole number that is not above the square root.',
  'Include that whole number in the search when it divides the integer exactly.',
  'Enter that whole number, not the larger partner.',
]

const expandHints: Hints = [
  'Multiply each term in the first bracket by each term in the second bracket.',
  'Write the four products, including the signs.',
  'Collect the like terms in x.',
  'Enter one expanded polynomial. A pair of brackets is not yet expanded.',
]

const factorHints: Hints = [
  'For $x^2 + Sx + P$, the bracket constants add to $S$ and multiply to $P$. Take out a common factor first when the terms share one.',
  'Decide the signs from $P$ and then from $S$ before you search.',
  'List factor pairs of the absolute value of the constant term and stop at its square root.',
  'Write the brackets. Either order is accepted. Expand them to check, and do not leave a common factor inside a bracket.',
]

function pairQuestion(id: string, prompt: string, sum: string, product: string, concept: ConceptId, solution: string, competency: Competency = 'fluency'): Question {
  return {
    id,
    concept,
    difficulty: 'gcse',
    competency,
    format: 'pair',
    prompt,
    marks: 1,
    pair: { sum, product },
    hints: pairHints,
    solution,
  }
}

function numericQuestion(id: string, prompt: string, exact: string, concept: ConceptId, solution: string, hints: Hints = countHints): Question {
  return {
    id,
    concept,
    difficulty: 'gcse',
    competency: 'fluency',
    format: 'numeric',
    prompt,
    marks: 1,
    numeric: { exact },
    hints,
    solution,
  }
}

function expandQuestion(id: string, prompt: string, target: string, solution: string): Question {
  return {
    id,
    concept: 'bracket-roots',
    difficulty: 'gcse',
    competency: 'algebra',
    format: 'expression',
    prompt,
    marks: 1,
    expression: { target, mode: 'expanded' },
    hints: expandHints,
    solution,
  }
}

function factorQuestion(id: string, prompt: string, target: string, concept: ConceptId, solution: string): Question {
  return {
    id,
    concept,
    difficulty: 'gcse',
    competency: 'algebra',
    format: 'expression',
    prompt,
    marks: 1,
    expression: { target, mode: 'factorised-integer' },
    hints: factorHints,
    solution,
  }
}

function choiceQuestion(
  id: string,
  prompt: string,
  concept: ConceptId,
  choices: { id: string; text: string }[],
  correct: string,
  hints: Hints,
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
    choices,
    correctChoiceIds: [correct],
    hints,
    solution,
  }
}

function errorQuestion(
  id: string,
  prompt: string,
  options: { id: string; text: string }[],
  correct: string[],
  hints: Hints,
  solution: string,
): Question {
  return {
    id,
    concept: 'strategy',
    difficulty: 'gcse',
    competency: 'reasoning',
    format: 'error',
    prompt,
    marks: 1,
    errorOptions: options,
    correctErrorIds: correct,
    hints,
    solution,
  }
}

const diagnostic: Question[] = [
  numericQuestion('ct-d1', 'How many unordered positive factor pairs does 36 have? Count a square pair once.', '5', 'factor-pairs', 'The pairs are 1 and 36, 2 and 18, 3 and 12, 4 and 9, and 6 and 6. There are 5.'),
  pairQuestion('ct-d2', 'Find two numbers that add to 11 and multiply to 24.', '11', '24', 'constraints', 'The numbers are 8 and 3. Their sum is 11 and their product is 24.'),
  pairQuestion('ct-d3', 'Find two numbers that add to −7 and multiply to 12.', '-7', '12', 'sign-deduction', 'The numbers are −3 and −4. The positive product forces the same sign, and the negative sum forces both to be negative.'),
  expandQuestion('ct-d4', 'Expand $(x + 3)(x + 5)$. Enter the expanded polynomial.', 'x^2+8x+15', '$(x + 3)(x + 5) = x^2 + 5x + 3x + 15 = x^2 + 8x + 15$.'),
  factorQuestion('ct-d5', 'Factorise $x^2 + 7x + 12$ completely.', 'x^2+7x+12', 'monic-factorisation', '3 and 4 add to 7 and multiply to 12, so $x^2 + 7x + 12 = (x + 3)(x + 4)$.'),
  {
    id: 'ct-d6',
    concept: 'sign-deduction',
    difficulty: 'gcse',
    competency: 'reasoning',
    format: 'reasoning',
    prompt: 'Explain why a positive product and a negative sum force both unknown numbers to be negative.',
    marks: 1,
    reasoning: {
      prompts: ['What does a positive product say about the two signs?', 'Why can two positive numbers not give a negative sum?'],
      rubric: [
        'A positive product means the two numbers have the same sign.',
        'Two positive numbers have a positive sum.',
        'The shared sign is therefore negative.',
      ],
    },
    hints: [
      'Start from the product, not from a guessed pair.',
      'Same sign means both positive or both negative.',
      'Look at the sign of the sum to choose between those two cases.',
      'Compare your explanation with the three rubric lines. This item is not auto-marked.',
    ],
    solution: 'A positive product means the signs agree. Two positive numbers would add to a positive number, so both numbers are negative.',
  },
]

const factorPairPractice: Question[] = [
  numericQuestion('ct-f1', 'When you list the positive factor pairs of 48, what is the largest whole number you need to test as the smaller factor?', '6', 'square-root-bound', 'The square root of 48 is between 6 and 7, so the search stops at 6.', boundHints),
  numericQuestion('ct-f2', 'How many unordered positive factor pairs does 48 have?', '5', 'factor-pairs', 'The pairs are 1 and 48, 2 and 24, 3 and 16, 4 and 12, and 6 and 8. There are 5.'),
  pairQuestion('ct-f3', 'Find two positive numbers that multiply to 36 and add to 13.', '13', '36', 'factor-pairs', 'The numbers are 9 and 4.'),
  pairQuestion('ct-f4', 'Find two positive numbers that multiply to 48 and add to 16.', '16', '48', 'factor-pairs', 'The numbers are 6 and 8. The search reaches 6, and 48 ÷ 6 = 8.'),
]

const unknownPractice: Question[] = [
  pairQuestion('ct-u1', 'Find two numbers with sum 10 and product 21.', '10', '21', 'constraints', 'The numbers are 7 and 3.'),
  pairQuestion('ct-u2', 'Find two numbers with sum 13 and product 36.', '13', '36', 'constraints', 'The numbers are 9 and 4.'),
  pairQuestion('ct-u3', 'Find two numbers with sum 12 and product 32.', '12', '32', 'constraints', 'The numbers are 8 and 4.'),
  pairQuestion('ct-u4', 'Find two numbers with sum 9 and product 18.', '9', '18', 'constraints', 'The numbers are 6 and 3.'),
]

const signPractice: Question[] = [
  choiceQuestion(
    'ct-s1',
    'The product of two numbers is positive and their sum is negative. What must be true?',
    'sign-deduction',
    [
      { id: 'both-negative', text: 'Both numbers are negative.' },
      { id: 'both-positive', text: 'Both numbers are positive.' },
      { id: 'opposite', text: 'The numbers have opposite signs.' },
      { id: 'zero', text: 'At least one number is zero.' },
    ],
    'both-negative',
    ['A positive product means the signs agree.', 'A negative sum rules out two positive numbers.', 'Zero would make the product zero.', 'The shared sign is the sign of the sum.'],
    'Both numbers are negative. The product keeps the signs the same, and the sum chooses the negative sign.',
  ),
  choiceQuestion(
    'ct-s2',
    'The product of two numbers is negative and their sum is positive. What must be true?',
    'sign-deduction',
    [
      { id: 'both-positive', text: 'Both numbers are positive.' },
      { id: 'both-negative', text: 'Both numbers are negative.' },
      { id: 'positive-larger', text: 'The signs are opposite, and the positive number has the greater magnitude.' },
      { id: 'negative-larger', text: 'The signs are opposite, and the negative number has the greater magnitude.' },
    ],
    'positive-larger',
    ['A negative product means opposite signs.', 'The sum has the sign of the number with the greater magnitude.', 'A positive sum means the positive number wins that comparison.', 'Equal magnitudes would give a sum of zero.'],
    'The signs are opposite, and the positive number has the greater magnitude.',
  ),
  pairQuestion('ct-s3', 'Find two numbers with sum −8 and product 15.', '-8', '15', 'sign-deduction', 'The numbers are −3 and −5.'),
  pairQuestion('ct-s4', 'Find two numbers with sum 2 and product −15.', '2', '-15', 'sign-deduction', 'The numbers are 5 and −3.'),
  pairQuestion('ct-s5', 'Find two numbers with sum 0 and product −16.', '0', '-16', 'sign-deduction', 'The numbers are 4 and −4.'),
  choiceQuestion(
    'ct-s6',
    'The product of two numbers is 0 and their sum is 5. Which statement is correct?',
    'sign-deduction',
    [
      { id: 'both-zero', text: 'Both numbers are 0.' },
      { id: 'one-zero', text: 'One number is 0 and the other is 5.' },
      { id: 'one-four', text: 'The only possible pair is 1 and 4.' },
      { id: 'sum-zero', text: 'The sum must be 0 as well.' },
    ],
    'one-zero',
    ['A zero product means at least one factor is zero.', 'If both were zero, the sum would be zero.', 'The number that is not zero must account for the whole sum.', '1 and 4 multiply to 4, not to 0.'],
    'One number is 0 and the other is 5, because the product is zero and the sum is 5.',
  ),
]

const algebraPractice: Question[] = [
  factorQuestion('ct-a1', 'Factorise $x^2 + 8x + 15$.', 'x^2+8x+15', 'monic-factorisation', '3 and 5 add to 8 and multiply to 15, so the factorisation is $(x + 3)(x + 5)$.'),
  factorQuestion('ct-a2', 'Factorise $x^2 + 6x + 8$.', 'x^2+6x+8', 'monic-factorisation', '2 and 4 add to 6 and multiply to 8, so the factorisation is $(x + 2)(x + 4)$.'),
  factorQuestion('ct-a3', 'Factorise $x^2 - 8x + 12$.', 'x^2-8x+12', 'monic-factorisation', 'Both constants are negative. −2 and −6 add to −8 and multiply to 12, so the factorisation is $(x - 2)(x - 6)$.'),
  expandQuestion('ct-a4', 'Expand $(x - 3)(x + 4)$ to check the brackets.', 'x^2+x-12', '$(x - 3)(x + 4) = x^2 + 4x - 3x - 12 = x^2 + x - 12$.'),
  factorQuestion('ct-a5', 'Factorise $x^2 - 2x - 15$.', 'x^2-2x-15', 'monic-factorisation', 'The constants are −5 and 3. They add to −2 and multiply to −15, so the factorisation is $(x - 5)(x + 3)$.'),
]

const comprehension: Question[] = [
  numericQuestion('ct-c1', 'How many unordered positive factor pairs does 20 have?', '3', 'factor-pairs', 'The pairs are 1 and 20, 2 and 10, and 4 and 5. There are 3.'),
  pairQuestion('ct-c2', 'Find two numbers with sum 14 and product 48.', '14', '48', 'constraints', 'The numbers are 6 and 8.'),
  pairQuestion('ct-c3', 'Find two numbers with sum −6 and product 8.', '-6', '8', 'sign-deduction', 'The numbers are −2 and −4.'),
  expandQuestion('ct-c4', 'Expand $(x + 6)(x - 2)$.', 'x^2+4x-12', '$(x + 6)(x - 2) = x^2 - 2x + 6x - 12 = x^2 + 4x - 12$.'),
  factorQuestion('ct-c5', 'Factorise $x^2 + 9x + 20$.', 'x^2+9x+20', 'monic-factorisation', '4 and 5 add to 9 and multiply to 20, so the factorisation is $(x + 4)(x + 5)$.'),
  factorQuestion('ct-c6', 'Factorise $x^2 - 4x - 21$.', 'x^2-4x-21', 'monic-factorisation', '−7 and 3 add to −4 and multiply to −21, so the factorisation is $(x - 7)(x + 3)$.'),
  choiceQuestion(
    'ct-c7',
    'Which statement about $x^2 + 5x + 6$ is correct?',
    'monic-factorisation',
    [
      { id: 'wrong-pair', text: 'It factorises as $(x + 5)(x + 6)$.' },
      { id: 'sum-product', text: 'Its bracket constants add to 5 and multiply to 6.' },
      { id: 'roots', text: 'The numbers inside the brackets are the roots 5 and 6.' },
      { id: 'impossible', text: 'It cannot be factorised, because 5 is odd.' },
    ],
    'sum-product',
    ['Expand $(x + 5)(x + 6)$ before accepting it.', 'Compare the middle coefficient with a sum, and the constant term with a product.', 'The roots of $(x + a)(x + b) = 0$ are $-a$ and $-b$, not $a$ and $b$.', 'An odd middle coefficient does not stop an integer factorisation.'],
    'The bracket constants add to 5 and multiply to 6. They are 2 and 3, not 5 and 6.',
  ),
  errorQuestion(
    'ct-c8',
    'A student writes $x^2 + 7x + 10 = (x + 2)(x + 6)$. Which statements identify a fault? Select every fault.',
    [
      { id: 'pair', text: '2 and 6 multiply to 12 and add to 8, so they do not match 10 and 7.' },
      { id: 'signs', text: 'Both brackets should contain a subtraction.' },
      { id: 'order', text: 'Swapping the two brackets would repair the working.' },
    ],
    ['pair'],
    ['Expand $(x + 2)(x + 6)$.', 'The product of the constants is 12, not 10.', 'Both constants are positive, which matches the signs in the quadratic.', 'Order does not change an expansion.'],
    'The fault is the factor pair. $(x + 2)(x + 6) = x^2 + 8x + 12$. The constants in a correct factorisation are 2 and 5.',
  ),
]

const retrieval: Question[] = [
  numericQuestion('ct-r1', 'How many unordered positive factor pairs does 18 have?', '3', 'factor-pairs', 'The pairs are 1 and 18, 2 and 9, and 3 and 6. There are 3.'),
  pairQuestion('ct-r2', 'Find two numbers with sum 15 and product 54.', '15', '54', 'constraints', 'The numbers are 6 and 9.'),
  pairQuestion('ct-r3', 'Find two numbers with sum −9 and product 20.', '-9', '20', 'sign-deduction', 'The numbers are −4 and −5.'),
  choiceQuestion(
    'ct-r4',
    'Two numbers have a positive product and a positive sum. Which sign pattern fits?',
    'sign-deduction',
    [
      { id: 'both-positive', text: 'Both numbers are positive.' },
      { id: 'both-negative', text: 'Both numbers are negative.' },
      { id: 'opposite', text: 'The numbers have opposite signs.' },
      { id: 'zero', text: 'One number must be zero.' },
    ],
    'both-positive',
    ['The product decides whether the signs agree.', 'The sum decides which sign is shared.', 'Opposite signs would make the product negative.', 'A zero factor would make the product zero.'],
    'Both numbers are positive.',
  ),
  expandQuestion('ct-r5', 'Expand $(x - 4)(x - 3)$.', 'x^2-7x+12', '$(x - 4)(x - 3) = x^2 - 3x - 4x + 12 = x^2 - 7x + 12$.'),
  factorQuestion('ct-r6', 'Factorise $x^2 + 10x + 21$.', 'x^2+10x+21', 'monic-factorisation', '3 and 7 add to 10 and multiply to 21, so the factorisation is $(x + 3)(x + 7)$.'),
]

const targeted = {
  arithmetic: [
    expandQuestion('ct-t-ar1', 'Expand $(x + 5)(x + 1)$ term by term.', 'x^2+6x+5', '$(x + 5)(x + 1) = x^2 + x + 5x + 5 = x^2 + 6x + 5$.'),
    expandQuestion('ct-t-ar2', 'Expand $(x + 4)(x + 2)$ term by term.', 'x^2+6x+8', '$(x + 4)(x + 2) = x^2 + 2x + 4x + 8 = x^2 + 6x + 8$.'),
  ],
  signs: [
    pairQuestion('ct-t-sg1', 'Find two numbers with sum −5 and product −14.', '-5', '-14', 'sign-deduction', 'The numbers are 2 and −7.'),
    pairQuestion('ct-t-sg2', 'Find two numbers with sum −11 and product 24.', '-11', '24', 'sign-deduction', 'The numbers are −3 and −8.'),
  ],
  'factor-pairs': [
    pairQuestion('ct-t-fp1', 'Find two numbers with sum 15 and product 36.', '15', '36', 'factor-pairs', 'The numbers are 12 and 3.'),
    pairQuestion('ct-t-fp2', 'Find two numbers with sum 17 and product 60.', '17', '60', 'factor-pairs', 'The numbers are 12 and 5.'),
  ],
  structure: [
    factorQuestion('ct-t-st1', 'Factorise $x^2 + 4x - 12$.', 'x^2+4x-12', 'monic-factorisation', '6 and −2 add to 4 and multiply to −12, so the factorisation is $(x + 6)(x - 2)$.'),
    factorQuestion('ct-t-st2', 'Factorise $2x^2 + 8x + 6$ completely, including any common factor.', '2x^2+8x+6', 'common-factors', 'The common factor is 2. Then 1 and 3 add to 4 and multiply to 3, so the factorisation is $2(x + 1)(x + 3)$.'),
  ],
} as const

const mixed: Question[] = [
  factorQuestion('ct-m1', 'Factorise $x^2 + 6x + 5$.', 'x^2+6x+5', 'monic-factorisation', '1 and 5 add to 6 and multiply to 5, so the factorisation is $(x + 1)(x + 5)$.'),
  factorQuestion('ct-m2', 'Factorise $x^2 - 9x + 20$.', 'x^2-9x+20', 'monic-factorisation', '−4 and −5 add to −9 and multiply to 20, so the factorisation is $(x - 4)(x - 5)$.'),
  factorQuestion('ct-m3', 'Factorise $x^2 + 3x - 10$.', 'x^2+3x-10', 'monic-factorisation', '5 and −2 add to 3 and multiply to −10, so the factorisation is $(x + 5)(x - 2)$.'),
  factorQuestion('ct-m4', 'Factorise $x^2 - 3x - 18$.', 'x^2-3x-18', 'monic-factorisation', '−6 and 3 add to −3 and multiply to −18, so the factorisation is $(x - 6)(x + 3)$.'),
  factorQuestion('ct-m5', 'Factorise $x^2 + 8x + 16$.', 'x^2+8x+16', 'monic-factorisation', '4 and 4 add to 8 and multiply to 16, so the factorisation is $(x + 4)^2$.'),
  factorQuestion('ct-m6', 'Factorise $x^2 - 10x + 25$.', 'x^2-10x+25', 'monic-factorisation', '−5 and −5 add to −10 and multiply to 25, so the factorisation is $(x - 5)^2$.'),
  factorQuestion('ct-m7', 'Factorise $x^2 + 7x$. The constant term is zero.', 'x^2+7x', 'monic-factorisation', 'One bracket constant is 0, so $x^2 + 7x = x(x + 7)$.'),
  factorQuestion('ct-m8', 'Factorise $x^2 - 4x$.', 'x^2-4x', 'monic-factorisation', 'One bracket constant is 0, so $x^2 - 4x = x(x - 4)$.'),
  factorQuestion('ct-m9', 'Factorise $2x^2 + 10x + 12$ completely.', '2x^2+10x+12', 'common-factors', 'The common factor is 2. Then 2 and 3 add to 5 and multiply to 6, so the factorisation is $2(x + 2)(x + 3)$.'),
  factorQuestion('ct-m10', 'Factorise $3x^2 - 12x$ completely.', '3x^2-12x', 'common-factors', 'The common factor is $3x$, so $3x^2 - 12x = 3x(x - 4)$.'),
]

const acPractice: Question[] = [
  factorQuestion('ct-ac1', 'Factorise $2x^2 + 7x + 3$.', '2x^2+7x+3', 'non-monic-factorisation', 'The factorisation is $(2x + 1)(x + 3)$. The split of the middle term can be 6 and 1, because those add to 7 and multiply to $2 \\times 3$.'),
  factorQuestion('ct-ac2', 'Factorise $3x^2 + 10x + 8$.', '3x^2+10x+8', 'non-monic-factorisation', 'The factorisation is $(3x + 4)(x + 2)$.'),
  factorQuestion('ct-ac3', 'Factorise $6x^2 + 7x + 2$.', '6x^2+7x+2', 'non-monic-factorisation', 'The factorisation is $(3x + 2)(2x + 1)$.'),
]

const simulated: Question[] = [
  numericQuestion('ct-e1', 'How many unordered positive factor pairs does 28 have?', '3', 'factor-pairs', 'The pairs are 1 and 28, 2 and 14, and 4 and 7. There are 3.'),
  numericQuestion('ct-e2', 'What is the largest whole number you need to test when listing the positive factor pairs of 45?', '6', 'square-root-bound', 'The square root of 45 is between 6 and 7, so the search stops at 6.', boundHints),
  pairQuestion('ct-e3', 'Find two numbers with sum 13 and product 40.', '13', '40', 'constraints', 'The numbers are 8 and 5.'),
  pairQuestion('ct-e4', 'Find two numbers with sum 16 and product 48.', '16', '48', 'constraints', 'The numbers are 12 and 4.'),
  choiceQuestion(
    'ct-e5',
    'Two numbers add to −9 and multiply to 14. Which sign pattern is possible?',
    'sign-deduction',
    [
      { id: 'both-positive', text: 'Both numbers are positive.' },
      { id: 'both-negative', text: 'Both numbers are negative.' },
      { id: 'opposite', text: 'The numbers have opposite signs.' },
      { id: 'zero', text: 'One number is zero.' },
    ],
    'both-negative',
    ['The product is positive, so the signs agree.', 'The sum is negative, so the shared sign is negative.', 'Opposite signs would make a negative product.', 'A zero factor would make the product zero, not 14.'],
    'Both numbers are negative.',
  ),
  pairQuestion('ct-e6', 'Find two numbers with sum −2 and product −24.', '-2', '-24', 'sign-deduction', 'The numbers are 4 and −6.'),
  expandQuestion('ct-e7', 'Expand $(x + 7)(x - 3)$.', 'x^2+4x-21', '$(x + 7)(x - 3) = x^2 - 3x + 7x - 21 = x^2 + 4x - 21$.'),
  factorQuestion('ct-e8', 'Factorise $x^2 + 12x + 32$.', 'x^2+12x+32', 'monic-factorisation', '4 and 8 add to 12 and multiply to 32, so the factorisation is $(x + 4)(x + 8)$.'),
  factorQuestion('ct-e9', 'Factorise $x^2 - 6x + 8$.', 'x^2-6x+8', 'monic-factorisation', '−2 and −4 add to −6 and multiply to 8, so the factorisation is $(x - 2)(x - 4)$.'),
  factorQuestion('ct-e10', 'Factorise $x^2 + x - 12$.', 'x^2+x-12', 'monic-factorisation', '4 and −3 add to 1 and multiply to −12, so the factorisation is $(x + 4)(x - 3)$.'),
  expandQuestion('ct-e11', 'Expand $(x + 6)(x + 3)$ to verify a claimed factorisation of $x^2 + 9x + 18$.', 'x^2+9x+18', '$(x + 6)(x + 3) = x^2 + 3x + 6x + 18 = x^2 + 9x + 18$. The expansion matches, so the claim holds.'),
  errorQuestion(
    'ct-e12',
    'A student factorises $x^2 - 5x - 6$ as $(x - 2)(x - 3)$. Which statements identify a fault? Select every fault.',
    [
      { id: 'product', text: 'The constants multiply to 6, but the constant term is −6.' },
      { id: 'sum', text: 'The constants do not add to −5.' },
      { id: 'order', text: 'Only the bracket order is wrong.' },
    ],
    ['product'],
    ['Expand $(x - 2)(x - 3)$.', 'The middle term is −5x, so the sum of the constants is right.', 'The constant term of the expansion is +6, not −6.', 'Swapping the brackets does not change the product.'],
    'The sum −2 + −3 = −5 is right, but the product is +6 rather than −6. A correct factorisation is $(x - 6)(x + 1)$.',
  ),
]

const followUps: Question[] = [
  numericQuestion('ct-e1f', 'How many unordered positive factor pairs does 32 have?', '3', 'factor-pairs', 'The pairs are 1 and 32, 2 and 16, and 4 and 8. There are 3.'),
  numericQuestion('ct-e2f', 'What is the largest whole number you need to test when listing the positive factor pairs of 40?', '6', 'square-root-bound', 'The square root of 40 is between 6 and 7, so the search stops at 6.', boundHints),
  pairQuestion('ct-e3f', 'Find two numbers with sum 11 and product 18.', '11', '18', 'constraints', 'The numbers are 9 and 2.'),
  pairQuestion('ct-e4f', 'Find two numbers with sum 14 and product 45.', '14', '45', 'constraints', 'The numbers are 9 and 5.'),
  choiceQuestion(
    'ct-e5f',
    'Two numbers add to 4 and multiply to −21. Which sign pattern is possible?',
    'sign-deduction',
    [
      { id: 'both-positive', text: 'Both numbers are positive.' },
      { id: 'both-negative', text: 'Both numbers are negative.' },
      { id: 'positive-larger', text: 'The signs are opposite, and the positive number has the greater magnitude.' },
      { id: 'negative-larger', text: 'The signs are opposite, and the negative number has the greater magnitude.' },
    ],
    'positive-larger',
    ['A negative product means opposite signs.', 'The sum is positive, so the positive number has the greater magnitude.', 'Two numbers with the same sign cannot multiply to a negative number.', 'Equal magnitudes would add to zero.'],
    'The signs are opposite, and the positive number has the greater magnitude. The numbers are 7 and −3.',
  ),
  pairQuestion('ct-e6f', 'Find two numbers with sum 4 and product −12.', '4', '-12', 'sign-deduction', 'The numbers are 6 and −2.'),
  expandQuestion('ct-e7f', 'Expand $(x + 2)(x - 5)$.', 'x^2-3x-10', '$(x + 2)(x - 5) = x^2 - 5x + 2x - 10 = x^2 - 3x - 10$.'),
  factorQuestion('ct-e8f', 'Factorise $x^2 + 13x + 36$.', 'x^2+13x+36', 'monic-factorisation', '4 and 9 add to 13 and multiply to 36, so the factorisation is $(x + 4)(x + 9)$.'),
  factorQuestion('ct-e9f', 'Factorise $x^2 - 9x + 14$.', 'x^2-9x+14', 'monic-factorisation', '−2 and −7 add to −9 and multiply to 14, so the factorisation is $(x - 2)(x - 7)$.'),
  factorQuestion('ct-e10f', 'Factorise $x^2 - x - 12$.', 'x^2-x-12', 'monic-factorisation', '−4 and 3 add to −1 and multiply to −12, so the factorisation is $(x - 4)(x + 3)$.'),
  expandQuestion('ct-e11f', 'Expand $(x + 2)(x + 8)$.', 'x^2+10x+16', '$(x + 2)(x + 8) = x^2 + 8x + 2x + 16 = x^2 + 10x + 16$.'),
  errorQuestion(
    'ct-e12f',
    'A student factorises $x^2 + 2x - 8$ as $(x + 4)(x + 2)$. Which statements identify a fault? Select every fault.',
    [
      { id: 'product', text: '4 and 2 multiply to 8, but the constant term is −8.' },
      { id: 'sum', text: '4 and 2 add to 6, not to 2.' },
      { id: 'order', text: 'Only the bracket order is wrong.' },
    ],
    ['product', 'sum'],
    ['Expand $(x + 4)(x + 2)$.', 'Compare the constant term with 4 × 2.', 'Compare the middle coefficient with 4 + 2.', 'Order would not change either of those results.'],
    'Both the sum and the product are wrong. $(x + 4)(x + 2) = x^2 + 6x + 8$. A correct factorisation is $(x + 4)(x - 2)$.',
  ),
]

const rapid: Question[] = [
  pairQuestion('ct-q1', 'Find two numbers with sum 8 and product 15.', '8', '15', 'constraints', 'The numbers are 5 and 3.'),
  pairQuestion('ct-q2', 'Find two numbers with sum −6 and product 5.', '-6', '5', 'sign-deduction', 'The numbers are −1 and −5.'),
  choiceQuestion(
    'ct-q3',
    'Two numbers have a negative product and a negative sum. Which sign pattern fits?',
    'sign-deduction',
    [
      { id: 'both-positive', text: 'Both numbers are positive.' },
      { id: 'both-negative', text: 'Both numbers are negative.' },
      { id: 'positive-larger', text: 'The signs are opposite, and the positive number has the greater magnitude.' },
      { id: 'negative-larger', text: 'The signs are opposite, and the negative number has the greater magnitude.' },
    ],
    'negative-larger',
    ['A negative product means the signs differ.', 'The sum then has the sign of the larger magnitude.', 'A negative sum means the negative number has the greater magnitude.', 'Same signs would make the product positive.'],
    'The signs are opposite, and the negative number has the greater magnitude.',
  ),
  factorQuestion('ct-q4', 'Factorise $x^2 + 8x + 12$.', 'x^2+8x+12', 'monic-factorisation', '2 and 6 add to 8 and multiply to 12, so the factorisation is $(x + 2)(x + 6)$.'),
  factorQuestion('ct-q5', 'Factorise $x^2 - 2x - 8$.', 'x^2-2x-8', 'monic-factorisation', '−4 and 2 add to −2 and multiply to −8, so the factorisation is $(x - 4)(x + 2)$.'),
  numericQuestion('ct-q6', 'How many unordered positive factor pairs does 16 have?', '3', 'factor-pairs', 'The pairs are 1 and 16, 2 and 8, and 4 and 4. There are 3.'),
]

export const crashQuestions: Question[] = [
  ...diagnostic,
  ...factorPairPractice,
  ...unknownPractice,
  ...signPractice,
  ...algebraPractice,
  ...comprehension,
  ...retrieval,
  ...targeted.arithmetic,
  ...targeted.signs,
  ...targeted['factor-pairs'],
  ...targeted.structure,
  ...mixed,
  ...acPractice,
  ...simulated,
  ...followUps,
  ...rapid,
]

export const crashQuestionById = new Map(crashQuestions.map((question) => [question.id, question]))

export function getCrashQuestion(id: string): Question {
  const question = crashQuestionById.get(id)
  if (!question) throw new Error(`Unknown crash-course question ${id}`)
  return question
}

export const DIAGNOSTIC_IDS = diagnostic.map((question) => question.id)
export const FACTOR_PAIR_IDS = factorPairPractice.map((question) => question.id)
export const UNKNOWN_IDS = unknownPractice.map((question) => question.id)
export const SIGN_IDS = signPractice.map((question) => question.id)
export const ALGEBRA_IDS = algebraPractice.map((question) => question.id)
export const COMPREHENSION_IDS = comprehension.map((question) => question.id)
export const RETRIEVAL_IDS = retrieval.map((question) => question.id)
export const MIXED_IDS = mixed.map((question) => question.id)
export const AC_IDS = acPractice.map((question) => question.id)
export const SIMULATED_IDS = simulated.map((question) => question.id)
export const RAPID_IDS = rapid.map((question) => question.id)
export const TARGETED_QUESTIONS = targeted

export const FOLLOW_UP_OF: Record<string, string> = Object.fromEntries(SIMULATED_IDS.map((id, index) => [id, followUps[index]?.id ?? '']))

export const DIAGNOSTIC_UNITS: Record<string, string> = {
  'ct-d1': 'factor-pairs',
  'ct-d2': 'unknowns',
  'ct-d3': 'signs',
  'ct-d4': 'algebra-link',
  'ct-d5': 'algebra-link',
  'ct-d6': 'algebra-link',
}
