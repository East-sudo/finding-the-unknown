import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router'
import { describe, expect, it } from 'vitest'
import { CrashUnitPage } from '../../components/crash/CrashCourse.tsx'
import { HomePage } from '../../routes/pages.tsx'
import { modelCatalog } from '../../components/interactive/registry.tsx'
import { validateCurriculum } from '../../curriculum/validate.ts'
import { questionById } from '../questions.ts'
import { gradeQuestion } from '../../engine/assessment/grade.ts'
import { canonicalIntegerFactor } from '../../engine/quadratic/factorise.ts'
import { solveSumProduct } from '../../engine/quadratic/sumProduct.ts'
import { Rational } from '../../engine/arithmetic/rational.ts'
import { SCHEMA_VERSION, db, type AttemptRow } from '../../persistence/db.ts'
import { lessonAssessmentKey } from '../../persistence/lessonAssessment.ts'
import { useProgress } from '../../stores/progress.ts'
import { CRASH_COURSE_ID, CRASH_TEST_ASSESSMENT, CRASH_TEST_LESSON, crashUnits } from './course.ts'
import { activeGaps, diagnosticFocus } from './feedback.ts'
import {
  COMPREHENSION_IDS,
  DIAGNOSTIC_IDS,
  FOLLOW_UP_OF,
  RAPID_IDS,
  RETRIEVAL_IDS,
  SIMULATED_IDS,
  crashQuestionById,
  crashQuestions,
  getCrashQuestion,
} from './questions.ts'

describe('class test crash course', () => {
  it('keeps the module separate, graded and registered', () => {
    expect(validateCurriculum().errors).toEqual([])
    expect(crashUnits).toHaveLength(12)
    expect(DIAGNOSTIC_IDS).toHaveLength(6)
    expect(COMPREHENSION_IDS).toHaveLength(8)
    expect(RETRIEVAL_IDS).toHaveLength(6)
    expect(SIMULATED_IDS).toHaveLength(12)
    expect(RAPID_IDS).toHaveLength(6)
    expect(new Set(crashQuestions.map((question) => question.id)).size).toBe(crashQuestions.length)
    for (const question of crashQuestions) {
      expect(questionById.has(question.id), question.id).toBe(false)
      expect(question.hints).toHaveLength(4)
      expect(question.solution.trim().length).toBeGreaterThan(0)
    }
    for (const id of SIMULATED_IDS) {
      expect(crashQuestionById.has(FOLLOW_UP_OF[id] ?? '')).toBe(true)
    }
    for (const unit of crashUnits) {
      for (const block of unit.section?.blocks ?? []) {
        if (block.type === 'question') expect(crashQuestionById.has(block.id), block.id).toBe(true)
        if (block.type === 'model') expect(modelCatalog.some((model) => model.id === block.model), block.model).toBe(true)
      }
    }
  })

  it('accepts constructed pair, factorisation and expanded answers', () => {
    for (const question of crashQuestions) {
      if (question.format === 'pair' && question.pair) {
        const solution = solveSumProduct(Rational.parseDecimal(question.pair.sum), Rational.parseDecimal(question.pair.product))
        const answer = `${solution.larger.toLatex()} and ${solution.smaller.toLatex()}`
        expect(gradeQuestion(question, answer).correct, question.id).toBe(true)
      }
      if (question.format === 'expression' && question.expression?.mode === 'factorised-integer') {
        const canonical = canonicalIntegerFactor(question.expression.target)
        expect(canonical, question.id).toBeTruthy()
        expect(gradeQuestion(question, canonical ?? '').correct, question.id).toBe(true)
      }
      if (question.format === 'expression' && question.expression?.mode === 'expanded') {
        expect(gradeQuestion(question, question.expression.target).correct, question.id).toBe(true)
      }
    }
    const expansion = getCrashQuestion('ct-d4')
    expect(gradeQuestion(expansion, '(x+3)(x+5)').code).toBe('factorised-not-expanded')
    expect(gradeQuestion(getCrashQuestion('ct-s1'), 'both-negative').correct).toBe(true)
    expect(gradeQuestion(getCrashQuestion('ct-e12'), 'product').correct).toBe(true)
    expect(gradeQuestion(getCrashQuestion('ct-e12f'), 'product|sum').correct).toBe(true)
  })

  it('recommends revision from the diagnostic and clears a gap after a later success', () => {
    const wrongSign = attempt('ct-d3', false, 'incorrect-sign-relationship')
    const plan = diagnosticFocus([wrongSign])
    expect(plan.focus.map((item) => item.unitId)).toContain('signs')
    expect(activeGaps([wrongSign])).toEqual(['signs'])
    expect(activeGaps([wrongSign, attempt('ct-s3', true)])).toEqual([])
  })

  it('does not move the main course resume point when a crash unit is opened', async () => {
    await db.meta.put({ id: 'schema', schemaVersion: SCHEMA_VERSION, lastChapterId: 'nature', lastSectionId: 'known-unknown' })
    await useProgress.getState().visitSection('class-test-crash', 'crash-diagnostic', { trackResume: false })
    expect((await db.meta.get('schema'))?.lastChapterId).toBe('nature')
    expect((await db.meta.get('schema'))?.lastSectionId).toBe('known-unknown')
    expect((await db.lessons.get('known-unknown'))).toBeUndefined()
    expect((await db.lessons.get('crash-diagnostic'))?.chapterId).toBe('class-test-crash')
    await db.lessons.delete('crash-diagnostic')
  })

  it('shows the crash course on the home page without revealing the challenge pair', () => {
    useProgress.setState({ lessons: {}, attempts: [], reflections: {}, lessonAssessments: {} })
    render(<MemoryRouter><HomePage /></MemoryRouter>)
    expect(screen.getByRole('heading', { name: 'Finding the Unknown — Class Test Crash Course' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Open the crash course' })).toHaveAttribute('href', '/crash')
    const challenge = screen.getByRole('region', { name: 'The central challenge' })
    expect(challenge).not.toHaveTextContent('8 and 3')
    expect(challenge).not.toHaveTextContent('3 and 8')
  })

  it('checks a factor-pair answer inside the crash course', async () => {
    const user = userEvent.setup()
    useProgress.setState({ lessons: {}, attempts: [], reflections: {}, lessonAssessments: {} })
    render(
      <MemoryRouter initialEntries={['/crash/factor-pairs']}>
        <Routes>
          <Route path="/crash/:unitId" element={<CrashUnitPage />} />
        </Routes>
      </MemoryRouter>,
    )
    expect(screen.getByRole('heading', { level: 1, name: 'Unit 2 — Finding factor pairs' })).toBeInTheDocument()
    const card = screen.getByRole('heading', { level: 3, name: /multiply to 36 and add to 13/ }).closest('article')
    expect(card).toBeTruthy()
    if (!card) return
    await user.type(card.querySelector('input') as HTMLInputElement, '9 and 4')
    await user.click(screen.getAllByRole('button', { name: 'Check answer' }).find((button) => card.contains(button)) as HTMLButtonElement)
    expect(card).toHaveTextContent(/satisfies both/i)
  })

  it('keeps hints off the simulated paper', async () => {
    const user = userEvent.setup()
    useProgress.setState({ lessons: {}, attempts: [], reflections: {}, lessonAssessments: {} })
    render(
      <MemoryRouter initialEntries={['/crash/test']}>
        <Routes>
          <Route path="/crash/:unitId" element={<CrashUnitPage />} />
        </Routes>
      </MemoryRouter>,
    )
    await user.click(screen.getByRole('button', { name: 'Start untimed' }))
    expect(await screen.findAllByRole('button', { name: 'Record answer' })).toHaveLength(12)
    expect(screen.queryByRole('button', { name: /Hint/ })).not.toBeInTheDocument()
    await db.lessonAssessments.delete(lessonAssessmentKey(CRASH_COURSE_ID, CRASH_TEST_LESSON, CRASH_TEST_ASSESSMENT))
  })
})

function attempt(questionId: string, correct: boolean, errorCode?: string): AttemptRow {
  const question = getCrashQuestion(questionId)
  return {
    questionId,
    conceptId: question.concept,
    competency: question.competency,
    difficulty: question.difficulty,
    correct,
    firstCorrect: correct,
    hintsUsed: 0,
    errorCode,
    mode: 'lesson',
    createdAt: new Date().toISOString(),
  }
}
