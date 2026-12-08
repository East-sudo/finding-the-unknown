import Dexie, { type Table } from 'dexie'
import type { ConceptId } from '../types/course.ts'
import type { Competency, Difficulty } from '../types/question.ts'

export const SCHEMA_VERSION = 2

export interface LessonRow {
  id: string
  chapterId: string
  status: 'introduced' | 'completed'
  updatedAt: string
}

export interface AttemptRow {
  id?: number
  questionId: string
  conceptId: ConceptId
  competency: Competency
  difficulty: Difficulty
  correct: boolean
  firstCorrect: boolean
  hintsUsed: number
  errorCode?: string
  mode: 'lesson' | 'practice' | 'assessment'
  assessmentId?: string
  createdAt: string
}

export interface AssessmentRow {
  id: string
  mode: 'learning' | 'independent'
  status: 'in-progress' | 'complete'
  questionIds: string[]
  index: number
  responses: Record<
    string,
    {
      answer: string
      attempts: number
      correct: boolean | null
      firstCorrect: boolean
      hintsUsed: number
      submitted: boolean
      errorCode?: string
    }
  >
  summary?: StoredSummary
  startedAt: string
  updatedAt: string
  completedAt?: string
}

export interface StoredSummary {
  earned: number
  total: number
  percent: number
  firstAttemptPercent: number
  byCompetency: Record<string, { earned: number; total: number; percent: number }>
  byConcept: Record<string, { earned: number; total: number; percent: number }>
}

export interface ConceptRow {
  id: ConceptId
  visits: number
  updatedAt: string
}

export interface ReflectionRow {
  id: string
  conceptId: ConceptId
  note: string
  confidence: 'not-yet' | 'partly' | 'confident'
  updatedAt: string
}

export interface BookmarkRow {
  id: string
  title: string
  href: string
  createdAt: string
}

export interface PreferenceRow {
  id: 'preferences'
  theme: 'light' | 'dark' | 'system'
  readingMode: 'guided' | 'continuous'
  textScale: number
  reducedMotion: boolean
  reducedComplexity: boolean
  sidebarCollapsed: boolean
  contextPanel: boolean
}

export interface MetaRow {
  id: string
  schemaVersion: number
  lastSectionId?: string
  lastChapterId?: string
  /** Set immediately before a service-worker update reloads the page. */
  updatePreparedAt?: string
}

export interface AssessmentAnswerRecord {
  questionId: string
  answer: string
  correct: boolean | null
  firstCorrect: boolean
  hintsUsed: number
  attempts: number
  misconceptionIds: string[]
}

export interface PersistedAssessmentSummary {
  independentAccuracy: number
  hintAssistedAccuracy: number
  independentCorrect: number
  hintAssistedCorrect: number
  questionCount: number
  earned: number
  total: number
  completedAt: string
}

/** A lesson assessment, stored separately from the Finding the Unknown formal assessment. */
export interface LessonAssessmentRow {
  id: string
  courseId: string
  lessonId: string
  assessmentId: string
  version: number
  status: 'in-progress' | 'complete'
  startedAt: string
  updatedAt: string
  completedAt?: string
  responses: Record<string, AssessmentAnswerRecord>
  latest?: PersistedAssessmentSummary
  best?: PersistedAssessmentSummary
  /** Present for the class-test paper. Absent on earlier lesson assessments. */
  timing?: 'timed' | 'untimed'
}

export class FindingDatabase extends Dexie {
  lessons!: Table<LessonRow, string>
  attempts!: Table<AttemptRow, number>
  assessments!: Table<AssessmentRow, string>
  concepts!: Table<ConceptRow, ConceptId>
  reflections!: Table<ReflectionRow, string>
  bookmarks!: Table<BookmarkRow, string>
  preferences!: Table<PreferenceRow, string>
  meta!: Table<MetaRow, string>
  lessonAssessments!: Table<LessonAssessmentRow, string>

  constructor() {
    super('finding-the-unknown')
    const version1 = {
      lessons: 'id, chapterId, status, updatedAt',
      attempts: '++id, questionId, conceptId, assessmentId, createdAt, mode',
      assessments: 'id, status, updatedAt',
      concepts: 'id, updatedAt',
      reflections: 'id, conceptId, updatedAt',
      bookmarks: 'id, createdAt',
      preferences: 'id',
      meta: 'id',
    }
    this.version(1).stores(version1)
    this.version(2).stores({
      ...version1,
      lessonAssessments: 'id, courseId, lessonId, assessmentId, status, updatedAt',
    })
  }
}

export const db = new FindingDatabase()

export async function ensureSchema(): Promise<void> {
  const current = await db.meta.get('schema')
  if (!current) {
    await db.meta.put({ id: 'schema', schemaVersion: SCHEMA_VERSION })
    return
  }
  if (current.schemaVersion < SCHEMA_VERSION) {
    await db.meta.put({ ...current, schemaVersion: SCHEMA_VERSION })
  }
}
