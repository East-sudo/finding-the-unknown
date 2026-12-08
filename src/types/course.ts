export type ConceptId =
  | 'constraints'
  | 'factor-pairs'
  | 'divisibility'
  | 'square-root-bound'
  | 'sign-deduction'
  | 'area-perimeter'
  | 'identities'
  | 'midpoint'
  | 'direct-method'
  | 'discriminant'
  | 'number-classification'
  | 'complex-numbers'
  | 'quadratic-roots'
  | 'completing-square'
  | 'vieta'
  | 'monic-factorisation'
  | 'non-monic-factorisation'
  | 'common-factors'
  | 'bracket-roots'
  | 'strategy'

export type ModelId =
  | 'constraint-explorer'
  | 'factor-pair-explorer'
  | 'factor-array'
  | 'prime-tree'
  | 'constant-area'
  | 'sum-dimension-graph'
  | 'am-gm'
  | 'sign-explorer'
  | 'squared-identity'
  | 'identity-comparison'
  | 'midpoint-explorer'
  | 'direct-solution'
  | 'discriminant-lab'
  | 'parameter-space'
  | 'number-classification'
  | 'complex-plane'
  | 'quadratic-graph'
  | 'completing-square'
  | 'algebra-grid'
  | 'reverse-factorisation'
  | 'ac-method'
  | 'strategy-selector'

export type Block =
  | { type: 'p'; text: string }
  | { type: 'h'; text: string }
  | { type: 'math'; latex: string; caption?: string }
  | { type: 'callout'; tone: 'definition' | 'why' | 'note' | 'caution'; title: string; text: string }
  | { type: 'list'; ordered?: boolean; items: string[] }
  | { type: 'proof'; title: string; steps: { title: string; text: string; latex?: string }[] }
  | { type: 'example'; title: string; prompt: string; steps: { text: string; latex?: string }[]; conclusion: string }
  | { type: 'model'; model: ModelId }
  | { type: 'elimination' }
  | { type: 'question'; id: string }
  | { type: 'reflection'; id: string; prompt: string; prompts: string[]; model: string; concept: ConceptId }

export interface Section {
  id: string
  title: string
  blocks: Block[]
}

export interface Chapter {
  id: string
  number: number
  title: string
  summary: string
  concepts: ConceptId[]
  sections: Section[]
}

export interface Course {
  id: string
  title: string
  subtitle: string
  chapters: Chapter[]
}

export interface GlossaryEntry {
  id: string
  term: string
  definition: string
  concept: ConceptId
  chapterId?: string
}

export interface ReferenceEntry {
  id: string
  title: string
  meaning: string
  conditions: string
  explanation: string
  example: string
  latex: string
  chapterId: string
}
