import type { AssessmentAnswerRecord, LessonAssessmentRow, PersistedAssessmentSummary } from './db.ts'

export function lessonAssessmentKey(courseId: string, lessonId: string, assessmentId: string): string {
  return `${courseId}:${lessonId}:${assessmentId}`
}

export function blankLessonAssessment(input: {
  courseId: string
  lessonId: string
  assessmentId: string
  version: number
  now: string
}): LessonAssessmentRow {
  return {
    id: lessonAssessmentKey(input.courseId, input.lessonId, input.assessmentId),
    courseId: input.courseId,
    lessonId: input.lessonId,
    assessmentId: input.assessmentId,
    version: input.version,
    status: 'in-progress',
    startedAt: input.now,
    updatedAt: input.now,
    responses: {},
  }
}

export function withAnswer(
  record: LessonAssessmentRow,
  answer: Omit<AssessmentAnswerRecord, 'firstCorrect'> & { firstAttempt: boolean },
  now: string,
): LessonAssessmentRow {
  const previous = record.responses[answer.questionId]
  const firstCorrect = previous ? previous.firstCorrect : answer.firstAttempt
  const next: AssessmentAnswerRecord = {
    questionId: answer.questionId,
    answer: answer.answer,
    correct: answer.correct,
    firstCorrect,
    hintsUsed: answer.hintsUsed,
    attempts: answer.attempts,
    misconceptionIds: answer.correct ? [] : answer.misconceptionIds,
  }
  return {
    ...record,
    status: 'in-progress',
    completedAt: undefined,
    updatedAt: now,
    responses: { ...record.responses, [answer.questionId]: next },
  }
}

export function withHint(record: LessonAssessmentRow, questionId: string, hintsUsed: number, now: string): LessonAssessmentRow {
  const previous = record.responses[questionId]
  const next: AssessmentAnswerRecord = previous
    ? { ...previous, hintsUsed }
    : {
        questionId,
        answer: '',
        correct: null,
        firstCorrect: false,
        hintsUsed,
        attempts: 0,
        misconceptionIds: [],
      }
  return {
    ...record,
    updatedAt: now,
    responses: { ...record.responses, [questionId]: next },
  }
}

export function summariseAssessment(
  record: LessonAssessmentRow,
  questions: readonly { id: string; marks: number }[],
  completedAt: string,
): PersistedAssessmentSummary {
  let independentCorrect = 0
  let hintAssistedCorrect = 0
  let earned = 0
  let total = 0
  for (const question of questions) {
    total += question.marks
    const response = record.responses[question.id]
    if (!response) continue
    if (response.correct) {
      hintAssistedCorrect += 1
      earned += question.marks
    }
    if (response.firstCorrect && response.hintsUsed === 0) independentCorrect += 1
  }
  const count = questions.length
  return {
    independentCorrect,
    hintAssistedCorrect,
    questionCount: count,
    independentAccuracy: count === 0 ? 0 : independentCorrect / count,
    hintAssistedAccuracy: count === 0 ? 0 : hintAssistedCorrect / count,
    earned,
    total,
    completedAt,
  }
}

export function finishAssessment(
  record: LessonAssessmentRow,
  questions: readonly { id: string; marks: number }[],
  now: string,
): LessonAssessmentRow {
  const summary = summariseAssessment(record, questions, now)
  const best = !record.best || betterSummary(summary, record.best) ? summary : record.best
  return {
    ...record,
    status: 'complete',
    completedAt: now,
    updatedAt: now,
    latest: summary,
    best,
  }
}

function betterSummary(candidate: PersistedAssessmentSummary, current: PersistedAssessmentSummary): boolean {
  if (candidate.independentCorrect !== current.independentCorrect) {
    return candidate.independentCorrect > current.independentCorrect
  }
  return candidate.hintAssistedCorrect > current.hintAssistedCorrect
}
