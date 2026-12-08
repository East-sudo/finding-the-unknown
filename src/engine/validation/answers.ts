import { Exact } from '../arithmetic/exact.ts'
import { gcd, lcm } from '../arithmetic/integer.ts'
import { Rational } from '../arithmetic/rational.ts'
import { MathInputError } from '../errors.ts'
import { factoriseIntegerQuadratic } from '../quadratic/factorise.ts'
import { pairsEqual, solveSumProduct } from '../quadratic/sumProduct.ts'
import { type Expr, evaluateConstant, parseExpression } from '../symbolic/expression.ts'
import { readCommonFactor } from '../symbolic/multivariate.ts'
import { expressionToPolynomial, Polynomial } from '../symbolic/polynomial.ts'

export type AnswerErrorCode =
  | 'invalid-input'
  | 'incorrect-sign-relationship'
  | 'correct-product-wrong-sum'
  | 'correct-sum-wrong-product'
  | 'failure-to-divide-by-two'
  | 'midpoint-distance'
  | 'used-discriminant-not-root'
  | 'negated-pair'
  | 'non-real-for-real-problem'
  | 'real-for-non-real-problem'
  | 'incomplete-factorisation'
  | 'common-factor-remains'
  | 'expanded-not-factorised'
  | 'factorised-not-expanded'
  | 'bracket-constants-confused-with-roots'
  | 'not-equivalent'
  | 'incorrect'

export interface AnswerDiagnosis {
  correct: boolean
  code: AnswerErrorCode | 'correct'
  message: string
}

export function diagnoseNumberPair(input: string, sum: Rational, product: Rational): AnswerDiagnosis {
  let values: Exact[]
  try {
    values = parseExactList(input)
  } catch (error) {
    return invalid(error)
  }
  if (values.length !== 2) {
    return {
      correct: false,
      code: 'invalid-input',
      message: 'Enter exactly two numbers, separated by “and” or a comma.',
    }
  }
  const given: [Exact, Exact] = [values[0], values[1]]
  const solution = solveSumProduct(sum, product)
  const expected: [Exact, Exact] = [solution.larger, solution.smaller]
  if (pairsEqual(given, expected)) {
    return { correct: true, code: 'correct', message: 'The pair satisfies both the sum and the product.' }
  }
  if (solution.classification === 'non-real' && given[0].isReal() && given[1].isReal()) {
    return {
      correct: false,
      code: 'real-for-non-real-problem',
      message: 'These are real numbers, but the discriminant is negative, so the solutions are not real.',
    }
  }
  if (solution.classification !== 'non-real' && (!given[0].isReal() || !given[1].isReal())) {
    return {
      correct: false,
      code: 'non-real-for-real-problem',
      message: 'The discriminant is not negative, so both numbers are real.',
    }
  }
  if (given[0].isReal() && given[1].isReal() && product.sign() !== 0) {
    const signs = signRelation(given[0], given[1])
    if (product.sign() > 0 && signs === 'opposite') {
      return {
        correct: false,
        code: 'incorrect-sign-relationship',
        message: 'A positive product requires the two numbers to have the same sign.',
      }
    }
    if (product.sign() < 0 && signs === 'same') {
      return {
        correct: false,
        code: 'incorrect-sign-relationship',
        message: 'A negative product requires the two numbers to have opposite signs.',
      }
    }
  }
  const root = solution.absoluteDifference
  const plain: [Exact, Exact] = [Exact.rational(sum).add(root), Exact.rational(sum).sub(root)]
  if (pairsEqual(given, plain)) {
    return {
      correct: false,
      code: 'failure-to-divide-by-two',
      message: 'The sum and the square root of the discriminant have been combined, but the results still need to be divided by two.',
    }
  }
  const mid = solution.midpoint
  const tooFar: [Exact, Exact] = [mid.add(root), mid.sub(root)]
  if (pairsEqual(given, tooFar)) {
    return {
      correct: false,
      code: 'midpoint-distance',
      message: 'The midpoint is correct, but the distance from the midpoint is half the absolute difference, not the whole difference.',
    }
  }
  if (solution.discriminant.isInteger() && solution.classification !== 'non-real') {
    const raw = Exact.rational(solution.discriminant.abs())
    const usedDiscriminant: [Exact, Exact] = [
      solution.midpoint.add(raw.mul(Exact.rational(new Rational(1n, 2n)))),
      solution.midpoint.sub(raw.mul(Exact.rational(new Rational(1n, 2n)))),
    ]
    if (!raw.eq(root) && pairsEqual(given, usedDiscriminant)) {
      return {
        correct: false,
        code: 'used-discriminant-not-root',
        message: 'The discriminant has been used in place of its square root.',
      }
    }
  }
  const negated: [Exact, Exact] = [given[0].neg(), given[1].neg()]
  if (pairsEqual(negated, expected)) {
    return {
      correct: false,
      code: 'negated-pair',
      message: 'These are the negations of the two numbers. Check the sign of the sum.',
    }
  }
  const givenSum = given[0].add(given[1])
  const givenProduct = given[0].mul(given[1])
  if (givenProduct.eq(Exact.rational(product)) && !givenSum.eq(Exact.rational(sum))) {
    return {
      correct: false,
      code: 'correct-product-wrong-sum',
      message: 'The product is correct, but the sum is not the required sum.',
    }
  }
  if (givenSum.eq(Exact.rational(sum)) && !givenProduct.eq(Exact.rational(product))) {
    return {
      correct: false,
      code: 'correct-sum-wrong-product',
      message: 'The sum is correct, but the product is not the required product.',
    }
  }
  return {
    correct: false,
    code: 'incorrect',
    message: 'This pair does not satisfy both conditions. Compare the sum and the product separately.',
  }
}

export type ExpressionMode = 'equivalent' | 'factorised-integer' | 'factorised-real' | 'common-factor' | 'expanded'

export function diagnoseExpression(input: string, target: string, mode: ExpressionMode): AnswerDiagnosis {
  if (mode === 'expanded') return diagnoseExpanded(input, target)
  if (mode === 'equivalent' || mode === 'common-factor') return diagnoseFlexible(input, target, mode)
  let given: Polynomial
  let expected: Polynomial
  let parsed: Expr
  try {
    parsed = parseExpression(input)
    given = expressionToPolynomial(parsed)
    expected = expressionToPolynomial(parseExpression(target))
  } catch (error) {
    return invalid(error)
  }
  const equivalent = given.equals(expected)
  const structure = describeFactorStructure(parsed)
  if (!equivalent) {
    if (structure.factors.length > 0 && !structure.obstructed && confusedWithRoots(structure, expected)) {
      return {
        correct: false,
        code: 'bracket-constants-confused-with-roots',
        message: 'The bracket constants appear to have been replaced by the roots. The constants in (x + a)(x + b) are the negations of the roots.',
      }
    }
    return { correct: false, code: 'not-equivalent', message: 'Expanding this expression does not give the required polynomial.' }
  }
  if (structure.obstructed || structure.factors.length === 0) {
    return {
      correct: false,
      code: 'expanded-not-factorised',
      message: 'This is equivalent, but it is not written as a product of linear factors.',
    }
  }
  const rationalFactors = structure.factors.map(rationalPrimitive)
  if (mode === 'factorised-integer' && rationalFactors.some((status) => status === 'irrational')) {
    return {
      correct: false,
      code: 'incomplete-factorisation',
      message: 'A complete integer factorisation uses rational bracket constants.',
    }
  }
  if (rationalFactors.some((status) => status === 'common-factor')) {
    return {
      correct: false,
      code: 'common-factor-remains',
      message: 'A linear factor still contains a common factor. Extract it before the factorisation is complete.',
    }
  }
  if (rationalFactors.some((status) => status === 'invalid')) {
    return {
      correct: false,
      code: 'incomplete-factorisation',
      message: 'Each factor needs to be linear, with a non-zero coefficient of x.',
    }
  }
  if (structure.factors.length !== Math.max(expected.degree(), 0)) {
    return {
      correct: false,
      code: 'incomplete-factorisation',
      message: 'The factorisation is not yet split into linear factors.',
    }
  }
  return { correct: true, code: 'correct', message: 'The expression is equivalent and fully factorised.' }
}

export function parseExactList(input: string): Exact[] {
  return splitTopLevel(input).map((part) => evaluateConstant(parseExpression(part)))
}

function splitTopLevel(input: string): string[] {
  const pieces: string[] = []
  let depth = 0
  let current = ''
  const source = input.trim()
  for (let index = 0; index < source.length; index += 1) {
    const char = source[index] ?? ''
    if (char === '(') depth += 1
    if (char === ')') depth = Math.max(0, depth - 1)
    const rest = source.slice(index).toLowerCase()
    if (depth === 0 && (char === ',' || char === ';' || rest.startsWith(' and '))) {
      pieces.push(current)
      current = ''
      if (rest.startsWith(' and ')) index += 4
      continue
    }
    current += char
  }
  pieces.push(current)
  return pieces.map((piece) => piece.trim()).filter((piece) => piece.length > 0)
}

function signRelation(left: Exact, right: Exact): 'same' | 'opposite' | 'zero' | 'unknown' {
  if (!left.isReal() || !right.isReal()) return 'unknown'
  const leftSign = left.realSign()
  const rightSign = right.realSign()
  if (leftSign === 0 || rightSign === 0) return 'zero'
  return leftSign === rightSign ? 'same' : 'opposite'
}

interface LinearPiece {
  a: Exact
  b: Exact
}

interface FactorStructure {
  constant: Exact
  factors: LinearPiece[]
  obstructed: boolean
}

function describeFactorStructure(expression: Expr): FactorStructure {
  return collect(expression)
}

function collect(expression: Expr): FactorStructure {
  switch (expression.type) {
    case 'num':
      return { constant: expression.value, factors: [], obstructed: false }
    case 'var':
      return { constant: Exact.one(), factors: [{ a: Exact.one(), b: Exact.zero() }], obstructed: false }
    case 'neg': {
      const inner = collect(expression.arg)
      return { ...inner, constant: inner.constant.neg() }
    }
    case 'add': {
      const polynomial = expressionToPolynomial(expression)
      if (polynomial.degree() > 1) return { constant: Exact.one(), factors: [], obstructed: true }
      if (polynomial.degree() <= 0) {
        return { constant: polynomial.coefficient(0), factors: [], obstructed: false }
      }
      return {
        constant: Exact.one(),
        factors: [{ a: polynomial.coefficient(1), b: polynomial.coefficient(0) }],
        obstructed: false,
      }
    }
    case 'mul':
      return expression.args.map(collect).reduce(mergeStructures, { constant: Exact.one(), factors: [], obstructed: false })
    case 'div': {
      const left = collect(expression.left)
      const right = collect(expression.right)
      if (right.obstructed || right.factors.length > 0) return { ...left, obstructed: true }
      return { ...left, constant: left.constant.div(right.constant) }
    }
    case 'sqrt': {
      const inner = collect(expression.arg)
      if (inner.obstructed || inner.factors.length > 0) return { constant: Exact.one(), factors: [], obstructed: true }
      return { constant: inner.constant.sqrt(), factors: [], obstructed: false }
    }
    case 'pow':
      return collectPower(expression)
  }
}

function mergeStructures(left: FactorStructure, right: FactorStructure): FactorStructure {
  return {
    constant: left.constant.mul(right.constant),
    factors: left.factors.concat(right.factors),
    obstructed: left.obstructed || right.obstructed,
  }
}

function collectPower(expression: Extract<Expr, { type: 'pow' }>): FactorStructure {
  const exponent = expressionToPolynomial(expression.exp)
  if (exponent.degree() > 0 || !exponent.coefficient(0).isInteger()) {
    return { constant: Exact.one(), factors: [], obstructed: true }
  }
  const power = exponent.coefficient(0).asRational().toBigInt()
  if (power < 0n) return { constant: Exact.one(), factors: [], obstructed: true }
  const base = collect(expression.base)
  if (base.obstructed) return base
  let constant = Exact.one()
  let remaining = power
  let value = base.constant
  while (remaining > 0n) {
    if (remaining % 2n === 1n) constant = constant.mul(value)
    remaining /= 2n
    if (remaining > 0n) value = value.mul(value)
  }
  const factors: LinearPiece[] = []
  for (let count = 0n; count < power; count += 1n) factors.push(...base.factors)
  return { constant, factors, obstructed: false }
}

function rationalPrimitive(factor: LinearPiece): 'primitive' | 'common-factor' | 'irrational' | 'invalid' {
  if (factor.a.isZero()) return 'invalid'
  if (!factor.a.isRational() || !factor.b.isRational()) return 'irrational'
  const leading = factor.a.asRational()
  const constant = factor.b.asRational()
  const denominator = lcm(leading.d, constant.d)
  const leadingInteger = leading.n * (denominator / leading.d)
  const constantInteger = constant.n * (denominator / constant.d)
  if (leadingInteger === 0n) return 'invalid'
  return gcd(leadingInteger, constantInteger) === 1n ? 'primitive' : 'common-factor'
}

function confusedWithRoots(structure: FactorStructure, expected: Polynomial): boolean {
  if (structure.factors.some((factor) => !factor.a.isRational() || !factor.b.isRational())) return false
  const flipped = structure.factors.map((factor) => ({ a: factor.a, b: factor.b.neg() }))
  let rebuilt = Polynomial.constant(structure.constant)
  for (const factor of flipped) {
    const linear = Polynomial.fromCoeffs([factor.b, factor.a])
    rebuilt = rebuilt.mul(linear)
  }
  return rebuilt.equals(expected)
}

function diagnoseExpanded(input: string, target: string): AnswerDiagnosis {
  let parsed: Expr
  let given: Polynomial
  let expected: Polynomial
  try {
    parsed = parseExpression(input)
    given = expressionToPolynomial(parsed)
    expected = expressionToPolynomial(parseExpression(target))
  } catch (error) {
    return invalid(error)
  }
  if (!given.equals(expected)) {
    return { correct: false, code: 'not-equivalent', message: 'Expanding this expression does not give the required polynomial.' }
  }
  if (!isExpandedWriting(parsed)) {
    return {
      correct: false,
      code: 'factorised-not-expanded',
      message: 'This is still written as a product. Multiply the brackets and enter the expanded polynomial.',
    }
  }
  return { correct: true, code: 'correct', message: 'The brackets have been expanded correctly.' }
}

function isExpandedWriting(expression: Expr): boolean {
  if (expression.type === 'add') return expression.args.every(isExpandedWriting)
  if (expression.type === 'neg') return isExpandedWriting(expression.arg)
  return isMonomialTree(expression)
}

function isMonomialTree(expression: Expr): boolean {
  if (expression.type === 'add') return false
  if (expression.type === 'neg') return isMonomialTree(expression.arg)
  if (expression.type === 'pow') return isMonomialTree(expression.base)
  if (expression.type === 'mul') return expression.args.every(isMonomialTree)
  if (expression.type === 'div') return isMonomialTree(expression.left) && isMonomialTree(expression.right)
  return expression.type === 'num' || expression.type === 'var' || expression.type === 'sqrt'
}

function diagnoseFlexible(input: string, target: string, mode: 'equivalent' | 'common-factor'): AnswerDiagnosis {
  let reading: ReturnType<typeof readCommonFactor>
  try {
    reading = readCommonFactor(input, target)
  } catch (error) {
    return invalid(error)
  }
  if (!reading.equivalent) {
    return { correct: false, code: 'not-equivalent', message: 'Expanding this expression does not give the required polynomial.' }
  }
  if (mode === 'equivalent') {
    return { correct: true, code: 'correct', message: 'The expression is equivalent.' }
  }
  if (reading.expanded) {
    return {
      correct: false,
      code: 'expanded-not-factorised',
      message: 'This is equivalent, but it is not written in factorised form.',
    }
  }
  if (!reading.primitive || !reading.contentMatches) {
    return {
      correct: false,
      code: 'common-factor-remains',
      message: 'This is equivalent, but it is incompletely factorised. A common numerical or algebraic factor still needs to be extracted.',
    }
  }
  return { correct: true, code: 'correct', message: 'The expression is equivalent and fully factorised.' }
}

function invalid(error: unknown): AnswerDiagnosis {
  const message = error instanceof MathInputError ? error.message : 'The answer could not be read.'
  return { correct: false, code: 'invalid-input', message }
}

export function canonicalIntegerFactor(target: string): string | null {
  const polynomial = expressionToPolynomial(parseExpression(target))
  if (polynomial.degree() !== 2) return null
  const [c, b, a] = [0, 1, 2].map((power) => polynomial.coefficient(power))
  if (!a?.isInteger() || !b?.isInteger() || !c?.isInteger()) return null
  const factorisation = factoriseIntegerQuadratic(
    a.asRational().toBigInt(),
    b.isZero() ? 0n : b.asRational().toBigInt(),
    c.isZero() ? 0n : c.asRational().toBigInt(),
  )
  return factorisation?.canonical ?? null
}
