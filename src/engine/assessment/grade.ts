import { evaluateInput } from '../symbolic/expression.ts'
import { Rational } from '../arithmetic/rational.ts'
import type { Question } from '../../types/question.ts'
import { diagnoseExpression, diagnoseNumberPair, type AnswerDiagnosis } from '../validation/answers.ts'

export function gradeQuestion(question: Question, answer: string): AnswerDiagnosis {
  const cleaned = answer.trim()
  if (!cleaned) return { correct: false, code: 'invalid-input', message: 'Enter an answer before checking.' }
  if (question.format === 'pair' && question.pair) {
    return diagnoseNumberPair(cleaned, Rational.parseDecimal(question.pair.sum), Rational.parseDecimal(question.pair.product))
  }
  if (question.format === 'numeric' && question.numeric) {
    try {
      const given = evaluateInput(cleaned)
      const expected = evaluateInput(question.numeric.exact)
      return given.eq(expected)
        ? { correct: true, code: 'correct', message: 'The value is exact.' }
        : { correct: false, code: 'incorrect', message: 'That value does not match the exact result.' }
    } catch (error) {
      return { correct: false, code: 'invalid-input', message: error instanceof Error ? error.message : 'The value could not be read.' }
    }
  }
  if (question.format === 'expression' && question.expression) {
    return diagnoseExpression(cleaned, question.expression.target, question.expression.mode)
  }
  if (question.format === 'choice') {
    const correct = question.correctChoiceIds?.[0]
    return cleaned === correct
      ? { correct: true, code: 'correct', message: 'The selected statement fits the mathematics.' }
      : { correct: false, code: 'incorrect', message: 'That statement does not fit. Use a hint or compare it with the relationship in the question.' }
  }
  if (question.format === 'multi' || question.format === 'error') {
    const given = new Set(splitIds(cleaned))
    const expected = new Set(question.format === 'multi' ? question.correctChoiceIds ?? [] : question.correctErrorIds ?? [])
    const same = given.size === expected.size && [...given].every((id) => expected.has(id))
    return same
      ? { correct: true, code: 'correct', message: 'The selection matches.' }
      : { correct: false, code: 'incorrect', message: 'The selection is missing an item or includes one that does not belong.' }
  }
  if (question.format === 'order') {
    const given = splitIds(cleaned)
    const expected = question.correctOrder ?? []
    const same = given.length === expected.length && given.every((id, index) => id === expected[index])
    return same
      ? { correct: true, code: 'correct', message: 'The order follows the derivation.' }
      : { correct: false, code: 'incorrect', message: 'The order does not follow the derivation. Check which statement must come first.' }
  }
  if (question.format === 'steps' && question.steps) {
    const parts = cleaned.split('|').map((part) => part.trim())
    if (parts.length !== question.steps.length) {
      return { correct: false, code: 'invalid-input', message: `Separate the ${question.steps.length} step answers with a vertical bar.` }
    }
    for (let index = 0; index < question.steps.length; index += 1) {
      const step = question.steps[index]
      const part = parts[index] ?? ''
      if (!step) continue
      const diagnosis = gradeQuestion({ ...question, format: step.kind, numeric: step.kind === 'numeric' ? { exact: step.answer } : undefined, pair: undefined, expression: step.kind === 'expression' ? { target: step.answer, mode: 'equivalent' } : undefined }, part)
      if (step.kind === 'pair') {
        const [sum, product] = step.answer.split('|')
        const pair = diagnoseNumberPair(part, Rational.parseDecimal(sum ?? '0'), Rational.parseDecimal(product ?? '0'))
        if (!pair.correct) return { correct: false, code: pair.code, message: `Step ${index + 1}: ${pair.message}` }
      } else if (!diagnosis.correct) {
        return { correct: false, code: diagnosis.code, message: `Step ${index + 1}: ${diagnosis.message}` }
      }
    }
    return { correct: true, code: 'correct', message: 'Every step checks.' }
  }
  if (question.format === 'reasoning') {
    return { correct: false, code: 'incorrect', message: 'Compare your explanation with the model and the rubric. This response is not auto-marked.' }
  }
  return { correct: false, code: 'incorrect', message: 'This answer could not be checked.' }
}

function splitIds(answer: string): string[] {
  return answer.split(/[|,]/).map((part) => part.trim()).filter(Boolean)
}
