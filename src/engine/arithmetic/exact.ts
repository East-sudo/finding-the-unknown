import { MathInputError } from '../errors.ts'
import { isqrt, lcm, simplifyRadical } from './integer.ts'
import { Rational } from './rational.ts'

type TermMap = Map<bigint, Rational>

function compact(terms: TermMap): TermMap {
  const cleaned = new Map<bigint, Rational>()
  for (const [radicand, coefficient] of terms) {
    if (!coefficient.isZero() && radicand > 0n) {
      const current = cleaned.get(radicand) ?? Rational.zero()
      const sum = current.add(coefficient)
      if (!sum.isZero()) cleaned.set(radicand, sum)
    }
  }
  return cleaned
}

function addMaps(left: TermMap, right: TermMap): TermMap {
  const result = new Map(left)
  for (const [radicand, coefficient] of right) {
    const current = result.get(radicand) ?? Rational.zero()
    result.set(radicand, current.add(coefficient))
  }
  return compact(result)
}

function scaleMap(terms: TermMap, factor: Rational): TermMap {
  const result = new Map<bigint, Rational>()
  for (const [radicand, coefficient] of terms) {
    result.set(radicand, coefficient.mul(factor))
  }
  return compact(result)
}

function negateMap(terms: TermMap): TermMap {
  return scaleMap(terms, new Rational(-1n, 1n))
}

function mulMaps(left: TermMap, right: TermMap): TermMap {
  const result = new Map<bigint, Rational>()
  for (const [leftRoot, leftCoefficient] of left) {
    for (const [rightRoot, rightCoefficient] of right) {
      const simplified = simplifyRadical(leftRoot * rightRoot)
      const radicand = simplified.radicand === 0n ? 1n : simplified.radicand
      const coefficient = leftCoefficient
        .mul(rightCoefficient)
        .mul(new Rational(simplified.coefficient, 1n))
      const current = result.get(radicand) ?? Rational.zero()
      result.set(radicand, current.add(coefficient))
    }
  }
  return compact(result)
}

function mapsEqual(left: TermMap, right: TermMap): boolean {
  if (left.size !== right.size) return false
  for (const [radicand, coefficient] of left) {
    const other = right.get(radicand)
    if (!other || !other.eq(coefficient)) return false
  }
  return true
}

/**
 * An exact value in a multiquadratic field, optionally imaginary:
 * a sum of rational multiples of square roots, plus i times another such sum.
 * Quadratic-formula results such as (7 + √5)/2 stay exact.
 */
export class Exact {
  private readonly real: TermMap
  private readonly imag: TermMap

  private constructor(real: TermMap, imag: TermMap) {
    this.real = compact(real)
    this.imag = compact(imag)
  }

  static zero(): Exact {
    return new Exact(new Map(), new Map())
  }

  static one(): Exact {
    return Exact.rational(Rational.one())
  }

  static fromInteger(value: bigint): Exact {
    return Exact.rational(Rational.fromBigInt(value))
  }

  static rational(value: Rational): Exact {
    if (value.isZero()) return Exact.zero()
    return new Exact(new Map([[1n, value]]), new Map())
  }

  /** A rational multiple of √radicand, simplified. */
  static term(radicand: bigint, coefficient: Rational): Exact {
    if (coefficient.isZero() || radicand === 0n) return Exact.zero()
    if (radicand < 0n) throw new MathInputError('A real radical cannot have a negative radicand.')
    const simplified = simplifyRadical(radicand)
    const scaled = coefficient.mul(Rational.fromBigInt(simplified.coefficient))
    if (scaled.isZero()) return Exact.zero()
    return new Exact(new Map([[simplified.radicand, scaled]]), new Map())
  }

  static i(): Exact {
    return new Exact(new Map(), new Map([[1n, Rational.one()]]))
  }

  static fromTerms(real: TermMap, imag: TermMap): Exact {
    return new Exact(real, imag)
  }

  static sqrtOfRational(value: Rational): Exact {
    if (value.isZero()) return Exact.zero()
    const negative = value.sign() < 0
    const magnitude = value.abs()
    const simplified = simplifyRadical(magnitude.n * magnitude.d)
    const coefficient = new Rational(simplified.coefficient, magnitude.d)
    const real = Exact.term(simplified.radicand, coefficient)
    return negative ? real.timesI() : real
  }

  isZero(): boolean {
    return this.real.size === 0 && this.imag.size === 0
  }

  isReal(): boolean {
    return this.imag.size === 0
  }

  isRational(): boolean {
    if (!this.isReal()) return false
    if (this.real.size === 0) return true
    return this.real.size === 1 && this.real.has(1n)
  }

  isInteger(): boolean {
    return this.isRational() && this.asRational().isInteger()
  }

  asRational(): Rational {
    if (!this.isRational()) throw new MathInputError('This value is not rational.')
    return this.real.get(1n) ?? Rational.zero()
  }

  realTerms(): ReadonlyMap<bigint, Rational> {
    return this.real
  }

  realEntries(): [bigint, Rational][] {
    return [...this.real.entries()]
  }

  imagTerms(): ReadonlyMap<bigint, Rational> {
    return this.imag
  }

  neg(): Exact {
    return new Exact(negateMap(this.real), negateMap(this.imag))
  }

  add(other: Exact): Exact {
    return new Exact(addMaps(this.real, other.real), addMaps(this.imag, other.imag))
  }

  sub(other: Exact): Exact {
    return this.add(other.neg())
  }

  mul(other: Exact): Exact {
    const real = subMaps(mulMaps(this.real, other.real), mulMaps(this.imag, other.imag))
    const imag = addMaps(mulMaps(this.real, other.imag), mulMaps(this.imag, other.real))
    return new Exact(real, imag)
  }

  timesI(): Exact {
    return this.mul(Exact.i())
  }

  conjugate(): Exact {
    return new Exact(this.real, negateMap(this.imag))
  }

  inverse(): Exact {
    if (this.isZero()) throw new MathInputError('Division by zero')
    if (this.isRational()) return Exact.rational(this.asRational().inverse())
    const modulus = this.mul(this.conjugate())
    if (!modulus.isReal()) throw new MathInputError('This exact division is outside the supported grammar.')
    const reciprocal = invertReal(modulus)
    return this.conjugate().mul(reciprocal)
  }

  div(other: Exact): Exact {
    return this.mul(other.inverse())
  }

  eq(other: Exact): boolean {
    return mapsEqual(this.real, other.real) && mapsEqual(this.imag, other.imag)
  }

  /** Exact sign of a real value. */
  realSign(): -1 | 0 | 1 {
    if (!this.isReal()) throw new MathInputError('A non-real number has no real sign.')
    const terms = [...this.real.entries()]
    if (terms.length === 0) return 0
    if (terms.length === 1) return terms[0][1].sign()
    if (terms.length === 2) return signOfTwoTerms(terms[0], terms[1])
    return approximateSign(terms)
  }

  compareReal(other: Exact): -1 | 0 | 1 {
    return this.sub(other).realSign()
  }

  sqrt(): Exact {
    if (!this.isReal()) throw new MathInputError('Square root of a non-real value is not available in this course input.')
    if (!this.isRational()) {
      throw new MathInputError('This square root does not simplify within the supported exact forms.')
    }
    return Exact.sqrtOfRational(this.asRational())
  }

  toApprox(): { real: number; imag: number } {
    return {
      real: approximateMap(this.real),
      imag: approximateMap(this.imag),
    }
  }

  toLatex(): string {
    if (this.isZero()) return '0'
    const realLatex = this.real.size === 0 ? null : formatReal(this.real)
    const imagLatex = this.imag.size === 0 ? null : appendI(formatReal(this.imag))
    if (realLatex === null) return imagLatex ?? '0'
    if (imagLatex === null) return realLatex
    if (imagLatex.startsWith('-')) return `${realLatex} - ${imagLatex.slice(1)}`
    return `${realLatex} + ${imagLatex}`
  }
}

function subMaps(left: TermMap, right: TermMap): TermMap {
  return addMaps(left, negateMap(right))
}

function invertReal(value: Exact): Exact {
  if (!value.isReal() || value.isZero()) throw new MathInputError('Division by zero')
  if (value.isRational()) return Exact.rational(value.asRational().inverse())
  const terms = value.realEntries()
  if (terms.length === 1) {
    const [radicand, coefficient] = terms[0]
    const denominator = coefficient.mul(Rational.fromBigInt(radicand))
    return Exact.term(radicand, denominator.inverse())
  }
  if (terms.length === 2) {
    const rational = terms.find(([radicand]) => radicand === 1n)
    const irrational = terms.find(([radicand]) => radicand !== 1n)
    if (rational && irrational) {
      const p = rational[1]
      const r = irrational[0]
      const q = irrational[1]
      const norm = p.mul(p).sub(q.mul(q).mul(Rational.fromBigInt(r)))
      if (norm.isZero()) throw new MathInputError('Division by zero')
      const scale = norm.inverse()
      return Exact.fromTerms(
        new Map<bigint, Rational>([
          [1n, p.mul(scale)],
          [r, q.neg().mul(scale)],
        ]),
        new Map(),
      )
    }
    const [first, second] = terms
    const norm = first[1]
      .mul(first[1])
      .mul(Rational.fromBigInt(first[0]))
      .sub(second[1].mul(second[1]).mul(Rational.fromBigInt(second[0])))
    if (norm.isZero()) throw new MathInputError('Division by zero')
    const scale = norm.inverse()
    return Exact.fromTerms(
      new Map<bigint, Rational>([
        [first[0], first[1].mul(scale)],
        [second[0], second[1].neg().mul(scale)],
      ]),
      new Map(),
    )
  }
  throw new MathInputError('This exact division is outside the supported grammar.')
}

function signOfTwoTerms(
  first: [bigint, Rational],
  second: [bigint, Rational],
): -1 | 0 | 1 {
  const leftSquare = first[1].mul(first[1]).mul(Rational.fromBigInt(first[0]))
  const rightSquare = second[1].mul(second[1]).mul(Rational.fromBigInt(second[0]))
  if (first[1].sign() === 0) return second[1].sign()
  if (second[1].sign() === 0) return first[1].sign()
  if (first[1].sign() === second[1].sign()) return first[1].sign()
  const comparison = leftSquare.compare(rightSquare)
  if (comparison === 0) return 0
  return comparison > 0 ? first[1].sign() : second[1].sign()
}

function approximateSign(terms: [bigint, Rational][]): -1 | 0 | 1 {
  const scale = 10n ** 24n
  let numerator = 0n
  let denominator = 1n
  for (const [radicand, coefficient] of terms) {
    const root = isqrt(radicand * scale * scale)
    const pieceNumerator = coefficient.n * root
    const pieceDenominator = coefficient.d * scale
    numerator = numerator * pieceDenominator + pieceNumerator * denominator
    denominator *= pieceDenominator
  }
  const threshold = denominator / (10n ** 12n)
  const magnitude = numerator < 0n ? -numerator : numerator
  if (magnitude <= threshold) return 0
  return numerator > 0n ? 1 : -1
}

function approximateMap(terms: TermMap): number {
  let total = 0
  for (const [radicand, coefficient] of terms) {
    total += coefficient.toNumber() * Math.sqrt(Number(radicand))
  }
  return total
}

function formatReal(terms: TermMap): string {
  const entries = [...terms.entries()].sort((left, right) => {
    if (left[0] === 1n) return -1
    if (right[0] === 1n) return 1
    return left[0] < right[0] ? -1 : 1
  })
  let denominator = 1n
  for (const [, coefficient] of entries) denominator = lcm(denominator, coefficient.d)
  const numerators = entries.map(([radicand, coefficient]) => ({
    radicand,
    numerator: coefficient.n * (denominator / coefficient.d),
  }))
  const negative = numerators[0]?.numerator !== undefined && numerators[0].numerator < 0n
  const oriented = negative
    ? numerators.map((part) => ({ ...part, numerator: -part.numerator }))
    : numerators
  const body = oriented
    .map((part, index) => formatIntegerTerm(part.numerator, part.radicand, index === 0))
    .join('')
  if (denominator === 1n) return negative ? `-${body}` : body
  return negative ? `-\\dfrac{${body}}{${denominator.toString()}}` : `\\dfrac{${body}}{${denominator.toString()}}`
}

function formatIntegerTerm(numerator: bigint, radicand: bigint, first: boolean): string {
  const negative = numerator < 0n
  const magnitude = negative ? -numerator : numerator
  let body = ''
  if (radicand === 1n) body = magnitude.toString()
  else if (magnitude === 1n) body = `\\sqrt{${radicand.toString()}}`
  else body = `${magnitude.toString()}\\sqrt{${radicand.toString()}}`
  if (first) return body
  return negative ? ` - ${body}` : ` + ${body}`
}

function appendI(latex: string): string {
  const negative = latex.startsWith('-')
  const body = negative ? latex.slice(1) : latex
  const simple = /^(?:\d+|\\sqrt\{\d+\}|\d+\\sqrt\{\d+\}|\\dfrac\{.+\}\{\d+\})$/.test(body)
  if (simple) return `${latex}i`
  return negative ? `-(${body})i` : `(${latex})i`
}
