import { useState } from 'react'
import { gradeQuestion } from '../../engine/assessment/grade.ts'
import type { Question } from '../../types/question.ts'
import { Button } from '../common/Controls.tsx'
import { RichText } from '../mathematics/MathText.tsx'

export function QuestionCard({
  question,
  showFeedback,
  onResult,
  onHint,
  initial,
  allowHints = true,
  allowSolution = true,
  checkLabel = 'Check answer',
}: {
  question: Question
  showFeedback: boolean
  onResult?: (result: { answer: string; correct: boolean; hintsUsed: number; attempts: number; errorCode?: string; firstAttempt: boolean }) => void
  onHint?: (hintsUsed: number) => void
  initial?: { answer: string; hintsUsed: number; attempts: number; correct: boolean | null }
  allowHints?: boolean
  allowSolution?: boolean
  checkLabel?: string
}) {
  const [answer, setAnswer] = useState(initial?.answer ?? '')
  const [selected, setSelected] = useState<string[]>(initial?.answer ? initial.answer.split('|').filter(Boolean) : [])
  const [order, setOrder] = useState(question.order?.map((item) => item.id) ?? [])
  const [hintsUsed, setHintsUsed] = useState(initial?.hintsUsed ?? 0)
  const [attempts, setAttempts] = useState(initial?.attempts ?? 0)
  const [message, setMessage] = useState(initial && initial.attempts > 0 ? (showFeedback && initial.correct !== null ? (initial.correct ? 'Saved result: the last submitted answer was correct.' : 'Saved result: the last submitted answer was not correct.') : 'Answer recorded.') : '')
  const [correct, setCorrect] = useState<boolean | null>(initial?.correct ?? null)
  const [showSolution, setShowSolution] = useState(false)

  const submitValue = () => {
    if (question.format === 'choice') return selected[0] ?? ''
    if (question.format === 'multi' || question.format === 'error') return selected.join('|')
    if (question.format === 'order') return order.join('|')
    return answer
  }

  const check = () => {
    const value = submitValue()
    const diagnosis = gradeQuestion(question, value)
    const nextAttempts = attempts + 1
    setAttempts(nextAttempts)
    setCorrect(diagnosis.correct)
    setMessage(showFeedback ? diagnosis.message : 'Answer recorded.')
    onResult?.({
      answer: value,
      correct: diagnosis.correct,
      hintsUsed,
      attempts: nextAttempts,
      errorCode: diagnosis.correct ? undefined : diagnosis.code,
      firstAttempt: nextAttempts === 1 && diagnosis.correct,
    })
  }

  return (
    <article className="space-y-4 rounded-2xl border border-line bg-elevated p-4">
      <h3 className="text-lg font-semibold">
        <RichText text={question.prompt} />
      </h3>
      {question.format === 'choice' ? (
        <div className="space-y-2" role="radiogroup" aria-label="Answer choices">
          {question.choices?.map((choice) => (
            <label key={choice.id} className="flex min-h-11 items-start gap-2">
              <input type="radio" name={question.id} checked={selected[0] === choice.id} onChange={() => setSelected([choice.id])} />
              <RichText text={choice.text} />
            </label>
          ))}
        </div>
      ) : null}
      {question.format === 'multi' || question.format === 'error' ? (
        <div className="space-y-2">
          {(question.format === 'multi' ? question.choices : question.errorOptions)?.map((choice) => (
            <label key={choice.id} className="flex min-h-11 items-start gap-2">
              <input
                type="checkbox"
                checked={selected.includes(choice.id)}
                onChange={() => setSelected((current) => current.includes(choice.id) ? current.filter((id) => id !== choice.id) : [...current, choice.id])}
              />
              <RichText text={choice.text} />
            </label>
          ))}
        </div>
      ) : null}
      {question.format === 'order' ? (
        <ol className="space-y-2">
          {order.map((id, index) => {
            const item = question.order?.find((entry) => entry.id === id)
            return (
              <li key={id} className="flex flex-wrap items-center gap-2">
                <span>{index + 1}. {item?.text}</span>
                <Button variant="secondary" onClick={() => move(index, -1)}>Move up</Button>
                <Button variant="secondary" onClick={() => move(index, 1)}>Move down</Button>
              </li>
            )
          })}
        </ol>
      ) : null}
      {question.format === 'pair' || question.format === 'numeric' || question.format === 'expression' || question.format === 'steps' ? (
      <>
        <label className="block text-sm font-semibold" htmlFor={`${question.id}-answer`}>
          Your answer
        </label>
        <input
          id={`${question.id}-answer`}
          className="mt-1 min-h-11 w-full rounded-lg border border-line bg-canvas px-3"
          value={answer}
          onChange={(event) => setAnswer(event.target.value)}
          aria-describedby={`${question.id}-help`}
        />
        <span id={`${question.id}-help`} className="mt-1 block text-sm font-normal text-soft">
            {question.format === 'pair' ? 'Enter two numbers separated by “and” or a comma. Order does not matter. sqrt() is allowed.' : null}
            {question.format === 'expression' ? 'Enter a factorised expression such as (x+3)(x+8). Equivalent order is accepted.' : null}
            {question.format === 'steps' ? 'Separate the step answers with a vertical bar.' : null}
            {question.format === 'numeric' ? 'Integers, fractions such as 3/4, and sqrt() are allowed.' : null}
        </span>
      </>
      ) : null}
      {question.format === 'reasoning' ? (
        <div className="space-y-2">
          {question.reasoning?.prompts.map((prompt) => <p key={prompt}>{prompt}</p>)}
          <label className="block text-sm font-semibold">
            Your explanation
            <textarea className="mt-1 min-h-28 w-full rounded-lg border border-line bg-canvas p-3" value={answer} onChange={(event) => setAnswer(event.target.value)} />
          </label>
          <p className="text-sm text-soft">This explanation is not auto-marked. Compare it with the rubric after you have written.</p>
        </div>
      ) : null}
      <div className="flex flex-wrap gap-2">
        {question.format === 'reasoning' ? (
          allowSolution ? <Button variant="secondary" onClick={() => setShowSolution(true)}>Show model and rubric</Button> : null
        ) : (
          <Button onClick={check}>{checkLabel}</Button>
        )}
        {allowHints ? (
          <Button variant="secondary" onClick={() => setHintsUsed((current) => {
            const next = Math.min(4, current + 1)
            if (next !== current) onHint?.(next)
            return next
          })} disabled={hintsUsed >= 4}>
            Hint {Math.min(4, hintsUsed + 1)}
          </Button>
        ) : null}
        {allowSolution && attempts > 0 ? <Button variant="ghost" onClick={() => setShowSolution(true)}>Worked solution</Button> : null}
      </div>
      {allowHints && hintsUsed > 0 ? (
        <div className="space-y-2 rounded-xl bg-muted p-3 text-sm">
          {question.hints.slice(0, hintsUsed).map((hint, index) => <p key={hint}>Hint {index + 1}: {hint}</p>)}
        </div>
      ) : null}
      {showFeedback && message ? (
        <p role="status" className={correct ? 'text-success' : 'text-danger'}>{message}</p>
      ) : null}
      {showFeedback && correct === false && question.followUp ? <p>A similar question: {question.followUp}</p> : null}
      {allowSolution && showSolution ? (
        <div className="space-y-2 rounded-xl border border-line p-3">
          <p>{question.solution}</p>
          {question.reasoning ? <ul className="list-disc pl-5">{question.reasoning.rubric.map((item) => <li key={item}>{item}</li>)}</ul> : null}
        </div>
      ) : null}
    </article>
  )

  function move(index: number, direction: number) {
    const next = index + direction
    if (next < 0 || next >= order.length) return
    const copy = order.slice()
    const current = copy[index]
    const swapped = copy[next]
    if (!current || !swapped) return
    copy[index] = swapped
    copy[next] = current
    setOrder(copy)
  }
}
