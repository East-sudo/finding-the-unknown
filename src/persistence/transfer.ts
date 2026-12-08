import { SCHEMA_VERSION, db, type LessonAssessmentRow, type PreferenceRow } from './db.ts'

export interface ProgressExport {
  app: 'finding-the-unknown'
  schemaVersion: number
  exportedAt: string
  lessons: unknown[]
  attempts: unknown[]
  assessments: unknown[]
  concepts: unknown[]
  reflections: unknown[]
  bookmarks: unknown[]
  preferences: PreferenceRow | null
  meta: unknown[]
  lessonAssessments: LessonAssessmentRow[]
}

const MAX_NOTE = 8000
const MAX_ITEMS = 20000

export async function exportProgress(): Promise<ProgressExport> {
  const [lessons, attempts, assessments, concepts, reflections, bookmarks, preferences, meta, lessonAssessments] = await Promise.all([
    db.lessons.toArray(),
    db.attempts.toArray(),
    db.assessments.toArray(),
    db.concepts.toArray(),
    db.reflections.toArray(),
    db.bookmarks.toArray(),
    db.preferences.get('preferences'),
    db.meta.toArray(),
    db.lessonAssessments.toArray(),
  ])
  return {
    app: 'finding-the-unknown',
    schemaVersion: SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    lessons,
    attempts,
    assessments,
    concepts,
    reflections,
    bookmarks,
    preferences: preferences ?? null,
    meta,
    lessonAssessments,
  }
}

export async function importProgress(payload: unknown): Promise<void> {
  const data = validateExport(payload)
  await db.transaction(
    'rw',
    [db.lessons, db.attempts, db.assessments, db.concepts, db.reflections, db.bookmarks, db.preferences, db.meta, db.lessonAssessments],
    async () => {
      await Promise.all([
        db.lessons.clear(),
        db.attempts.clear(),
        db.assessments.clear(),
        db.concepts.clear(),
        db.reflections.clear(),
        db.bookmarks.clear(),
        db.preferences.clear(),
        db.meta.clear(),
        db.lessonAssessments.clear(),
      ])
      await db.lessons.bulkPut(data.lessons as never[])
      await db.attempts.bulkAdd(data.attempts.map((row) => ({ ...(row as object), id: undefined })) as never[])
      await db.assessments.bulkPut(data.assessments as never[])
      await db.concepts.bulkPut(data.concepts as never[])
      await db.reflections.bulkPut(data.reflections as never[])
      await db.bookmarks.bulkPut(data.bookmarks as never[])
      if (data.preferences) await db.preferences.put(data.preferences)
      await db.meta.bulkPut(data.meta as never[])
      await db.lessonAssessments.bulkPut(data.lessonAssessments)
      await db.meta.put({ id: 'schema', schemaVersion: SCHEMA_VERSION })
    },
  )
}

export async function resetProgress(): Promise<void> {
  await Promise.all([
    db.lessons.clear(),
    db.attempts.clear(),
    db.assessments.clear(),
    db.concepts.clear(),
    db.reflections.clear(),
    db.bookmarks.clear(),
    db.lessonAssessments.clear(),
  ])
  const meta = await db.meta.get('schema')
  await db.meta.put({ id: 'schema', schemaVersion: SCHEMA_VERSION, lastChapterId: undefined, lastSectionId: undefined })
  if (meta) await db.meta.put({ ...meta, lastChapterId: undefined, lastSectionId: undefined, schemaVersion: SCHEMA_VERSION })
}

function validateExport(payload: unknown): ProgressExport {
  if (!payload || typeof payload !== 'object') throw new Error('The file is not a progress export.')
  const data = payload as Partial<ProgressExport>
  if (data.app !== 'finding-the-unknown') throw new Error('This file was not exported from Finding the Unknown.')
  if (data.schemaVersion !== 1 && data.schemaVersion !== SCHEMA_VERSION) {
    throw new Error(`This export uses schema version ${String(data.schemaVersion)}. This application reads versions 1 and ${SCHEMA_VERSION}.`)
  }
  if (!Array.isArray(data.lessonAssessments)) data.lessonAssessments = []
  for (const key of ['lessons', 'attempts', 'assessments', 'concepts', 'reflections', 'bookmarks', 'meta'] as const) {
    if (!Array.isArray(data[key])) throw new Error(`The export is missing a valid ${key} list.`)
    if (data[key].length > MAX_ITEMS) throw new Error('The export is larger than the supported limit.')
  }
  for (const row of data.reflections ?? []) {
    if (!row || typeof row !== 'object' || typeof (row as { note?: unknown }).note !== 'string') {
      throw new Error('A reflection note is not valid.')
    }
    if ((row as { note: string }).note.length > MAX_NOTE) throw new Error('A reflection note is too long.')
  }
  return data as ProgressExport
}
