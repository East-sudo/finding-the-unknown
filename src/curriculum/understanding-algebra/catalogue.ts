import type { LessonMeta, RegisteredCourse } from '../schema.ts'

export const algebraCourse: RegisteredCourse = {
  id: 'understanding-algebra',
  title: 'Understanding Algebra',
  subtitle: 'From First Principles',
  description: 'A course about why factorisation works, beginning with the multiplicative structure of whole numbers and moving through brackets to quadratic factorisation. Lessons are not locked: you can open any of them.',
  homeRoute: '/algebra',
}

export const algebraLessons: LessonMeta[] = [
  {
    id: 'hidden-structure',
    courseId: algebraCourse.id,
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
  published(2, 'thinking-backwards', 'Thinking Backwards', 'Factorisation as the reverse of expansion', 'Brackets group a quantity. Expansion and factorisation write that quantity in two directions.', 40, 'hidden-structure', ['mathematical-reversibility', 'distributive-law', 'common-factor-extraction']),
  published(3, 'seeing-algebra', 'Seeing Algebra', 'Areas, tiles, and the shape of a quadratic', 'A quadratic expression records a multiplication grid.', 45, 'thinking-backwards', ['double-bracket-expansion', 'perfect-squares', 'difference-of-squares']),
  published(4, 'understanding-quadratics', 'Understanding Quadratics', 'From a sum and a product to a monic factorisation', 'A monic quadratic hides two numbers. Their sum is the middle coefficient and their product is the constant term.', 60, 'seeing-algebra', ['sum-and-product-deduction', 'monic-quadratic-factorisation', 'quadratic-roots']),
  published(5, 'negative-numbers', 'Mastering Negative Numbers', 'Signed reasoning for factorisation', 'Signs can be predicted from the product and the sum.', 45, 'understanding-quadratics', ['signed-multiplication', 'sign-prediction']),
  published(6, 'advanced-factorisation', 'Advanced Factorisation', 'Non-monic quadratics, grouping, and where a factorisation stops', 'When the leading coefficient is not 1, the pair that adds to the middle coefficient multiplies to AC.', 70, 'negative-numbers', ['ac-method', 'grouping', 'substitution']),
  published(7, 'synthesis', 'Putting Everything Together', 'Choose a method, carry it out, and check', 'The structure of an expression suggests the first move. The cumulative assessment is separate from the lesson assessment.', 60, 'advanced-factorisation', ['method-selection', 'mathematical-verification', 'transfer']),
]

function published(sequence: number, id: string, title: string, subtitle: string, description: string, estimatedMinutes: number, prerequisite: string, competencies: string[]): LessonMeta {
  return {
    id,
    courseId: algebraCourse.id,
    version: 1,
    sequence,
    title,
    subtitle,
    description,
    estimatedMinutes,
    available: true,
    objectives: ['See the lesson page for the full objectives.'],
    prerequisites: [prerequisite],
    competencies,
  }
}
