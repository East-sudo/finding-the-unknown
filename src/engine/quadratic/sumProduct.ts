import { Exact } from '../arithmetic/exact.ts'
import { Rational } from '../arithmetic/rational.ts'
import { sameParity } from '../arithmetic/integer.ts'

export type SolutionClassification = 'two-distinct-real' | 'repeated-real' | 'non-real'
export type NumberKind = 'integer' | 'rational' | 'irrational' | 'complex'

export interface SumProductSolution {
  sum: Rational
  product: Rational
  discriminant: Rational
  classification: SolutionClassification
  kind: NumberKind
  /** The greater real number, or the conjugate with non-negative imaginary part. */
  larger: Exact
  smaller: Exact
  midpoint: Exact
  absoluteDifference: Exact
  perfectSquareDiscriminant: boolean
  sameParityWhenInteger: boolean | null
  exactLatex: string
  approximate: { larger: { real: number; imag: number }; smaller: { real: number; imag: number } }
}

export function discriminantOf(sum: Rational, product: Rational): Rational {
  return sum.mul(sum).sub(new Rational(4n, 1n).mul(product))
}

/**
 * Solves a + b = sum and ab = product.
 * The larger real solution is (sum + √D)/2. Non-real solutions are the conjugate pair
 * (sum ± i√(-D))/2.
 */
export function solveSumProduct(sum: Rational, product: Rational): SumProductSolution {
  const discriminant = discriminantOf(sum, product)
  const midpoint = Exact.rational(new Rational(sum.n, sum.d * 2n))

  if (discriminant.sign() < 0) {
    const imaginaryMagnitude = Exact.sqrtOfRational(discriminant.neg()).mul(Exact.rational(new Rational(1n, 2n)))
    const larger = midpoint.add(imaginaryMagnitude.timesI())
    const smaller = midpoint.sub(imaginaryMagnitude.timesI())
    return finish(sum, product, discriminant, 'non-real', 'complex', larger, smaller, midpoint, imaginaryMagnitude.mul(Exact.fromInteger(2n)), false, null)
  }

  const root = Exact.sqrtOfRational(discriminant)
  const larger = midpoint.add(root.mul(Exact.rational(new Rational(1n, 2n))))
  const smaller = midpoint.sub(root.mul(Exact.rational(new Rational(1n, 2n))))
  const classification = discriminant.isZero() ? 'repeated-real' : 'two-distinct-real'
  const kind = numberKind(larger, smaller)
  const parity =
    sum.isInteger() && product.isInteger() && root.isInteger()
      ? sameParity(sum.toBigInt(), root.asRational().toBigInt())
      : null
  return finish(sum, product, discriminant, classification, kind, larger, smaller, midpoint, root, root.isRational(), parity)
}

export function solveQuadratic(a: Rational, b: Rational, c: Rational): SumProductSolution {
  if (a.isZero()) throw new Error('The leading coefficient of a quadratic must not be zero.')
  const discriminant = b.mul(b).sub(new Rational(4n).mul(a).mul(c))
  const denominator = a.mul(new Rational(2n))
  const midpoint = Exact.rational(b.neg().div(denominator))
  if (discriminant.sign() < 0) {
    const imaginary = Exact.sqrtOfRational(discriminant.neg()).div(Exact.rational(denominator))
    const larger = midpoint.add(imaginary.timesI())
    const smaller = midpoint.sub(imaginary.timesI())
    return {
      sum: b.neg().div(a),
      product: c.div(a),
      discriminant,
      classification: 'non-real',
      kind: 'complex',
      larger,
      smaller,
      midpoint,
      absoluteDifference: imaginary.mul(Exact.fromInteger(2n)),
      perfectSquareDiscriminant: false,
      sameParityWhenInteger: null,
      exactLatex: pairLatex(larger, smaller),
      approximate: { larger: larger.toApprox(), smaller: smaller.toApprox() },
    }
  }
  const root = Exact.sqrtOfRational(discriminant).div(Exact.rational(denominator.abs()))
  const signedRoot = denominator.sign() < 0 ? root.neg() : root
  const first = midpoint.add(signedRoot)
  const second = midpoint.sub(signedRoot)
  const ordered = orderPair(first, second)
  const classification = discriminant.isZero() ? 'repeated-real' : 'two-distinct-real'
  return {
    sum: b.neg().div(a),
    product: c.div(a),
    discriminant,
    classification,
    kind: numberKind(ordered.larger, ordered.smaller),
    larger: ordered.larger,
    smaller: ordered.smaller,
    midpoint,
    absoluteDifference: ordered.larger.sub(ordered.smaller),
    perfectSquareDiscriminant: Exact.sqrtOfRational(discriminant).isRational(),
    sameParityWhenInteger: null,
    exactLatex: pairLatex(ordered.larger, ordered.smaller),
    approximate: { larger: ordered.larger.toApprox(), smaller: ordered.smaller.toApprox() },
  }
}

export function pairsEqual(left: readonly [Exact, Exact], right: readonly [Exact, Exact]): boolean {
  return (
    (left[0].eq(right[0]) && left[1].eq(right[1])) ||
    (left[0].eq(right[1]) && left[1].eq(right[0]))
  )
}

function finish(
  sum: Rational,
  product: Rational,
  discriminant: Rational,
  classification: SolutionClassification,
  kind: NumberKind,
  larger: Exact,
  smaller: Exact,
  midpoint: Exact,
  absoluteDifference: Exact,
  perfectSquareDiscriminant: boolean,
  sameParityWhenInteger: boolean | null,
): SumProductSolution {
  return {
    sum,
    product,
    discriminant,
    classification,
    kind,
    larger,
    smaller,
    midpoint,
    absoluteDifference,
    perfectSquareDiscriminant,
    sameParityWhenInteger,
    exactLatex: pairLatex(larger, smaller),
    approximate: { larger: larger.toApprox(), smaller: smaller.toApprox() },
  }
}

function numberKind(larger: Exact, smaller: Exact): NumberKind {
  if (!larger.isReal() || !smaller.isReal()) return 'complex'
  if (larger.isInteger() && smaller.isInteger()) return 'integer'
  if (larger.isRational() && smaller.isRational()) return 'rational'
  return 'irrational'
}

function orderPair(first: Exact, second: Exact): { larger: Exact; smaller: Exact } {
  if (!first.isReal() || !second.isReal()) return { larger: first, smaller: second }
  return first.compareReal(second) >= 0 ? { larger: first, smaller: second } : { larger: second, smaller: first }
}

function pairLatex(larger: Exact, smaller: Exact): string {
  if (larger.eq(smaller)) return larger.toLatex()
  return `${larger.toLatex()}\\ \\text{and}\\ ${smaller.toLatex()}`
}
