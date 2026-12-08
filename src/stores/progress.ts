import { create } from 'zustand'
import { masteryFromEvidence, type MasteryState } from '../engine/assessment/scoring.ts'
import { SCHEMA_VERSION, db, type AttemptRow, type LessonAssessmentRow, type LessonRow, type ReflectionRow } from '../persistence/db.ts'
import { blankLessonAssessment, finishAssessment, lessonAssessmentKey, withAnswer, withHint } from '../persistence/lessonAssessment.ts'
import type { ConceptId } from '../types/course.ts'
import { sections } from '../content/course.ts'

interface ProgressState {
  ready: boolean
  lessons: Record<string, LessonRow>
  attempts: AttemptRow[]
  reflections: Record<string, ReflectionRow>
  lastSectionId?: string
  lastChapterId?: string
  lessonAssessments: Record<string, LessonAssessmentRow>
  hydrate: () => Promise<void>
  visitSection: (chapterId: string, sectionId: string, options?: { trackResume?: boolean }) => Promise<void>
  completeSection: (chapterId: string, sectionId: string) => Promise<void>
  recordAttempt: (attempt: Omit<AttemptRow, 'id' | 'createdAt'>) => Promise<void>
  saveReflection: (row: Omit<ReflectionRow, 'updatedAt'>) => Promise<void>
  reload: () => Promise<void>
  recordLessonAnswer: (input: {
    courseId: string
    lessonId: string
    assessmentId: string
    version: number
    questionId: string
    answer: string
    correct: boolean
    hintsUsed: number
    attempts: number
    firstAttempt: boolean
    misconceptionIds: string[]
  }) => Promise<void>
  recordLessonHint: (input: {
    courseId: string
    lessonId: string
    assessmentId: string
    version: number
    questionId: string
    hintsUsed: number
  }) => Promise<void>
  finishLessonAssessment: (input: {
    courseId: string
    lessonId: string
    assessmentId: string
    version: number
    questions: readonly { id: string; marks: number }[]
  }) => Promise<void>
  prepareForUpdate: () => Promise<void>
}

export const useProgress = create<ProgressState>((set) => ({
  ready: false,
  lessons: {},
  attempts: [],
  reflections: {},
  lessonAssessments: {},
  async hydrate() {
    await reloadInto(set)
  },
  async reload() {
    await reloadInto(set)
  },
  async visitSection(chapterId, sectionId, options) {
    const existing = await db.lessons.get(sectionId)
    if (!existing) {
      await db.lessons.put({ id: sectionId, chapterId, status: 'introduced', updatedAt: new Date().toISOString() })
    }
    if (options?.trackResume !== false) {
      await db.meta.put({
        id: 'schema',
        schemaVersion: SCHEMA_VERSION,
        lastChapterId: chapterId,
        lastSectionId: sectionId,
      })
    }
    await reloadInto(set)
  },
  async completeSection(chapterId, sectionId) {
    await db.lessons.put({ id: sectionId, chapterId, status: 'completed', updatedAt: new Date().toISOString() })
    await reloadInto(set)
  },
  async recordAttempt(attempt) {
    await db.attempts.add({ ...attempt, createdAt: new Date().toISOString() })
    await reloadInto(set)
  },
  async saveReflection(row) {
    await db.reflections.put({ ...row, updatedAt: new Date().toISOString() })
    await reloadInto(set)
  },
  async recordLessonAnswer(input) {
    const now = new Date().toISOString()
    const id = lessonAssessmentKey(input.courseId, input.lessonId, input.assessmentId)
    const existing = (await db.lessonAssessments.get(id)) ?? blankLessonAssessment({ ...input, now })
    await db.lessonAssessments.put(withAnswer(existing, input, now))
    await reloadInto(set)
  },
  async recordLessonHint(input) {
    const now = new Date().toISOString()
    const id = lessonAssessmentKey(input.courseId, input.lessonId, input.assessmentId)
    const existing = (await db.lessonAssessments.get(id)) ?? blankLessonAssessment({ ...input, now })
    await db.lessonAssessments.put(withHint(existing, input.questionId, input.hintsUsed, now))
    await reloadInto(set)
  },
  async finishLessonAssessment(input) {
    const now = new Date().toISOString()
    const id = lessonAssessmentKey(input.courseId, input.lessonId, input.assessmentId)
    const existing = (await db.lessonAssessments.get(id)) ?? blankLessonAssessment({ ...input, now })
    await db.lessonAssessments.put(finishAssessment(existing, input.questions, now))
    await reloadInto(set)
  },
  async prepareForUpdate() {
    const meta = await db.meta.get('schema')
    await db.meta.put({
      id: 'schema',
      schemaVersion: SCHEMA_VERSION,
      lastChapterId: meta?.lastChapterId,
      lastSectionId: meta?.lastSectionId,
      updatePreparedAt: new Date().toISOString(),
    })
  },
}))

async function reloadInto(set: (partial: Partial<ProgressState>) => void): Promise<void> {
  const [lessonRows, attempts, reflectionRows, meta, assessmentRows] = await Promise.all([
    db.lessons.toArray(),
    db.attempts.toArray(),
    db.reflections.toArray(),
    db.meta.get('schema'),
    db.lessonAssessments.toArray(),
  ])
  set({
    ready: true,
    lessons: Object.fromEntries(lessonRows.map((row) => [row.id, row])),
    attempts,
    reflections: Object.fromEntries(reflectionRows.map((row) => [row.id, row])),
    lastChapterId: meta?.lastChapterId,
    lastSectionId: meta?.lastSectionId,
    lessonAssessments: Object.fromEntries(assessmentRows.map((row) => [row.id, row])),
  })
}

export function completionRatio(lessons: Record<string, LessonRow>): { done: number; total: number } {
  const total = sections.length
  const done = sections.filter((section) => lessons[section.id]?.status === 'completed').length
  return { done, total }
}

export function masteryFor(concept: ConceptId, attempts: readonly AttemptRow[], visited: boolean): MasteryState {
  const related = attempts.filter((attempt) => attempt.conceptId === concept)
  const recent = related.slice(-8).filter((attempt) => attempt.hintsUsed <= 1)
  return masteryFromEvidence({
    lessonVisits: visited ? 1 : 0,
    attempts: related.length,
    recentIndependent: recent.length,
    recentIndependentFirstCorrect: recent.filter((attempt) => attempt.firstCorrect).length,
  })
}

export function conceptsNeedingWork(attempts: readonly AttemptRow[]): ConceptId[] {
  const concepts = [...new Set(attempts.map((attempt) => attempt.conceptId))]
  return concepts
    .map((concept) => ({ concept, state: masteryFor(concept, attempts, true) }))
    .filter((item) => item.state === 'developing' || item.state === 'introduced')
    .map((item) => item.concept)
}
