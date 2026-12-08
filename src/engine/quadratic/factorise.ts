import { absBig, gcd, positiveDivisors } from '../arithmetic/integer.ts'
import { expandInput, integerCoefficients } from '../symbolic/polynomial.ts'
import { Rational } from '../arithmetic/rational.ts'
import { MathInputError } from '../errors.ts'
import { LIMITS } from '../limits.ts'
import { solveQuadratic } from './sumProduct.ts'

export interface LinearFactor {
  a: bigint
  b: bigint
}

export interface IntegerFactorisation {
  content: bigint
  factors: [LinearFactor, LinearFactor]
  canonical: string
  over: 'integers'
}

export function factoriseIntegerQuadratic(
  a: bigint,
  b: bigint,
  c: bigint,
): IntegerFactorisation | null {
  if (a === 0n) throw new MathInputError('The leading coefficient of a quadratic must not be zero.')
  if (
    absBig(a) > LIMITS.maxQuadraticCoefficient ||
    absBig(b) > LIMITS.maxQuadraticCoefficient ||
    absBig(c) > LIMITS.maxQuadraticCoefficient
  ) {
    throw new MathInputError('A coefficient is outside the supported range for integer factorisation.')
  }
  const contentMagnitude = gcd(gcd(absBig(a), absBig(b)), absBig(c))
  const content = (a > 0n ? 1n : -1n) * (contentMagnitude === 0n ? 1n : contentMagnitude)
  const a0 = a / content
  const b0 = b / content
  const c0 = c / content
  const found = findPrimitiveFactors(a0, b0, c0)
  if (!found) return null
  const normalised = normaliseFactors(content, found[0], found[1])
  return {
    content: normalised.content,
    factors: [normalised.first, normalised.second],
    canonical: canonicalFactorisation(normalised.content, normalised.first, normalised.second),
    over: 'integers',
  }
}

export interface AcMethodGuide {
  a: bigint
  b: bigint
  c: bigint
  content: bigint
  primitive: { a: bigint; b: bigint; c: bigint }
  product: bigint
  pair: [bigint, bigint] | null
  factors: IntegerFactorisation | null
  explanation: string
}

/** Explains the AC split. Both orders of a valid pair are mathematically acceptable. */
export function acMethodGuide(a: bigint, b: bigint, c: bigint): AcMethodGuide {
  const factorisation = factoriseIntegerQuadratic(a, b, c)
  const contentMagnitude = gcd(gcd(absBig(a), absBig(b)), absBig(c))
  const content = (a > 0n ? 1n : -1n) * contentMagnitude
  const primitive = { a: a / content, b: b / content, c: c / content }
  const product = a * c
  const pair = integerSplit(a, b, c)
  return {
    a,
    b,
    c,
    content,
    primitive,
    product,
    pair,
    factors: factorisation,
    explanation:
      factorisation && pair
        ? `The middle coefficient can be split into ${pair[0].toString()} and ${pair[1].toString()}, which add to ${b.toString()} and multiply to ${product.toString()}.`
        : 'No integer pair multiplies to AC and adds to B, so the quadratic does not factorise over the integers.',
  }
}

export interface RealFactorisation {
  over: 'reals' | 'complex' | 'integers'
  repeated: boolean
  latex: string
  integer: IntegerFactorisation | null
}

export function factoriseQuadraticRational(a: Rational, b: Rational, c: Rational): RealFactorisation {
  if (a.isInteger() && b.isInteger() && c.isInteger()) {
    const integer = factoriseIntegerQuadratic(a.toBigInt(), b.toBigInt(), c.toBigInt())
    if (integer) {
      return { over: 'integers', repeated: integer.factors[0].a === integer.factors[1].a && integer.factors[0].b === integer.factors[1].b, latex: integer.canonical, integer }
    }
  }
  const solution = solveQuadratic(a, b, c)
  if (solution.classification === 'non-real') {
    return {
      over: 'complex',
      repeated: false,
      latex: `${a.toLatex()}\\left(x - \\left(${solution.larger.toLatex()}\\right)\\right)\\left(x - \\left(${solution.smaller.toLatex()}\\right)\\right)`,
      integer: null,
    }
  }
  const leading = a.toLatex() === '1' ? '' : a.toLatex()
  const left = solution.larger.isZero() ? 'x' : `\\left(x - \\left(${solution.larger.toLatex()}\\right)\\right)`
  const right = solution.smaller.isZero() ? 'x' : `\\left(x - \\left(${solution.smaller.toLatex()}\\right)\\right)`
  const repeated = solution.classification === 'repeated-real'
  return {
    over: 'reals',
    repeated,
    latex: repeated ? `${leading}\\left(x - \\left(${solution.larger.toLatex()}\\right)\\right)^{2}` : `${leading}${left}${right}`,
    integer: null,
  }
}

function integerSplit(a: bigint, b: bigint, c: bigint): [bigint, bigint] | null {
  const product = a * c
  if (product === 0n) return b === 0n ? [0n, 0n] : [0n, b]
  for (const magnitude of positiveDivisors(absBig(product))) {
    for (const sign of [1n, -1n] as const) {
      const first = magnitude * sign
      if (product % first !== 0n) continue
      const second = product / first
      if (first + second === b) return first <= second ? [first, second] : [second, first]
    }
  }
  return null
}

function findPrimitiveFactors(a: bigint, b: bigint, c: bigint): [LinearFactor, LinearFactor] | null {
  const leadingDivisors = positiveDivisors(a)
  if (c === 0n) {
    for (const leading of leadingDivisors) {
      const other = a / leading
      if (b % other !== 0n) continue
      return [
        { a: leading, b: b / other },
        { a: other, b: 0n },
      ]
    }
    return null
  }
  const constantDivisors = positiveDivisors(absBig(c))
  for (const leading of leadingDivisors) {
    const otherLeading = a / leading
    for (const magnitude of constantDivisors) {
      for (const sign of [1n, -1n]) {
        const constant = magnitude * sign
        if (c % constant !== 0n) continue
        const otherConstant = c / constant
        if (leading * otherConstant + constant * otherLeading === b) {
          return [
            { a: leading, b: constant },
            { a: otherLeading, b: otherConstant },
          ]
        }
      }
    }
  }
  return null
}

function normaliseFactors(
  content: bigint,
  first: LinearFactor,
  second: LinearFactor,
): { content: bigint; first: LinearFactor; second: LinearFactor } {
  let nextContent = content
  let left = first
  let right = second
  if (left.a < 0n) {
    left = { a: -left.a, b: -left.b }
    nextContent = -nextContent
  }
  if (right.a < 0n) {
    right = { a: -right.a, b: -right.b }
    nextContent = -nextContent
  }
  if (compareFactors(left, right) > 0) {
    const swap = left
    left = right
    right = swap
  }
  return { content: nextContent, first: left, second: right }
}

function compareFactors(left: LinearFactor, right: LinearFactor): number {
  if (left.a !== right.a) return left.a < right.a ? -1 : 1
  if (left.b !== right.b) return left.b < right.b ? -1 : 1
  return 0
}

export function canonicalFactorisation(content: bigint, first: LinearFactor, second: LinearFactor): string {
  const square = first.a === second.a && first.b === second.b
  const body = square ? `${formatFactor(first)}^2` : `${formatFactor(first)}${formatFactor(second)}`
  if (content === 1n) return body
  if (content === -1n) return `-${body}`
  if (body.startsWith('x') || body.startsWith('(')) return `${content.toString()}${body}`
  return `${content.toString()}${body}`
}

function formatFactor(factor: LinearFactor): string {
  if (factor.b === 0n) return factor.a === 1n ? 'x' : `${factor.a.toString()}x`
  let inside = factor.a === 1n ? 'x' : `${factor.a.toString()}x`
  if (factor.b > 0n) inside += ` + ${factor.b.toString()}`
  else inside += ` - ${(-factor.b).toString()}`
  return `(${inside})`
}

/** Canonical complete integer factorisation of a quadratic expression, or null if none exists. */
export function canonicalIntegerFactor(input: string): string | null {
  const integers = integerCoefficients(expandInput(input))
  if (!integers.ok || integers.coeffs.length !== 3) return null
  const constant = integers.coeffs[0]
  const linear = integers.coeffs[1]
  const leading = integers.coeffs[2]
  if (constant === undefined || linear === undefined || leading === undefined) return null
  return factoriseIntegerQuadratic(leading, linear, constant)?.canonical ?? null
}

export function polynomialFromIntegers(a: bigint, b: bigint, c: bigint): string {
  return `${formatSigned(a, 2)}${formatSigned(b, 1, true)}${formatSigned(c, 0, true)}`.replace(/^\+/, '')
}

function formatSigned(coefficient: bigint, power: number, forceSign = false): string {
  if (coefficient === 0n) return ''
  const sign = coefficient < 0n ? '-' : forceSign ? '+' : ''
  const magnitude = absBig(coefficient)
  const number = magnitude === 1n && power > 0 ? '' : magnitude.toString()
  const variable = power === 0 ? '' : power === 1 ? 'x' : `x^${power}`
  return `${sign}${number}${variable}`
}
