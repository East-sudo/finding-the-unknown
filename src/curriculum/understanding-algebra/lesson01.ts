import type { ImplementedLesson } from '../schema.ts'
import {
  assessmentQuestions,
  conceptualQuestions,
  extensionQuestions,
  guidedQuestions,
  independentQuestions,
  lessonQuestions,
  misconceptionQuestions,
  reflectionQuestions,
} from './questions.ts'

const ids = (questions: { id: string }[]) => questions.map((question) => question.id)

const examples = [
  {
    id: 'ex-pairs',
    title: 'The factor pairs of 24',
    prompt: 'List every unordered positive factor pair of 24.',
    steps: [
      { text: 'Test integers from 1 up to ⌊√24⌋ = 4.', latex: '24 = 1\\times 24 = 2\\times 12 = 3\\times 8 = 4\\times 6' },
      { text: '5 does not divide 24. The next integer, 6, is already the partner of 4.' },
    ],
    conclusion: 'There are four unordered pairs. Writing 8 and 3 after 3 and 8 does not create a fifth.',
  },
  {
    id: 'ex-bound',
    title: 'Why the search stops at 4',
    prompt: 'Justify the stopping point for 24.',
    steps: [
      { text: 'Suppose 0 < a ≤ b and ab = 24.', latex: 'a^2 \\le ab = 24' },
      { text: 'So a ≤ √24. Since √24 is between 4 and 5, every smaller factor is at most 4.' },
    ],
    conclusion: 'The bound is a proof that the list is complete, not a guess about where factors might be.',
  },
  {
    id: 'ex-primes',
    title: 'Two trees for 24',
    prompt: 'Factor 24 as 4 × 6 and as 3 × 8, then continue to primes.',
    steps: [
      { text: '4 × 6 becomes 2 × 2 and 2 × 3.', latex: '24 = 2\\times 2\\times 2\\times 3' },
      { text: '3 × 8 becomes 3 and 2 × 2 × 2.', latex: '24 = 3\\times 2\\times 2\\times 2' },
    ],
    conclusion: 'The prime leaves are the same. Only the order of the splits changed.',
  },
  {
    id: 'ex-hcf',
    title: 'The highest common factor of 12 and 18',
    prompt: 'Compare the factor lists, then the prime factors.',
    steps: [
      { text: 'Factors of 12 are 1, 2, 3, 4, 6, 12. Factors of 18 are 1, 2, 3, 6, 9, 18.' },
      { text: 'In primes, 12 = 2² × 3 and 18 = 2 × 3². The shared primes at the lower powers are 2 × 3.', latex: '\\operatorname{hcf}(12, 18) = 6' },
    ],
    conclusion: '6 is common. 2 is common but smaller. 36 is a common multiple, not a common factor.',
  },
  {
    id: 'ex-reverse',
    title: 'From a sum back to a product',
    prompt: 'Reverse 12 + 18 and 6x + 12.',
    steps: [
      { text: '12 = 6 × 2 and 18 = 6 × 3, so the shared factor comes out.', latex: '12 + 18 = 6(2 + 3)' },
      { text: 'The same reading in algebra: 6x = 6 × x and 12 = 6 × 2.', latex: '6x + 12 = 6(x + 2)' },
      { text: '8x² + 12x shares 4 and one factor of x.', latex: '8x^2 + 12x = 4x(2x + 3)' },
    ],
    conclusion: 'Factorisation collects a multiplier that expansion had sent to every term. The bracket that remains should not still hide a common factor.',
  },
]

export const hiddenStructureLesson: ImplementedLesson = {
  meta: {
    id: 'hidden-structure',
    courseId: 'understanding-algebra',
    version: 1,
    sequence: 1,
    title: 'Understanding the Hidden Structure of Numbers',
    subtitle: 'Factors, common factors, and the first step back from an expansion',
    description: 'Multiplication names the structure inside a number. Factorisation reads that structure back out of a sum.',
    estimatedMinutes: 90,
    available: true,
    objectives: [
      'Distinguish factors from multiples and list unordered factor pairs without duplication.',
      'Use and justify the square-root stopping rule.',
      'Explain why different prime factor trees agree apart from order.',
      'Find a highest common factor and use it to reverse a numerical or algebraic expansion.',
    ],
    prerequisites: [],
    competencies: ['factor-pairs', 'square-root-bound', 'prime-factorisation', 'common-factors', 'distributive-law'],
  },
  glossary: [
    { id: 'factor', term: 'Factor', definition: 'A factor of a positive integer n is a positive integer that divides n exactly.' },
    { id: 'multiple', term: 'Multiple', definition: 'A multiple of n is n multiplied by an integer. Multiples of 24 include 24, 48 and 72.' },
    { id: 'factor-pair', term: 'Factor pair', definition: 'Two positive integers whose product is the number being studied. Unordered pairs treat 3 × 8 and 8 × 3 as one pair.' },
    { id: 'hcf', term: 'Highest common factor', definition: 'The greatest positive integer that is a factor of each of the numbers being compared.' },
    { id: 'prime', term: 'Prime number', definition: 'An integer greater than 1 whose only positive factors are 1 and itself. 1 is neither prime nor composite.' },
  ],
  examples,
  activities: ['factor-pair-explorer', 'factor-array', 'factor-search', 'prime-tree', 'common-factor', 'distributive', 'reverse-expansion', 'algebraic-factor'],
  pools: {
    guided: ids(guidedQuestions),
    independent: ids(independentQuestions),
    conceptual: ids(conceptualQuestions),
    misconception: ids(misconceptionQuestions),
    extension: ids(extensionQuestions),
    assessment: ids(assessmentQuestions),
    reflection: ids(reflectionQuestions),
  },
  questions: lessonQuestions,
  completion: {
    sectionIds: ['discovering', 'rectangles', 'enumeration', 'primes', 'common', 'distributive', 'reversing', 'algebraic', 'practice', 'misconceptions', 'assessment', 'reflection'],
    assessmentQuestionIds: ids(assessmentQuestions),
  },
  sections: [
    {
      id: 'discovering',
      title: 'Discovering numerical structure',
      paragraphs: [
        'The numeral 24 names a quantity. It does not, by itself, show how that quantity was built by multiplication. The products 1 × 24, 2 × 12, 3 × 8 and 4 × 6 are four ways of building the same quantity. Each number in those products is a factor of 24: it divides 24 with no remainder.',
        'A multiple runs in the other direction. 24, 48 and 72 are multiples of 24, because each is 24 multiplied by an integer. 8 is a factor of 24. 48 is a multiple of 24. The words are not interchangeable, and neither is a judgement about size alone: being smaller than 24 does not make 5 a factor, because 24 ÷ 5 is not an integer.',
        'The investigation starts with 24 because every pair is small enough to check by hand, and because one of the pairs will later matter in another course. Here the task is the structure of 24 itself, not a search for two numbers with a given sum.',
      ],
      maths: [{ latex: '24 = 1\\times 24 = 2\\times 12 = 3\\times 8 = 4\\times 6', caption: 'Four unordered positive factor pairs.' }],
      activityId: 'factor-pair-explorer',
    },
    {
      id: 'rectangles',
      title: 'Multiplication as rectangular area',
      paragraphs: [
        'A product ab can be read as the area of a rectangle with side lengths a and b. Changing the shape while keeping the area fixed is exactly the act of moving between factor pairs. A 1 by 24 rectangle and a 4 by 6 rectangle both contain 24 unit squares when the sides are integers. They are different arrangements of one multiplication.',
        'The picture makes commutativity visible. Rotating the rectangle exchanges the sides and leaves the area unchanged, which is why 3 × 8 and 8 × 3 are one unordered pair. For a large product the drawing uses a scaled rectangle rather than one mark per unit, so the relationship stays readable.',
      ],
      activityId: 'factor-array',
      examples: [examples[0]!],
    },
    {
      id: 'enumeration',
      title: 'Systematic enumeration',
      paragraphs: [
        'Trying numbers at random can find a factor. It cannot show that every factor has been found. Before you read the proof, predict the largest smaller factor you would need to test for 24. A systematic search then tests candidate smaller factors in order and rejects those that do not divide the target. The search needs a proved place to stop.',
        'Let a and b be positive integers with a ≤ b and ab = P. Multiplying the inequality a ≤ b by the positive number a gives a² ≤ ab. The product ab is P, so a² ≤ P, and therefore a ≤ √P. Every unordered pair has its smaller member at or below the square root. Integers beyond that bound are either not factors or are the larger partner of a pair already listed. A reversed copy is a duplicate, not a new pair.',
      ],
      proof: {
        title: 'The square-root stopping rule',
        steps: [
          { title: 'Order the pair', text: 'Choose the labels so that the first factor is the smaller one.', latex: '0 < a \\le b,\\quad ab = P' },
          { title: 'Multiply the inequality', text: 'a is positive, so the inequality direction is unchanged.', latex: 'a^2 \\le ab = P' },
          { title: 'Take positive square roots', text: 'The positive square root is an increasing function, so the inequality survives.', latex: 'a \\le \\sqrt{P}' },
          { title: 'Stop', text: 'Once the candidate exceeds √P, every unordered pair has already been seen. Continuing only reverses known pairs.' },
        ],
      },
      activityId: 'factor-search',
      examples: [examples[1]!],
    },
    {
      id: 'primes',
      title: 'Prime factorisation',
      paragraphs: [
        'A prime number is an integer greater than 1 whose only positive factors are 1 and itself. 1 is neither prime nor composite: it has exactly one positive factor. A composite number can be written as a product of smaller integers greater than 1, and those factors can be split again until every factor is prime.',
        'The leaves of a finished tree are the multiplicative building blocks of the original number. Starting from 4 × 6 or from 3 × 8 feels like a different calculation, but each split replaces a number by factors that multiply back to it. Nothing is added or lost. The finished multiset of primes is therefore the same. Order is an accident of the route. The primes are not.',
      ],
      activityId: 'prime-tree',
      examples: [examples[2]!],
    },
    {
      id: 'common',
      title: 'Common factors',
      paragraphs: [
        'Compare 12 and 18. Their factor lists overlap at 1, 2, 3 and 6. The overlap is the multiplicative structure they share. The highest common factor is the greatest number in that overlap, which is 6. In prime factors, 12 = 2² × 3 and 18 = 2 × 3², so the shared primes, each taken at the lower power, are 2 × 3.',
        'A smaller common factor is real but incomplete as a description of the shared structure. 2 divides both numbers, yet 12/2 and 18/2 still share a factor of 3. Confusing the highest common factor with the lowest common multiple is a different mistake: 36 is a multiple of both, so it sits above them, not inside them.',
      ],
      activityId: 'common-factor',
      examples: [examples[3]!],
    },
    {
      id: 'distributive',
      title: 'The distributive law',
      paragraphs: [
        'Three copies of the length 4 + 5 are three copies of 4 together with three copies of 5. That is the whole content of 3(4 + 5) = 3 × 4 + 3 × 5. The factor meets every term in the bracket because the bracket is the thing being repeated.',
        'The same statement with names is a(b + c) = ab + ac. It is an identity: it holds for the numbers it is allowed to use, not only for 3, 4 and 5. Adding inside the bracket first is also valid, and it must give the same result. What is not valid is to multiply only one of the terms and then add the other unchanged.',
      ],
      maths: [{ latex: 'a(b + c) = ab + ac' }],
      activityId: 'distributive',
    },
    {
      id: 'reversing',
      title: 'Reversing an expansion',
      paragraphs: [
        'Read 6(2 + 3) = 12 + 18 from right to left. The expanded sum still carries the 6, once in each term: 12 = 6 × 2 and 18 = 6 × 3. Extracting 6 restores the product that expansion had distributed. This is why factorisation is not a new kind of trick. It is the distributive law run backwards.',
        'If the extracted factor is only 2, the result 2(6 + 9) is true and unfinished. 6 and 9 share 3, and 2 × 3 is the 6 that could have been taken at once. Complete numerical factorisation of a two-term sum uses the highest common factor, so the parts inside the bracket are coprime.',
      ],
      activityId: 'reverse-expansion',
      examples: [examples[4]!],
    },
    {
      id: 'algebraic',
      title: 'Algebraic common factors',
      paragraphs: [
        'The letter x is a name for a number. It can be a common factor in the same sense as 6. In 6x + 12, the numerical content is 6, and there is no shared power of x in the second term, so 6(x + 2) is the complete extraction. Expanding it returns 6x + 12. Writing 6(x + 12) looks similar and expands to the wrong expression.',
        'In 8x² + 12x both the coefficients and a power of x are shared. The highest common factor of 8 and 12 is 4, and the smaller power of x is x¹, so the common factor is 4x. The bracket 2x + 3 has coprime coefficients and no further shared x. By contrast, 2x(4x + 6) still hides a factor of 2 inside the bracket.',
        'The same reading applies when there are two letters. Predict the shared factor of 15ab + 10a before you use the checker. The terms share 5 and one factor of a, so 15ab + 10a = 5a(3b + 2). The letter b is not common, because the second term has no b. An answer such as a(15b + 10) multiplies back to the same expression, but 15 and 10 still share 5, so the factorisation is not finished. This lesson stops at common factors. It does not ask for two brackets whose product is a quadratic trinomial.',
      ],
      maths: [
        { latex: '6x + 12 = 6(x + 2)' },
        { latex: '8x^2 + 12x = 4x(2x + 3)' },
        { latex: '15ab + 10a = 5a(3b + 2)' },
      ],
      activityId: 'algebraic-factor',
    },
    {
      id: 'practice',
      title: 'Guided and independent practice',
      paragraphs: [
        'The first eight questions are guided: each one uses a relationship from the sections above. The next twelve remove that scaffolding. Hints stay hidden until you ask for them. The worked solution stays hidden until you have made an attempt. Equivalent algebraic order is accepted. An expanded expression, or a bracket that still has a common factor, is not a complete factorisation.',
      ],
      questionIds: [...ids(guidedQuestions), ...ids(independentQuestions)],
    },
    {
      id: 'misconceptions',
      title: 'Common misconceptions',
      paragraphs: [
        'The errors below are worth more as diagnoses than as marks. A reversed factor pair is not a new pair. A number smaller than the target is not automatically a factor. The highest common factor is not the lowest common multiple. Distribution has to meet every term. A factorisation can expand correctly and still be incomplete.',
      ],
      questionIds: ids(misconceptionQuestions),
    },
    {
      id: 'assessment',
      title: 'Conceptual assessment',
      paragraphs: [
        'These ten questions mix calculation, a request for a complete factorisation, and a decision about whether an explanation is the right one. The score records performance on these tasks. It is not a measure of mathematical intelligence. You can leave and return: each submitted answer is stored on this device.',
      ],
      questionIds: ids(assessmentQuestions),
    },
    {
      id: 'reflection',
      title: 'Reflection and extension',
      paragraphs: [
        'Write the explanations before you open the model. The three reflections cover what a factor represents, why multiplication shows structure, why the search can stop at the square root, why a common factor can be extracted, and why that extraction reverses an expansion. The extension items are optional and include one general argument.',
      ],
      questionIds: [...ids(reflectionQuestions), ...ids(extensionQuestions)],
      reflections: reflectionQuestions.map((question) => ({
        id: question.id,
        prompt: question.prompt,
        prompts: question.reasoning?.prompts ?? [],
        rubric: question.reasoning?.rubric ?? [],
        model: question.solution,
      })),
    },
  ],
}
