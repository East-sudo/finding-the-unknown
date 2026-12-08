import { describe, expect, it } from 'vitest'
import { gradeQuestion } from '../engine/assessment/grade.ts'
import { courseRegistry } from './registry.ts'
import { cumulativeQuestions } from './understanding-algebra/cumulative.ts'
import type { Question } from '../types/question.ts'

function expectedAnswer(question: Question): string | undefined {
  if (question.format === 'reasoning') return undefined
  if (question.format === 'choice') return question.correctChoiceIds?.[0]
  if (question.format === 'numeric') return question.numeric?.exact
  if (question.format === 'expression') {
    const line = question.solution.split('\n')[0] ?? ''
    const side = line.includes('=') ? (line.split('=').at(-1) ?? line) : line
    return side.replace(/\.$/, '').trim()
  }
  return undefined
}

describe('Understanding Algebra lessons 2 to 7', () => {
  const algebra = courseRegistry.find((entry) => entry.course.id === 'understanding-algebra')
  const modules = Object.values(algebra?.implemented ?? {})

  it('registers seven implemented lessons on their routes', () => {
    expect(modules.map((lesson) => lesson.meta.id)).toEqual([
      'hidden-structure',
      'thinking-backwards',
      'seeing-algebra',
      'understanding-quadratics',
      'negative-numbers',
      'advanced-factorisation',
      'synthesis',
    ])
    for (const lesson of modules) {
      expect(lesson.meta.available).toBe(true)
      expect(lesson.activities.length).toBeGreaterThanOrEqual(6)
      expect(lesson.examples.length).toBeGreaterThanOrEqual(5)
    }
  })

  it('grades every authored markable answer, including the cumulative assessment', () => {
    const questions = [...modules.flatMap((lesson) => lesson.questions), ...cumulativeQuestions]
    const failures: string[] = []
    for (const question of questions) {
      const answer = expectedAnswer(question)
      if (answer === undefined) continue
      const result = gradeQuestion(question, answer)
      if (!result.correct) failures.push(`${question.id}: ${result.message} for ${answer}`)
    }
    expect(failures).toEqual([])
    expect(cumulativeQuestions).toHaveLength(42)
  })
})
