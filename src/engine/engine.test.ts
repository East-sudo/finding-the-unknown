import { describe, expect, it } from 'vitest'
import { Exact } from './arithmetic/exact.ts'
import {
  compositeSplits,
  isPrime,
  positiveFactorReport,
  sameParity,
  signedIntegerPairs,
} from './arithmetic/integer.ts'
import { Rational } from './arithmetic/rational.ts'
import { generateSession } from './assessment/generator.ts'
import { masteryFromEvidence, summariseScore } from './assessment/scoring.ts'
import { MathInputError } from './errors.ts'
import { factoriseIntegerQuadratic } from './quadratic/factorise.ts'
import { pairsEqual, solveSumProduct } from './quadratic/sumProduct.ts'
import { evaluateInput } from './symbolic/expression.ts'
import { polynomialsEquivalent } from './symbolic/polynomial.ts'
import { diagnoseExpression, diagnoseNumberPair } from './validation/answers.ts'

function rat(n: bigint | number, d: bigint | number = 1): Rational {
  return new Rational(BigInt(n), BigInt(d))
}

describe('sum and product', () => {
  const cases: [string, string, string, string, string][] = [
    ['11', '24', '8', '3', 'integer'],
    ['-13', '36', '-4', '-9', 'integer'],
    ['5', '-24', '8', '-3', 'integer'],
    ['14', '49', '7', '7', 'integer'],
    ['0', '-49', '7', '-7', 'integer'],
    ['8', '0', '8', '0', 'integer'],
    ['0', '0', '0', '0', 'integer'],
    ['1000', '249999', '501', '499', 'integer'],
  ]

  it.each(cases)('solves S = %s and P = %s', (sum, product, larger, smaller, kind) => {
    const solution = solveSumProduct(Rational.parseDecimal(sum), Rational.parseDecimal(product))
    expect(solution.kind).toBe(kind)
    expect(solution.larger.eq(evaluateInput(larger))).toBe(true)
    expect(solution.smaller.eq(evaluateInput(smaller))).toBe(true)
    expect(solution.larger.add(solution.smaller).eq(Exact.rational(Rational.parseDecimal(sum)))).toBe(true)
    expect(solution.larger.mul(solution.smaller).eq(Exact.rational(Rational.parseDecimal(product)))).toBe(true)
    if (solution.kind === 'integer' && solution.classification !== 'non-real') {
      expect(solution.sameParityWhenInteger).toBe(true)
    }
  })

  it('solves a rational pair exactly', () => {
    const solution = solveSumProduct(rat(2), rat(3, 4))
    expect(solution.kind).toBe('rational')
    expect(solution.larger.toLatex()).toBe('\\dfrac{3}{2}')
    expect(solution.smaller.toLatex()).toBe('\\dfrac{1}{2}')
    expect(solution.larger.mul(solution.smaller).eq(Exact.rational(rat(3, 4)))).toBe(true)
  })

  it('keeps irrational solutions symbolic', () => {
    const solution = solveSumProduct(rat(7), rat(11))
    expect(solution.kind).toBe('irrational')
    expect(solution.classification).toBe('two-distinct-real')
    expect(solution.larger.toLatex()).toBe('\\dfrac{7 + \\sqrt{5}}{2}')
    expect(solution.smaller.toLatex()).toBe('\\dfrac{7 - \\sqrt{5}}{2}')
    expect(solution.discriminant.eq(rat(5))).toBe(true)
    expect(solution.larger.add(solution.smaller).eq(Exact.fromInteger(7n))).toBe(true)
    expect(solution.larger.mul(solution.smaller).eq(Exact.fromInteger(11n))).toBe(true)
  })

  it('reports no real solutions when the discriminant is negative', () => {
    const solution = solveSumProduct(rat(10), rat(26))
    expect(solution.classification).toBe('non-real')
    expect(solution.kind).toBe('complex')
    expect(solution.discriminant.eq(rat(-4))).toBe(true)
  })

  it('writes complex solutions exactly', () => {
    const solution = solveSumProduct(rat(6), rat(13))
    expect(solution.larger.toLatex()).toBe('3 + 2i')
    expect(solution.smaller.toLatex()).toBe('3 - 2i')
    expect(solution.larger.add(solution.smaller).eq(Exact.fromInteger(6n))).toBe(true)
    expect(solution.larger.mul(solution.smaller).eq(Exact.fromInteger(13n))).toBe(true)
  })

  it('accepts reversed pairs and distinguishes sign errors', () => {
    expect(diagnoseNumberPair('8 and 3', rat(11), rat(24)).correct).toBe(true)
    expect(diagnoseNumberPair('3, 8', rat(11), rat(24)).correct).toBe(true)
    expect(diagnoseNumberPair('-3 and -8', rat(11), rat(24)).code).toBe('negated-pair')
    expect(diagnoseNumberPair('-3 and 8', rat(11), rat(24)).code).toBe('incorrect-sign-relationship')
    expect(diagnoseNumberPair('4 and 6', rat(11), rat(24)).code).toBe('correct-product-wrong-sum')
    expect(diagnoseNumberPair('2 and 9', rat(11), rat(24)).code).toBe('correct-sum-wrong-product')
    expect(diagnoseNumberPair('16 and 6', rat(11), rat(24)).code).toBe('failure-to-divide-by-two')
    expect(diagnoseNumberPair('(7+sqrt(5))/2 and (7-sqrt(5))/2', rat(7), rat(11)).correct).toBe(true)
  })
})

describe('factors', () => {
  it('lists the positive factor pairs of 24 once each', () => {
    const report = positiveFactorReport(24n)
    expect(report.pairs.map((pair) => [pair.smaller, pair.larger])).toEqual([
      [1n, 24n],
      [2n, 12n],
      [3n, 8n],
      [4n, 6n],
    ])
    expect(report.composite).toBe(true)
    expect(report.squareRootFloor).toBe(4n)
  })

  it('does not duplicate the square factor pair of 36', () => {
    const report = positiveFactorReport(36n)
    const squares = report.pairs.filter((pair) => pair.smaller === pair.larger)
    expect(squares).toEqual([
      expect.objectContaining({ smaller: 6n, larger: 6n, sum: 12n, difference: 0n }),
    ])
    expect(report.perfectSquare).toBe(true)
  })

  it('gives a prime exactly one unordered pair and treats 1 as neither prime nor composite', () => {
    expect(positiveFactorReport(13n).pairs).toHaveLength(1)
    expect(isPrime(13n)).toBe(true)
    const one = positiveFactorReport(1n)
    expect(one.prime).toBe(false)
    expect(one.composite).toBe(false)
    expect(one.unit).toBe(true)
    expect(one.pairs).toEqual([expect.objectContaining({ smaller: 1n, larger: 1n })])
    expect(isPrime(1n)).toBe(false)
  })

  it('handles zero separately and rejects invalid input', () => {
    expect(positiveFactorReport(0n).status).toBe('zero')
    expect(positiveFactorReport(-24n).status).toBe('invalid')
    expect(() => positiveFactorReport(1_000_000_000_000_1n)).toThrow(MathInputError)
  })

  it('splits composites without using 1 and keeps signed pairs unordered', () => {
    expect(compositeSplits(24n).map((pair) => [pair.smaller, pair.larger])).toEqual([
      [2n, 12n],
      [3n, 8n],
      [4n, 6n],
    ])
    const negative = signedIntegerPairs(-36n)
    const keys = negative.map((pair) => `${pair.first},${pair.second}`)
    expect(new Set(keys).size).toBe(keys.length)
    expect(keys).toContain('-6,6')
  })
})

describe('polynomials and factorisation', () => {
  const expected: [string, string][] = [
    ['x^2+11x+24', '(x + 3)(x + 8)'],
    ['x^2-13x+36', '(x - 9)(x - 4)'],
    ['x^2+5x-24', '(x - 3)(x + 8)'],
    ['x^2+12x+36', '(x + 6)^2'],
    ['x^2-49', '(x - 7)(x + 7)'],
    ['6x^2+11x+3', '(2x + 3)(3x + 1)'],
    ['12x^2-7x-10', '(3x + 2)(4x - 5)'],
    ['3x^2+21x+30', '3(x + 2)(x + 5)'],
    ['4x^2-36', '4(x - 3)(x + 3)'],
  ]

  it.each(expected)('factorises %s', (polynomial, canonical) => {
    expect(polynomialsEquivalent(canonical, polynomial)).toBe(true)
    const diagnosis = diagnoseExpression(canonical, polynomial, 'factorised-integer')
    expect(diagnosis.correct).toBe(true)
  })

  it('returns the canonical integer factorisations used in the course', () => {
    expect(factoriseIntegerQuadratic(1n, 11n, 24n)?.canonical).toBe('(x + 3)(x + 8)')
    expect(factoriseIntegerQuadratic(1n, -13n, 36n)?.canonical).toBe('(x - 9)(x - 4)')
    expect(factoriseIntegerQuadratic(1n, 5n, -24n)?.canonical).toBe('(x - 3)(x + 8)')
    expect(factoriseIntegerQuadratic(1n, 12n, 36n)?.canonical).toBe('(x + 6)^2')
    expect(factoriseIntegerQuadratic(1n, 0n, -49n)?.canonical).toBe('(x - 7)(x + 7)')
    expect(factoriseIntegerQuadratic(6n, 11n, 3n)?.canonical).toBe('(2x + 3)(3x + 1)')
    expect(factoriseIntegerQuadratic(12n, -7n, -10n)?.canonical).toBe('(3x + 2)(4x - 5)')
    expect(factoriseIntegerQuadratic(3n, 21n, 30n)?.canonical).toBe('3(x + 2)(x + 5)')
    expect(factoriseIntegerQuadratic(4n, 0n, -36n)?.canonical).toBe('4(x - 3)(x + 3)')
  })

  it('accepts equivalent order and rejects partial factorisation', () => {
    expect(diagnoseExpression('(x+8)(x+3)', 'x^2+11x+24', 'factorised-integer').correct).toBe(true)
    expect(diagnoseExpression('x^2+11x+24', 'x^2+11x+24', 'equivalent').correct).toBe(true)
    expect(diagnoseExpression('x^2+11x+24', 'x^2+11x+24', 'factorised-integer').code).toBe('expanded-not-factorised')
    expect(diagnoseExpression('3(x^2+7x+10)', '3x^2+21x+30', 'factorised-integer').code).toBe('expanded-not-factorised')
    expect(diagnoseExpression('(3x+6)(x+5)', '3x^2+21x+30', 'factorised-integer').code).toBe('common-factor-remains')
    expect(diagnoseExpression('(x-3)(x-8)', 'x^2+11x+24', 'factorised-integer').code).toBe(
      'bracket-constants-confused-with-roots',
    )
  })

  it('builds integer factorisations that expand back to the polynomial', () => {
    const random = mulberry(7)
    for (let index = 0; index < 25; index += 1) {
      const p = BigInt(draw(random, -10, 10))
      const q = BigInt(draw(random, -10, 10))
      const leadA = BigInt(draw(random, 1, 4))
      const leadB = BigInt(draw(random, 1, 4))
      const a = leadA * leadB
      const b = leadA * q + leadB * p
      const c = p * q
      const factorisation = factoriseIntegerQuadratic(a, b, c)
      expect(factorisation).not.toBeNull()
      expect(polynomialsEquivalent(factorisation?.canonical ?? '', integerPolynomial(a, b, c))).toBe(true)
    }
  })
})

describe('parser safety', () => {
  it('rejects code-like and oversized input', () => {
    expect(() => evaluateInput('constructor')).toThrow(MathInputError)
    expect(() => evaluateInput('eval(1)')).toThrow(MathInputError)
    expect(() => evaluateInput('Function(1)')).toThrow(MathInputError)
    expect(() => evaluateInput('('.repeat(80))).toThrow(MathInputError)
    expect(evaluateInput('sqrt(8)').eq(evaluateInput('2*sqrt(2)'))).toBe(true)
    expect(evaluateInput('0.5').eq(evaluateInput('1/2'))).toBe(true)
  })
})

describe('generated questions and scores', () => {
  it('reproduces a validated session without duplicates', () => {
    const first = generateSession({ seed: 42, count: 12, difficulty: 'gcse' })
    const second = generateSession({ seed: 42, count: 12, difficulty: 'gcse' })
    expect(first.map((question) => question.key)).toEqual(second.map((question) => question.key))
    expect(new Set(first.map((question) => question.key)).size).toBe(12)
    for (const question of first) {
      const solution = solveSumProduct(question.sum, question.product)
      expect(pairsEqual([solution.larger, solution.smaller], [question.larger, question.smaller])).toBe(true)
      expect(solution.larger.add(solution.smaller).eq(Exact.rational(question.sum))).toBe(true)
      expect(solution.larger.mul(solution.smaller).eq(Exact.rational(question.product))).toBe(true)
    }
  })

  it('creates irrational and complex questions on purpose', () => {
    const irrational = generateSession({ seed: 3, count: 4, difficulty: 'advanced' })
    expect(irrational.every((question) => question.classification === 'irrational')).toBe(true)
    const extension = generateSession({ seed: 9, count: 4, difficulty: 'extension' })
    expect(extension.some((question) => question.classification === 'complex' || question.classification === 'irrational')).toBe(
      true,
    )
  })

  it('scores an assessment from final answers and keeps first attempts separate', () => {
    const summary = summariseScore([
      { id: 'a', correct: true, firstCorrect: true, hintsUsed: 0, marks: 1, concept: 'factor-pairs', competency: 'fluency' },
      { id: 'b', correct: true, firstCorrect: false, hintsUsed: 2, marks: 1, concept: 'factor-pairs', competency: 'fluency' },
      { id: 'c', correct: false, firstCorrect: false, hintsUsed: 0, marks: 2, concept: 'discriminant', competency: 'reasoning' },
    ])
    expect(summary.earned).toBe(2)
    expect(summary.total).toBe(4)
    expect(summary.percent).toBe(50)
    expect(summary.firstAttemptPercent).toBe(25)
    expect(summary.byCompetency.fluency?.percent).toBe(100)
    expect(summary.byConcept['discriminant']?.earned).toBe(0)
  })

  it('does not treat one attempt as secure understanding', () => {
    expect(masteryFromEvidence({ lessonVisits: 0, attempts: 0, recentIndependent: 0, recentIndependentFirstCorrect: 0 })).toBe(
      'not-yet-explored',
    )
    expect(masteryFromEvidence({ lessonVisits: 1, attempts: 1, recentIndependent: 1, recentIndependentFirstCorrect: 0 })).toBe(
      'introduced',
    )
    expect(masteryFromEvidence({ lessonVisits: 1, attempts: 4, recentIndependent: 4, recentIndependentFirstCorrect: 2 })).toBe(
      'developing',
    )
    expect(masteryFromEvidence({ lessonVisits: 1, attempts: 4, recentIndependent: 4, recentIndependentFirstCorrect: 3 })).toBe(
      'demonstrated',
    )
    expect(masteryFromEvidence({ lessonVisits: 1, attempts: 6, recentIndependent: 6, recentIndependentFirstCorrect: 6 })).toBe(
      'secure',
    )
  })
})

describe('parity', () => {
  it('keeps the sum and the difference the same parity for integer pairs', () => {
    for (let first = -8; first <= 8; first += 1) {
      for (let second = -8; second <= 8; second += 1) {
        const sum = BigInt(first + second)
        const difference = BigInt(Math.abs(first - second))
        expect(sameParity(sum, difference)).toBe(true)
      }
    }
  })
})

describe('multivariate polynomials and common factors', () => {
  const equivalent = [
    ['15ab+10a', '5a(3b+2)'],
    ['15ab + 10a', '(3b + 2)5a'],
    ['6x+12', '6(x+2)'],
    ['6x+12', '(x+2)6'],
    ['8x^2+12x', '4x(2x+3)'],
    ['12x^3+18x^2', '6x^2(2x+3)'],
    ['15a^2b+20ab^2', '5ab(3a+4b)'],
    ['-6x-12', '-6(x+2)'],
    ['3xy+6xz', '3x(y+2z)'],
    ['2a(b+c)', '2ab+2ac'],
    ['(a+b)^2', 'a^2+2ab+b^2'],
    ['(a-b)(a+b)', 'a^2-b^2'],
    ['a^0', '1'],
  ] as const

  it.each(equivalent)('treats %s and %s as the same polynomial', (left, right) => {
    expect(polynomialsEquivalent(left, right)).toBe(true)
  })

  it('rejects polynomials that only look similar', () => {
    expect(polynomialsEquivalent('5a(3b-2)', '15ab+10a')).toBe(false)
    expect(polynomialsEquivalent('5b(3a+2)', '15ab+10a')).toBe(false)
    expect(polynomialsEquivalent('15ab+10b', '15ab+10a')).toBe(false)
  })

  const complete = [
    ['6(x+2)', '6x+12'],
    ['(x+2)6', '6x+12'],
    ['4x(2x+3)', '8x^2+12x'],
    ['5a(3b+2)', '15ab+10a'],
    ['(3b+2)5a', '15ab+10a'],
    ['6x^2(2x+3)', '12x^3+18x^2'],
    ['5ab(3a+4b)', '15a^2b+20ab^2'],
    ['-6(x+2)', '-6x-12'],
    ['6(-x-2)', '-6x-12'],
    ['3x(y+2z)', '3xy+6xz'],
  ] as const

  it.each(complete)('accepts the complete common factor %s', (answer, target) => {
    expect(diagnoseExpression(answer, target, 'common-factor').correct).toBe(true)
  })

  it('explains equivalent but incomplete factorisations', () => {
    const partial = diagnoseExpression('a(15b+10)', '15ab+10a', 'common-factor')
    expect(partial.correct).toBe(false)
    expect(partial.code).toBe('common-factor-remains')
    expect(partial.message).toMatch(/incompletely factorised/)
    expect(diagnoseExpression('5(3ab+2a)', '15ab+10a', 'common-factor').code).toBe('common-factor-remains')
    expect(diagnoseExpression('2(3x+6)', '6x+12', 'common-factor').code).toBe('common-factor-remains')
    expect(diagnoseExpression('2x(4x+6)', '8x^2+12x', 'common-factor').code).toBe('common-factor-remains')
    expect(diagnoseExpression('15ab+10a', '15ab+10a', 'common-factor').code).toBe('expanded-not-factorised')
    expect(diagnoseExpression('6x+12', '6x+12', 'common-factor').code).toBe('expanded-not-factorised')
  })

  it('keeps identities in the equivalence checker', () => {
    expect(diagnoseExpression('2a(b+c)', '2ab+2ac', 'equivalent').correct).toBe(true)
    expect(diagnoseExpression('(a+b)^2', 'a^2+2*a*b+b^2', 'equivalent').correct).toBe(true)
    expect(diagnoseExpression('(a-b)(a+b)', 'a^2-b^2', 'equivalent').correct).toBe(true)
    expect(diagnoseExpression('(a-b)(a+b)', 'a^2-b^2', 'equivalent').correct).toBe(true)
  })
})

function mulberry(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function draw(random: () => number, min: number, max: number): number {
  return min + Math.floor(random() * (max - min + 1))
}

function integerPolynomial(a: bigint, b: bigint, c: bigint): string {
  const term = (coefficient: bigint, power: number, signed: boolean) => {
    if (coefficient === 0n) return ''
    const sign = coefficient < 0n ? '-' : signed ? '+' : ''
    const magnitude = coefficient < 0n ? -coefficient : coefficient
    const number = magnitude === 1n && power > 0 ? '' : magnitude.toString()
    const variable = power === 0 ? '' : power === 1 ? 'x' : `x^${power}`
    return `${sign}${number}${variable}`
  }
  return `${term(a, 2, false)}${term(b, 1, true)}${term(c, 0, true)}`
}
