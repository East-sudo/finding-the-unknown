import type { ConceptId } from '../../types/course.ts'
import type { Competency, Question } from '../../types/question.ts'
import type { GlossaryTerm, ImplementedLesson, LessonMeta, LessonSection, WorkedExample } from '../schema.ts'

export function hints(a: string, b: string, c: string, d: string): Question['hints'] {
  return [a, b, c, d]
}

export function numeric(id: string, prompt: string, exact: string, concept: ConceptId, solution: string, hint: Question['hints'], competency: Competency = 'fluency', followUp?: string): Question {
  return { id, concept, difficulty: 'gcse', competency, format: 'numeric', prompt, marks: 1, numeric: { exact }, hints: hint, solution, followUp }
}

export function choice(id: string, prompt: string, options: [string, string, string], correct: 'a' | 'b' | 'c', concept: ConceptId, solution: string, hint: Question['hints'], followUp?: string): Question {
  return {
    id,
    concept,
    difficulty: 'gcse',
    competency: 'conceptual',
    format: 'choice',
    prompt,
    marks: 1,
    choices: [{ id: 'a', text: options[0] }, { id: 'b', text: options[1] }, { id: 'c', text: options[2] }],
    correctChoiceIds: [correct],
    hints: hint,
    solution,
    followUp,
  }
}

export function expression(id: string, prompt: string, target: string, mode: 'equivalent' | 'factorised-integer' | 'common-factor' | 'expanded', concept: ConceptId, solution: string, hint: Question['hints'], followUp?: string): Question {
  return {
    id,
    concept,
    difficulty: 'gcse',
    competency: 'algebra',
    format: 'expression',
    prompt,
    marks: 2,
    expression: { target, mode },
    hints: hint,
    solution,
    followUp,
  }
}

export function reflection(id: string, prompt: string, prompts: string[], rubric: string[], model: string, concept: ConceptId): Question {
  return {
    id,
    concept,
    difficulty: 'gcse',
    competency: 'reasoning',
    format: 'reasoning',
    prompt,
    marks: 0,
    reasoning: { prompts, rubric },
    hints: hints('Name the relationship before you calculate.', 'Say which operation is being reversed or applied.', 'Use one example and expand it back.', 'Compare your explanation with the model after you have written.'),
    solution: model,
  }
}

export function example(id: string, title: string, prompt: string, steps: { text: string; latex?: string }[], conclusion: string): WorkedExample {
  return { id, title, prompt, steps, conclusion }
}

export function assemble(input: {
  meta: LessonMeta
  glossary: GlossaryTerm[]
  sections: LessonSection[]
  questions: Question[]
  pools: ImplementedLesson['pools']
  examples: WorkedExample[]
  activities: string[]
}): ImplementedLesson {
  const known = new Set(input.questions.map((question) => question.id))
  for (const ids of Object.values(input.pools)) {
    for (const id of ids) {
      if (!known.has(id)) throw new Error(`${input.meta.id} pool refers to ${id}`)
    }
  }
  return {
    meta: input.meta,
    glossary: input.glossary,
    sections: input.sections,
    questions: input.questions,
    pools: input.pools,
    examples: input.examples,
    activities: input.activities,
    completion: { sectionIds: input.sections.map((section) => section.id), assessmentQuestionIds: input.pools.assessment },
  }
}
