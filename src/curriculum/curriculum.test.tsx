import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { MemoryRouter } from 'react-router'
import { gradeQuestion } from '../engine/assessment/grade.ts'
import { gcd } from '../engine/arithmetic/integer.ts'
import { QuestionCard } from '../components/assessment/QuestionCard.tsx'
import { validateCurriculum } from './validate.ts'
import { courseRegistry } from './registry.ts'
import { CommonFactorExplorer, DistributiveRectangle } from './understanding-algebra/activities.tsx'
import { AlgebraHome } from './understanding-algebra/LessonPage.tsx'
import { lessonQuestion } from './understanding-algebra/questions.ts'
import { db } from '../persistence/db.ts'
import { useProgress } from '../stores/progress.ts'

describe('Understanding Algebra registration', () => {
  it('keeps both courses and validates Lesson 1 against the authoring minimums', () => {
    const result = validateCurriculum()
    expect(result.errors).toEqual([])
    expect(result.ok).toBe(true)
    const algebra = courseRegistry.find((entry) => entry.course.id === 'understanding-algebra')
    const finding = courseRegistry.find((entry) => entry.course.id === 'finding-the-unknown')
    expect(finding?.lessons).toHaveLength(12)
    expect(algebra?.lessons).toHaveLength(7)
    expect(algebra?.lessons.filter((lesson) => lesson.available).map((lesson) => lesson.id)).toEqual([
      'hidden-structure',
      'thinking-backwards',
      'seeing-algebra',
      'understanding-quadratics',
      'negative-numbers',
      'advanced-factorisation',
      'synthesis',
    ])
    expect(Object.keys(algebra?.implemented ?? {})).toHaveLength(7)
  })

  it('accepts a complete common-factor extraction and rejects an incomplete one', () => {
    const question = lessonQuestion('ua1-g5')
    expect(gradeQuestion(question, '6(x+2)').correct).toBe(true)
    expect(gradeQuestion(question, '(x+2)6').correct).toBe(true)
    expect(gradeQuestion(question, '2(3x+6)').correct).toBe(false)
    expect(gradeQuestion(question, '6x+12').correct).toBe(false)
    expect(gcd(12n, 18n)).toBe(6n)
  })

  it('hides hints until they are requested', async () => {
    const user = userEvent.setup()
    render(<QuestionCard question={lessonQuestion('ua1-g1')} showFeedback />)
    expect(screen.queryByText(/Hint 1:/)).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Hint 1' }))
    expect(screen.getByText(/Hint 1:/)).toBeInTheDocument()
  })

  it('updates the distributive calculation and the common-factor prediction', async () => {
    const user = userEvent.setup()
    const { unmount } = render(<DistributiveRectangle />)
    expect(screen.getByText(/The grouped form and the expanded form are equal/)).toBeInTheDocument()
    fireEvent.change(screen.getByLabelText('Second part, c value'), { target: { value: '6' } })
    expect(screen.getByLabelText('Rectangle of height 3 split into widths 4 and 6')).toBeInTheDocument()
    unmount()
    render(<CommonFactorExplorer />)
    expect(screen.getByText(/Highest common factor, calculated with the Euclidean algorithm: 6/)).toBeInTheDocument()
    fireEvent.change(screen.getByLabelText('Predicted highest common factor'), { target: { value: '2' } })
    await user.click(screen.getByRole('button', { name: 'Check prediction' }))
    expect(screen.getByRole('status')).toHaveTextContent('The highest common factor is 6.')
  })

  it('lists all seven lessons as open', () => {
    render(<MemoryRouter><AlgebraHome /></MemoryRouter>)
    expect(screen.getByRole('heading', { name: 'Understanding Algebra' })).toBeInTheDocument()
    const links = screen.getAllByRole('link', { name: 'Open lesson' })
    expect(links).toHaveLength(7)
    expect(links[0]).toHaveAttribute('href', '/algebra/lessons/hidden-structure')
    expect(links[1]).toHaveAttribute('href', '/algebra/lessons/thinking-backwards')
    expect(screen.queryByText(/Unavailable until this lesson is implemented/)).not.toBeInTheDocument()
  })

  it('records Lesson 1 progress without replacing a Finding the Unknown section', async () => {
    await db.lessons.put({ id: 'known-unknown', chapterId: 'nature', status: 'completed', updatedAt: '2026-12-08T00:00:00.000Z' })
    await useProgress.getState().visitSection('understanding-algebra', 'hidden-structure')
    await useProgress.getState().completeSection('understanding-algebra', 'discovering')
    await useProgress.getState().recordAttempt({
      questionId: 'ua1-g1',
      conceptId: 'factor-pairs',
      competency: 'fluency',
      difficulty: 'gcse',
      correct: true,
      firstCorrect: true,
      hintsUsed: 0,
      mode: 'lesson',
    })
    expect((await db.lessons.get('discovering'))?.chapterId).toBe('understanding-algebra')
    expect((await db.lessons.get('hidden-structure'))?.chapterId).toBe('understanding-algebra')
    expect((await db.lessons.get('known-unknown'))?.status).toBe('completed')
    expect(await db.attempts.where('questionId').equals('ua1-g1').count()).toBe(1)
    await db.lessons.bulkDelete(['known-unknown', 'hidden-structure', 'discovering'])
    await db.attempts.where('questionId').equals('ua1-g1').delete()
  })
})
