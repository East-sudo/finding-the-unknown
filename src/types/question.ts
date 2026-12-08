import type { ConceptId } from './course.ts'

export type Difficulty = 'foundation' | 'gcse' | 'higher' | 'advanced' | 'extension'
export type Competency = 'fluency' | 'reasoning' | 'conceptual' | 'algebra'

export type QuestionFormat =
  | 'pair'
  | 'numeric'
  | 'expression'
  | 'choice'
  | 'multi'
  | 'order'
  | 'error'
  | 'steps'
  | 'reasoning'

export interface Choice {
  id: string
  text: string
}

export interface Question {
  id: string
  concept: ConceptId
  difficulty: Difficulty
  competency: Competency
  format: QuestionFormat
  prompt: string
  marks: number
  hints: [string, string, string, string]
  solution: string
  choices?: Choice[]
  correctChoiceIds?: string[]
  order?: Choice[]
  correctOrder?: string[]
  errorOptions?: Choice[]
  correctErrorIds?: string[]
  steps?: { id: string; prompt: string; answer: string; kind: 'numeric' | 'pair' | 'expression' }[]
  pair?: { sum: string; product: string }
  numeric?: { exact: string }
  expression?: { target: string; mode: 'equivalent' | 'factorised-integer' | 'factorised-real' | 'common-factor' | 'expanded' }
  reasoning?: { prompts: string[]; rubric: string[] }
  /** A similar question offered after an incorrect attempt. */
  followUp?: string
}

export const CONCEPT_LABELS: Record<ConceptId, string> = {
  constraints: 'Simultaneous constraints',
  'factor-pairs': 'Factor pairs',
  divisibility: 'Divisibility',
  'square-root-bound': 'Square-root stopping rule',
  'sign-deduction': 'Sign deduction',
  'area-perimeter': 'Area and perimeter',
  identities: 'Squared identities',
  midpoint: 'Midpoint reasoning',
  'direct-method': 'Direct sum-and-product method',
  discriminant: 'Discriminant interpretation',
  'number-classification': 'Number classification',
  'complex-numbers': 'Complex solutions',
  'quadratic-roots': 'Quadratic roots',
  'completing-square': 'Completing the square',
  vieta: "Vieta's formulas",
  'monic-factorisation': 'Monic factorisation',
  'non-monic-factorisation': 'Non-monic factorisation',
  'common-factors': 'Common-factor extraction',
  'bracket-roots': 'Bracket constants and roots',
  strategy: 'Strategy selection',
}
