import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { QuestionCard } from './assessment/QuestionCard.tsx'
import { ConstraintExplorer } from './interactive/explorers.tsx'
import { SumDimensionGraph } from './interactive/geometry.tsx'
import { getQuestion } from '../content/questions.ts'
import { ProgressPage } from '../routes/pages.tsx'
import { useProgress } from '../stores/progress.ts'

describe('interactive controls', () => {
  it('updates the product from the numeric control and restores it on reset', () => {
    render(<ConstraintExplorer />)
    expect(screen.getByText('Product is not 24')).toBeInTheDocument()
    fireEvent.change(screen.getByLabelText('First unknown, a value'), { target: { value: '3' } })
    expect(screen.getByText('Product is 24')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }))
    expect(screen.getByLabelText('First unknown, a value')).toHaveValue(5)
    expect(screen.getByText('Product is not 24')).toBeInTheDocument()
  })

  it('keeps the rectangle graph summary aligned with the width control', () => {
    render(<SumDimensionGraph />)
    expect(screen.getByText(/The selected width is 4.00/)).toBeInTheDocument()
    fireEvent.change(screen.getByLabelText('Width, a value'), { target: { value: '6' } })
    expect(screen.getByText(/The selected width is 6.00/)).toBeInTheDocument()
    fireEvent.change(screen.getByRole('slider', { name: 'Width, a' }), { target: { value: '8' } })
    expect(screen.getByText(/The selected width is 8.00/)).toBeInTheDocument()
  })

  it('hides hints until requested and accepts an equivalent pair from the keyboard', async () => {
    const user = userEvent.setup()
    render(<QuestionCard question={getQuestion('q-p01')} showFeedback />)
    expect(screen.queryByText(/Hint 1:/)).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Hint 1' }))
    expect(screen.getByText(/Hint 1:/)).toBeInTheDocument()
    const answer = screen.getByLabelText('Your answer')
    fireEvent.change(answer, { target: { value: '1 and 2' } })
    answer.focus()
    await user.tab()
    expect(screen.getByRole('button', { name: 'Check answer' })).toHaveFocus()
    await user.keyboard('{Enter}')
    expect(screen.getByRole('status')).not.toHaveTextContent(/satisfies both/i)
    fireEvent.change(answer, { target: { value: '8 and 3' } })
    await user.click(screen.getByRole('button', { name: 'Check answer' }))
    expect(screen.getByRole('status')).toHaveTextContent(/satisfies both/i)
  })

  it('accepts an equivalent factorisation', async () => {
    const user = userEvent.setup()
    render(<QuestionCard question={getQuestion('q-alg-01')} showFeedback />)
    fireEvent.change(screen.getByLabelText('Your answer'), { target: { value: '(x + 8)(x + 3)' } })
    await user.click(screen.getByRole('button', { name: 'Check answer' }))
    expect(screen.getByRole('status')).toHaveTextContent(/fully factorised/i)
  })

  it('shows completed sections on the progress page', () => {
    useProgress.setState({
      ready: true,
      lessons: {
        'known-unknown': { id: 'known-unknown', chapterId: 'nature', status: 'completed', updatedAt: '2026-01-01T00:00:00.000Z' },
      },
      attempts: [],
      reflections: {},
    })
    render(<ProgressPage />)
    expect(screen.getByText(/1 of/)).toBeInTheDocument()
    expect(screen.getByText('Simultaneous constraints').parentElement).toHaveTextContent('introduced')
  })
})
