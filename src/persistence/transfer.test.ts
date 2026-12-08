import { describe, expect, it } from 'vitest'
import { db, ensureSchema } from './db.ts'
import { blankLessonAssessment, finishAssessment, withAnswer } from './lessonAssessment.ts'
import { exportProgress, importProgress, resetProgress } from './transfer.ts'

describe('progress transfer', () => {
  it('exports, resets and imports a lesson record, and rejects a foreign file', async () => {
    await db.lessons.clear()
    await db.lessons.put({ id: 'known-unknown', chapterId: 'nature', status: 'completed', updatedAt: '2026-01-01T00:00:00.000Z' })
    const exported = await exportProgress()
    await resetProgress()
    expect(await db.lessons.count()).toBe(0)
    await importProgress(exported)
    expect((await db.lessons.get('known-unknown'))?.status).toBe('completed')
    await expect(importProgress({ app: 'other' })).rejects.toThrow(/Finding the Unknown/)
  })

  it('keeps a schema 1 lesson and restores a finished lesson assessment', async () => {
    await db.lessons.clear()
    await db.lessonAssessments.clear()
    await importProgress({
      app: 'finding-the-unknown',
      schemaVersion: 1,
      exportedAt: '2026-01-01T00:00:00.000Z',
      lessons: [{ id: 'known-unknown', chapterId: 'nature', status: 'completed', updatedAt: '2026-01-01T00:00:00.000Z' }],
      attempts: [],
      assessments: [],
      concepts: [],
      reflections: [],
      bookmarks: [],
      preferences: null,
      meta: [{ id: 'schema', schemaVersion: 1 }],
    })
    expect((await db.lessons.get('known-unknown'))?.status).toBe('completed')
    expect((await db.meta.get('schema'))?.schemaVersion).toBe(2)
    const questions = [
      { id: 'ua1-a1', marks: 1 },
      { id: 'ua1-a2', marks: 1 },
    ]
    const started = withAnswer(
      blankLessonAssessment({
        courseId: 'understanding-algebra',
        lessonId: 'hidden-structure',
        assessmentId: 'lesson-assessment',
        version: 1,
        now: '2026-12-08T00:00:00.000Z',
      }),
      { questionId: 'ua1-a1', answer: '4', correct: true, hintsUsed: 0, attempts: 1, firstAttempt: true, misconceptionIds: [] },
      '2026-12-08T00:01:00.000Z',
    )
    expect(started.status).toBe('in-progress')
    const answered = withAnswer(
      started,
      { questionId: 'ua1-a2', answer: 'no', correct: false, hintsUsed: 2, attempts: 1, firstAttempt: false, misconceptionIds: ['not-equivalent'] },
      '2026-12-08T00:02:00.000Z',
    )
    const finished = finishAssessment(answered, questions, '2026-12-08T00:03:00.000Z')
    expect(finished.status).toBe('complete')
    expect(finished.latest?.independentCorrect).toBe(1)
    expect(finished.latest?.hintAssistedCorrect).toBe(1)
    expect(finished.responses['ua1-a2']?.misconceptionIds).toEqual(['not-equivalent'])
    await db.lessonAssessments.put(finished)
    const exported = await exportProgress()
    await resetProgress()
    expect(await db.lessonAssessments.count()).toBe(0)
    await importProgress(exported)
    const restored = await db.lessonAssessments.get(finished.id)
    expect(restored?.status).toBe('complete')
    expect(restored?.best?.independentCorrect).toBe(1)
    expect(restored?.latest?.hintAssistedAccuracy).toBe(0.5)
    expect((await db.lessons.get('known-unknown'))?.status).toBe('completed')
    await db.meta.put({ id: 'schema', schemaVersion: 1, lastChapterId: 'nature' })
    await ensureSchema()
    expect((await db.meta.get('schema'))?.schemaVersion).toBe(2)
    expect((await db.meta.get('schema'))?.lastChapterId).toBe('nature')
    expect((await db.lessons.get('known-unknown'))?.status).toBe('completed')
  })
})
