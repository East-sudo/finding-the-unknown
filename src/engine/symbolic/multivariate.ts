import { Exact } from '../arithmetic/exact.ts'
import { gcd, lcm } from '../arithmetic/integer.ts'
import { MathInputError } from '../errors.ts'
import { LIMITS } from '../limits.ts'
import { type Expr, parseExpression } from './expression.ts'

interface Term {
  powers: Map<string, number>
  coefficient: Exact
}

/** A polynomial in several single-letter variables, stored by monomial. */
export class MultiPolynomial {
  readonly terms: ReadonlyMap<string, Term>

  private constructor(terms: ReadonlyMap<string, Term>) {
    this.terms = terms
  }

  static zero(): MultiPolynomial {
    return new MultiPolynomial(new Map())
  }

  static term(coefficient: Exact, powers: Map<string, number>): MultiPolynomial {
    if (coefficient.isZero()) return MultiPolynomial.zero()
    const cleaned = cleanPowers(powers)
    const key = monomialKey(cleaned)
    return new MultiPolynomial(new Map([[key, { powers: cleaned, coefficient }]]))
  }

  isZero(): boolean {
    return this.terms.size === 0
  }

  add(other: MultiPolynomial): MultiPolynomial {
    const next = new Map(this.terms)
    for (const [key, term] of other.terms) {
      const existing = next.get(key)
      const coefficient = (existing?.coefficient ?? Exact.zero()).add(term.coefficient)
      if (coefficient.isZero()) next.delete(key)
      else next.set(key, { powers: term.powers, coefficient })
    }
    guardSize(next)
    return new MultiPolynomial(next)
  }

  scale(factor: Exact): MultiPolynomial {
    if (factor.isZero()) return MultiPolynomial.zero()
    const next = new Map<string, Term>()
    for (const [key, term] of this.terms) {
      next.set(key, { powers: term.powers, coefficient: term.coefficient.mul(factor) })
    }
    return new MultiPolynomial(next)
  }

  mul(other: MultiPolynomial): MultiPolynomial {
    if (this.isZero() || other.isZero()) return MultiPolynomial.zero()
    const next = new Map<string, Term>()
    for (const left of this.terms.values()) {
      for (const right of other.terms.values()) {
        const powers = new Map(left.powers)
        for (const [name, exponent] of right.powers) {
          const sum = (powers.get(name) ?? 0) + exponent
          if (sum > LIMITS.maxExponent) {
            throw new MathInputError('That power is outside the supported range.')
          }
          if (sum === 0) powers.delete(name)
          else powers.set(name, sum)
        }
        if (powers.size > LIMITS.maxVariables) {
          throw new MathInputError('This expression uses more variables than the supported limit.')
        }
        const coefficient = left.coefficient.mul(right.coefficient)
        if (coefficient.isZero()) continue
        const key = monomialKey(powers)
        const existing = next.get(key)
        const combined = (existing?.coefficient ?? Exact.zero()).add(coefficient)
        if (combined.isZero()) next.delete(key)
        else next.set(key, { powers, coefficient: combined })
        guardSize(next)
      }
    }
    return new MultiPolynomial(next)
  }

  equals(other: MultiPolynomial): boolean {
    if (this.terms.size !== other.terms.size) return false
    for (const [key, term] of this.terms) {
      const match = other.terms.get(key)
      if (!match || !match.coefficient.eq(term.coefficient)) return false
    }
    return true
  }
}

export interface IntegerContent {
  coefficient: bigint
  powers: Map<string, number>
}

/** Positive integer content and the variables shared by every term. */
export function integerContent(polynomial: MultiPolynomial): IntegerContent | null {
  if (polynomial.isZero()) return { coefficient: 0n, powers: new Map() }
  const cleared: bigint[] = []
  let denominator = 1n
  const rationals = []
  for (const term of polynomial.terms.values()) {
    if (!term.coefficient.isRational()) return null
    const rational = term.coefficient.asRational()
    rationals.push(rational)
    denominator = lcm(denominator, rational.d)
  }
  for (const rational of rationals) {
    cleared.push(rational.n * (denominator / rational.d))
  }
  let content = 0n
  for (const value of cleared) content = gcd(content, value)
  const names = new Set<string>()
  for (const term of polynomial.terms.values()) {
    for (const name of term.powers.keys()) names.add(name)
  }
  const powers = new Map<string, number>()
  for (const name of names) {
    let minimum: number = LIMITS.maxExponent
    for (const term of polynomial.terms.values()) {
      minimum = Math.min(minimum, term.powers.get(name) ?? 0)
    }
    if (minimum > 0) powers.set(name, minimum)
  }
  return { coefficient: content, powers }
}

export function expandExpression(expression: Expr): MultiPolynomial {
  switch (expression.type) {
    case 'num':
      return MultiPolynomial.term(expression.value, new Map())
    case 'var':
      return MultiPolynomial.term(Exact.one(), new Map([[expression.name, 1]]))
    case 'neg':
      return expandExpression(expression.arg).scale(Exact.fromInteger(-1n))
    case 'add':
      return expression.args.reduce((sum, part) => sum.add(expandExpression(part)), MultiPolynomial.zero())
    case 'mul':
      return expression.args.reduce((product, part) => product.mul(expandExpression(part)), MultiPolynomial.term(Exact.one(), new Map()))
    case 'div': {
      const divisor = expandExpression(expression.right)
      const only = singleConstant(divisor)
      if (!only) throw new MathInputError('Division by a non-constant expression is not supported.')
      if (only.isZero()) throw new MathInputError('Division by zero')
      return expandExpression(expression.left).scale(only.inverse())
    }
    case 'pow':
      return raise(expandExpression(expression.base), integerPower(expression.exp))
    case 'sqrt': {
      const inner = expandExpression(expression.arg)
      const only = singleConstant(inner)
      if (!only) throw new MathInputError('Square roots of polynomials are not supported.')
      return MultiPolynomial.term(only.sqrt(), new Map())
    }
  }
}

export function expandMultivariate(input: string): MultiPolynomial {
  return expandExpression(parseExpression(input))
}

export function multiEquivalent(left: string, right: string): boolean {
  return expandMultivariate(left).equals(expandMultivariate(right))
}

export interface CommonFactorReading {
  equivalent: boolean
  expanded: boolean
  primitive: boolean
  contentMatches: boolean
}

/**
 * Equivalence is decided by the expanded polynomial.
 * Completeness is decided from the written product: constants and variable powers outside brackets,
 * and the polynomial left inside those brackets.
 */
export function readCommonFactor(input: string, target: string): CommonFactorReading {
  const given = expandMultivariate(input)
  const expected = expandMultivariate(target)
  const equivalent = given.equals(expected)
  const peeled = peel(parseExpression(input))
  if (!equivalent) {
    return { equivalent: false, expanded: peeled.expanded, primitive: false, contentMatches: false }
  }
  if (peeled.expanded) {
    return { equivalent: true, expanded: true, primitive: false, contentMatches: false }
  }
  const factorPolynomial = peeled.factors.reduce(
    (product, factor) => product.mul(expandExpression(factor)),
    MultiPolynomial.term(Exact.one(), new Map()),
  )
  const factorContent = integerContent(factorPolynomial)
  const targetContent = integerContent(expected)
  const monomialContent = monomialAsContent(peeled.coefficient, peeled.powers)
  const primitive = factorContent !== null && factorContent.coefficient === 1n && factorContent.powers.size === 0 && integerCoefficients(factorPolynomial)
  const contentMatches = targetContent !== null && monomialContent !== null && sameContent(monomialContent, targetContent)
  return { equivalent: true, expanded: false, primitive, contentMatches }
}

function integerCoefficients(polynomial: MultiPolynomial): boolean {
  for (const term of polynomial.terms.values()) {
    if (!term.coefficient.isInteger()) return false
  }
  return true
}

function monomialAsContent(coefficient: Exact, powers: Map<string, number>): IntegerContent | null {
  if (!coefficient.isInteger()) return null
  const value = coefficient.asRational().toBigInt()
  return { coefficient: value < 0n ? -value : value, powers: cleanPowers(powers) }
}

function sameContent(left: IntegerContent, right: IntegerContent): boolean {
  if (left.coefficient !== right.coefficient) return false
  if (left.powers.size !== right.powers.size) return false
  for (const [name, exponent] of left.powers) {
    if (right.powers.get(name) !== exponent) return false
  }
  return true
}

interface Peeled {
  coefficient: Exact
  powers: Map<string, number>
  factors: Expr[]
  expanded: boolean
}

function peel(expression: Expr): Peeled {
  switch (expression.type) {
    case 'num':
      return { coefficient: expression.value, powers: new Map(), factors: [], expanded: false }
    case 'var':
      return { coefficient: Exact.one(), powers: new Map([[expression.name, 1]]), factors: [], expanded: false }
    case 'neg': {
      const inner = peel(expression.arg)
      return { ...inner, coefficient: inner.coefficient.neg() }
    }
    case 'add':
      return { coefficient: Exact.one(), powers: new Map(), factors: [expression], expanded: true }
    case 'mul': {
      let coefficient = Exact.one()
      const powers = new Map<string, number>()
      const factors: Expr[] = []
      for (const arg of expression.args) {
        const part = peel(arg)
        coefficient = coefficient.mul(part.coefficient)
        mergePowers(powers, part.powers)
        factors.push(...part.factors)
      }
      return { coefficient, powers, factors, expanded: false }
    }
    case 'div': {
      const right = peel(expression.right)
      if (right.expanded || right.factors.length > 0 || right.powers.size > 0) {
        return { coefficient: Exact.one(), powers: new Map(), factors: [expression], expanded: true }
      }
      const left = peel(expression.left)
      return { ...left, coefficient: left.coefficient.div(right.coefficient), expanded: left.expanded }
    }
    case 'sqrt':
      return { coefficient: Exact.one(), powers: new Map(), factors: [expression], expanded: true }
    case 'pow': {
      const exponent = integerPower(expression.exp)
      if (exponent === 0) return { coefficient: Exact.one(), powers: new Map(), factors: [], expanded: false }
      const base = peel(expression.base)
      return {
        coefficient: raiseExact(base.coefficient, exponent),
        powers: scalePowers(base.powers, exponent),
        factors: repeat(base.factors, exponent),
        expanded: false,
      }
    }
  }
}

function integerPower(expression: Expr): number {
  const value = expandExpression(expression)
  const constant = singleConstant(value)
  if (!constant || !constant.isInteger()) {
    throw new MathInputError('Only non-negative integer powers are supported.')
  }
  const power = constant.asRational().toBigInt()
  if (power < 0n || power > BigInt(LIMITS.maxExponent)) {
    throw new MathInputError('That power is outside the supported range.')
  }
  return Number(power)
}

function raise(base: MultiPolynomial, exponent: number): MultiPolynomial {
  let result = MultiPolynomial.term(Exact.one(), new Map())
  let factor = base
  let remaining = exponent
  while (remaining > 0) {
    if (remaining % 2 === 1) result = result.mul(factor)
    remaining = Math.floor(remaining / 2)
    if (remaining > 0) factor = factor.mul(factor)
  }
  return result
}

function raiseExact(base: Exact, exponent: number): Exact {
  let result = Exact.one()
  let factor = base
  let remaining = exponent
  while (remaining > 0) {
    if (remaining % 2 === 1) result = result.mul(factor)
    remaining = Math.floor(remaining / 2)
    if (remaining > 0) factor = factor.mul(factor)
  }
  return result
}

function singleConstant(polynomial: MultiPolynomial): Exact | null {
  if (polynomial.isZero()) return Exact.zero()
  if (polynomial.terms.size !== 1) return null
  const term = [...polynomial.terms.values()][0]
  if (!term || term.powers.size > 0) return null
  return term.coefficient
}

function monomialKey(powers: Map<string, number>): string {
  return [...powers.entries()]
    .filter((entry) => entry[1] > 0)
    .sort((left, right) => (left[0] < right[0] ? -1 : 1))
    .map(([name, exponent]) => `${name}^${exponent}`)
    .join('*')
}

function cleanPowers(powers: Map<string, number>): Map<string, number> {
  const cleaned = new Map<string, number>()
  for (const [name, exponent] of powers) {
    if (exponent > 0) cleaned.set(name, exponent)
  }
  return cleaned
}

function mergePowers(target: Map<string, number>, extra: Map<string, number>): void {
  for (const [name, exponent] of extra) {
    const sum = (target.get(name) ?? 0) + exponent
    if (sum > LIMITS.maxExponent) throw new MathInputError('That power is outside the supported range.')
    if (sum === 0) target.delete(name)
    else target.set(name, sum)
  }
}

function scalePowers(powers: Map<string, number>, exponent: number): Map<string, number> {
  const scaled = new Map<string, number>()
  for (const [name, power] of powers) {
    const product = power * exponent
    if (product > LIMITS.maxExponent) throw new MathInputError('That power is outside the supported range.')
    if (product > 0) scaled.set(name, product)
  }
  return scaled
}

function repeat(factors: Expr[], times: number): Expr[] {
  const result: Expr[] = []
  for (let count = 0; count < times; count += 1) result.push(...factors)
  return result
}

function guardSize(terms: Map<string, Term>): void {
  if (terms.size > LIMITS.maxExpandedTerms) {
    throw new MathInputError('This expression expands to more terms than the supported limit.')
  }
}
