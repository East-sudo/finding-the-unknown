import { describe, expect, it } from 'vitest'
import { course } from './course.ts'
import { FINAL_ASSESSMENT_IDS, questionById, questions } from './questions.ts'
import { modelCatalog } from '../components/interactive/registry.tsx'
import { canonicalIntegerFactor } from '../engine/quadratic/factorise.ts'
import { solveSumProduct } from '../engine/quadratic/sumProduct.ts'
import { Rational } from '../engine/arithmetic/rational.ts'
import { gradeQuestion } from '../engine/assessment/grade.ts'
import { summariseScore } from '../engine/assessment/scoring.ts'

describe('course content', () => {
  it('contains twelve chapters, twenty-two models and at least one hundred questions', () => {
    expect(course.chapters).toHaveLength(12)
    expect(modelCatalog).toHaveLength(22)
    expect(new Set(modelCatalog.map((model) => model.id)).size).toBe(22)
    expect(questions.length).toBeGreaterThanOrEqual(100)
    expect(new Set(questions.map((question) => question.id)).size).toBe(questions.length)
  })

  it('only links questions and models that exist', () => {
    for (const chapter of course.chapters) {
      for (const section of chapter.sections) {
        for (const block of section.blocks) {
          if (block.type === 'question') expect(questionById.has(block.id), block.id).toBe(true)
          if (block.type === 'model') expect(modelCatalog.some((model) => model.id === block.model), block.model).toBe(true)
        }
      }
    }
  })

  it('builds a 32-question assessment from real items', () => {
    expect(FINAL_ASSESSMENT_IDS).toHaveLength(32)
    const items = FINAL_ASSESSMENT_IDS.map((id) => {
      const question = questionById.get(id)
      expect(question, id).toBeTruthy()
      return {
        id,
        correct: true,
        firstCorrect: true,
        hintsUsed: 0,
        marks: question?.marks ?? 1,
        concept: question?.concept ?? 'constraints',
        competency: question?.competency ?? 'fluency',
      }
    })
    expect(summariseScore(items).percent).toBe(100)
  })

  it('accepts the constructed answers of integer pair questions and complete factorisations', () => {
    for (const question of questions) {
      if (question.format === 'pair' && question.pair) {
        const solution = solveSumProduct(Rational.parseDecimal(question.pair.sum), Rational.parseDecimal(question.pair.product))
        if (!solution.larger.isInteger() || !solution.smaller.isInteger()) continue
        const answer = `${solution.larger.toLatex()} and ${solution.smaller.toLatex()}`
        expect(gradeQuestion(question, answer).correct, question.id).toBe(true)
        expect(gradeQuestion(question, `${solution.smaller.toLatex()}, ${solution.larger.toLatex()}`).correct, `${question.id} reversed`).toBe(true)
      }
      if (question.format === 'expression' && question.expression?.mode === 'factorised-integer') {
        const canonical = canonicalIntegerFactor(question.expression.target)
        if (!canonical) continue
        expect(gradeQuestion(question, canonical).correct, question.id).toBe(true)
      }
    }
    const irrational = questionById.get('q-p11')
    expect(irrational).toBeTruthy()
    if (irrational) {
      expect(gradeQuestion(irrational, '(7+sqrt(5))/2 and (7-sqrt(5))/2').correct).toBe(true)
    }
  })
})
