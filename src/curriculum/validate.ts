import { lessonActivities } from './understanding-algebra/activities.tsx'
import { studioActivities } from './understanding-algebra/studio.tsx'
import { courseRegistry } from './registry.ts'
import type { ImplementedLesson } from './schema.ts'

const activityIds = new Set<string>([
  ...Object.keys(lessonActivities),
  ...Object.keys(studioActivities),
  'constraint-explorer',
  'factor-pair-explorer',
  'factor-array',
  'prime-tree',
  'direct-solution',
  'midpoint-explorer',
  'discriminant-lab',
  'quadratic-graph',
  'reverse-factorisation',
  'algebra-grid',
  'ac-method',
  'strategy-selector',
  'sign-explorer',
  'squared-identity',
])

export interface CurriculumValidation {
  ok: boolean
  errors: string[]
}

const minimums = {
  examples: 5,
  activities: 6,
  guided: 8,
  independent: 12,
  conceptual: 8,
  misconception: 6,
  extension: 4,
  assessment: 10,
  reflection: 3,
} as const

export function validateCurriculum(): CurriculumValidation {
  const errors: string[] = []
  const courseIds = new Set<string>()
  for (const entry of courseRegistry) {
    if (courseIds.has(entry.course.id)) errors.push(`Duplicate course id ${entry.course.id}.`)
    courseIds.add(entry.course.id)
    const lessonIds = new Set<string>()
    entry.lessons.forEach((lesson, index) => {
      if (lesson.courseId !== entry.course.id) errors.push(`${lesson.id} is filed under ${entry.course.id} but says ${lesson.courseId}.`)
      if (lessonIds.has(lesson.id)) errors.push(`Duplicate lesson id ${lesson.id}.`)
      lessonIds.add(lesson.id)
      if (lesson.sequence !== index + 1) errors.push(`${lesson.id} has sequence ${lesson.sequence}, expected ${index + 1}.`)
      if (lesson.available && entry.course.id === 'understanding-algebra' && !entry.implemented[lesson.id]) {
        errors.push(`${lesson.id} is marked available but has no module.`)
      }
      if (!lesson.available && entry.implemented[lesson.id]) {
        errors.push(`${lesson.id} has a module but is marked unavailable.`)
      }
    })
    for (const [id, module] of Object.entries(entry.implemented)) {
      errors.push(...validateLesson(module))
      if (id !== module.meta.id) errors.push(`Implemented key ${id} does not match ${module.meta.id}.`)
    }
  }
  const questionIds = new Set<string>()
  for (const entry of courseRegistry) {
    for (const module of Object.values(entry.implemented)) {
      for (const question of module.questions) {
        if (questionIds.has(question.id)) errors.push(`Duplicate question id ${question.id}.`)
        questionIds.add(question.id)
      }
      for (const activityId of module.activities) {
        if (!activityIds.has(activityId)) errors.push(`${module.meta.id} uses an unregistered activity ${activityId}.`)
      }
    }
  }
  if (!courseIds.has('finding-the-unknown')) errors.push('Finding the Unknown is not registered.')
  if (!courseIds.has('understanding-algebra')) errors.push('Understanding Algebra is not registered.')
  const algebra = courseRegistry.find((entry) => entry.course.id === 'understanding-algebra')
  if (algebra && algebra.lessons.length !== 7) errors.push('Understanding Algebra must register seven lessons.')
  return { ok: errors.length === 0, errors }
}

export function validateLesson(lesson: ImplementedLesson): string[] {
  const errors: string[] = []
  if (lesson.examples.length < minimums.examples) errors.push(`${lesson.meta.id} has ${lesson.examples.length} worked examples.`)
  if (lesson.activities.length < minimums.activities) errors.push(`${lesson.meta.id} has ${lesson.activities.length} activities.`)
  for (const [pool, minimum] of Object.entries(minimums)) {
    if (pool === 'examples' || pool === 'activities') continue
    const ids = lesson.pools[pool as keyof typeof lesson.pools]
    if (ids.length < minimum) errors.push(`${lesson.meta.id} ${pool} has ${ids.length} items.`)
  }
  const known = new Set(lesson.questions.map((question) => question.id))
  if (known.size !== lesson.questions.length) errors.push(`${lesson.meta.id} has duplicate question ids.`)
  for (const pool of Object.values(lesson.pools)) {
    for (const id of pool) {
      if (!known.has(id)) errors.push(`${lesson.meta.id} refers to a missing question ${id}.`)
      const question = lesson.questions.find((item) => item.id === id)
      if (question && question.hints.length !== 4) errors.push(`${id} does not have four hints.`)
      if (question && question.solution.trim().length === 0) errors.push(`${id} has no worked solution.`)
    }
  }
  const sectionIds = new Set(lesson.sections.map((section) => section.id))
  for (const id of lesson.completion.sectionIds) {
    if (!sectionIds.has(id)) errors.push(`Completion refers to a missing section ${id}.`)
  }
  return errors
}
