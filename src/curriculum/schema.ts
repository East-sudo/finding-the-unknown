import type { Question } from '../types/question.ts'

/** Stable ids. Do not rename a published id. Add a new one instead. */
export interface LessonMeta {
  id: string
  courseId: string
  version: number
  sequence: number
  title: string
  subtitle: string
  description: string
  estimatedMinutes: number
  available: boolean
  objectives: string[]
  prerequisites: string[]
  competencies: string[]
}

export interface GlossaryTerm {
  id: string
  term: string
  definition: string
}

export interface WorkedExample {
  id: string
  title: string
  prompt: string
  steps: { text: string; latex?: string }[]
  conclusion: string
}

export interface ReflectionActivity {
  id: string
  prompt: string
  prompts: string[]
  rubric: string[]
  model: string
}

export interface LessonSection {
  id: string
  title: string
  paragraphs: string[]
  maths?: { latex: string; caption?: string }[]
  proof?: { title: string; steps: { title: string; text: string; latex?: string }[] }
  examples?: WorkedExample[]
  activityId?: string
  questionIds?: string[]
  reflections?: ReflectionActivity[]
}

export interface ImplementedLesson {
  meta: LessonMeta
  glossary: GlossaryTerm[]
  sections: LessonSection[]
  questions: Question[]
  /** Pools used by the authoring minimums and by validation. */
  pools: {
    guided: string[]
    independent: string[]
    conceptual: string[]
    misconception: string[]
    extension: string[]
    assessment: string[]
    reflection: string[]
  }
  examples: WorkedExample[]
  activities: string[]
  completion: {
    sectionIds: string[]
    assessmentQuestionIds: string[]
  }
}

export interface RegisteredCourse {
  id: string
  title: string
  subtitle: string
  description: string
  homeRoute: string
}

export interface CourseRegistration {
  course: RegisteredCourse
  lessons: LessonMeta[]
  /** Present only for lessons that have an implemented module. */
  implemented: Record<string, ImplementedLesson>
}
