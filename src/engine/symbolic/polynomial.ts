import { Exact } from '../arithmetic/exact.ts'
import { MathInputError } from '../errors.ts'
import { LIMITS } from '../limits.ts'
import { type Expr, parseExpression } from './expression.ts'
import { multiEquivalent } from './multivariate.ts'

/** Coefficients run from the constant term upwards. The zero polynomial has degree −1. */
export class Polynomial {
  readonly coeffs: readonly Exact[]

  private constructor(coeffs: readonly Exact[]) {
    this.coeffs = trim(coeffs)
  }

  static zero(): Polynomial {
    return new Polynomial([])
  }

  static one(): Polynomial {
    return new Polynomial([Exact.one()])
  }

  static constant(value: Exact): Polynomial {
    return new Polynomial([value])
  }

  static variable(): Polynomial {
    return new Polynomial([Exact.zero(), Exact.one()])
  }

  static fromCoeffs(coeffs: readonly Exact[]): Polynomial {
    return new Polynomial(coeffs)
  }

  degree(): number {
    if (this.coeffs.length === 0) return -1
    return this.coeffs.length - 1
  }

  coefficient(power: number): Exact {
    return this.coeffs[power] ?? Exact.zero()
  }

  isZero(): boolean {
    return this.degree() < 0
  }

  add(other: Polynomial): Polynomial {
    const length = Math.max(this.coeffs.length, other.coeffs.length)
    const coeffs: Exact[] = []
    for (let power = 0; power < length; power += 1) {
      coeffs.push(this.coefficient(power).add(other.coefficient(power)))
    }
    return new Polynomial(coeffs)
  }

  sub(other: Polynomial): Polynomial {
    return this.add(other.scale(Exact.fromInteger(-1n)))
  }

  scale(factor: Exact): Polynomial {
    return new Polynomial(this.coeffs.map((coefficient) => coefficient.mul(factor)))
  }

  mul(other: Polynomial): Polynomial {
    if (this.isZero() || other.isZero()) return Polynomial.zero()
    const coeffs = Array.from({ length: this.degree() + other.degree() + 1 }, () => Exact.zero())
    this.coeffs.forEach((left, leftPower) => {
      other.coeffs.forEach((right, rightPower) => {
        const current = coeffs[leftPower + rightPower]
        if (!current) return
        coeffs[leftPower + rightPower] = current.add(left.mul(right))
      })
    })
    return new Polynomial(coeffs)
  }

  equals(other: Polynomial): boolean {
    if (this.degree() !== other.degree()) return false
    return this.coeffs.every((coefficient, index) => coefficient.eq(other.coefficient(index)))
  }

  toLatex(): string {
    if (this.isZero()) return '0'
    let written = ''
    for (let power = this.degree(); power >= 0; power -= 1) {
      const coefficient = this.coefficient(power)
      if (coefficient.isZero()) continue
      const negative = coefficient.isReal() && coefficient.realSign() < 0
      const magnitude = negative ? coefficient.neg() : coefficient
      const piece = formatCoefficient(magnitude, power)
      if (written === '') written = negative ? `-${piece}` : piece
      else written += negative ? ` - ${piece}` : ` + ${piece}`
    }
    return written
  }
}

function trim(coeffs: readonly Exact[]): Exact[] {
  const copy = coeffs.slice()
  while (copy.length > 0 && copy[copy.length - 1]?.isZero()) copy.pop()
  return copy
}

function formatCoefficient(magnitude: Exact, power: number): string {
  const showNumber = !(magnitude.eq(Exact.one()) && power > 0)
  const number = showNumber ? magnitude.toLatex() : ''
  if (power === 0) return magnitude.toLatex()
  if (power === 1) return `${number}x`
  return `${number}x^{${power}}`
}

export function expressionToPolynomial(expression: Expr): Polynomial {
  switch (expression.type) {
    case 'num':
      return Polynomial.constant(expression.value)
    case 'var':
      if (expression.name !== 'x') {
        throw new MathInputError('The univariate polynomial uses x. Other letters are expanded as a multivariate polynomial.')
      }
      return Polynomial.variable()
    case 'neg':
      return expressionToPolynomial(expression.arg).scale(Exact.fromInteger(-1n))
    case 'add':
      return expression.args.reduce((sum, part) => sum.add(expressionToPolynomial(part)), Polynomial.zero())
    case 'mul':
      return expression.args.reduce((product, part) => product.mul(expressionToPolynomial(part)), Polynomial.one())
    case 'div': {
      const divisor = expressionToPolynomial(expression.right)
      if (divisor.degree() > 0) {
        throw new MathInputError('Division by a non-constant polynomial is not supported.')
      }
      const value = divisor.coefficient(0)
      if (value.isZero()) throw new MathInputError('Division by zero')
      return expressionToPolynomial(expression.left).scale(value.inverse())
    }
    case 'pow': {
      const exponent = expressionToPolynomial(expression.exp)
      if (exponent.degree() > 0 || !exponent.coefficient(0).isInteger()) {
        throw new MathInputError('Only non-negative integer powers of a polynomial are supported.')
      }
      const power = exponent.coefficient(0).asRational().toBigInt()
      if (power < 0n || power > BigInt(LIMITS.maxExponent)) {
        throw new MathInputError('That power is outside the supported range.')
      }
      let result = Polynomial.one()
      let base = expressionToPolynomial(expression.base)
      let remaining = power
      while (remaining > 0n) {
        if (remaining % 2n === 1n) result = result.mul(base)
        remaining /= 2n
        if (remaining > 0n) base = base.mul(base)
      }
      return result
    }
    case 'sqrt': {
      const inner = expressionToPolynomial(expression.arg)
      if (inner.degree() > 0) throw new MathInputError('Square roots of polynomials are not supported.')
      return Polynomial.constant(inner.coefficient(0).sqrt())
    }
  }
}

export function expandInput(input: string): Polynomial {
  return expressionToPolynomial(parseExpression(input))
}

export function polynomialsEquivalent(left: string, right: string): boolean {
  return multiEquivalent(left, right)
}

export function integerCoefficients(polynomial: Polynomial): { ok: true; coeffs: bigint[] } | { ok: false } {
  const coeffs: bigint[] = []
  for (let power = 0; power <= Math.max(polynomial.degree(), 0); power += 1) {
    const coefficient = polynomial.coefficient(power)
    if (!coefficient.isInteger()) return { ok: false }
    coeffs.push(coefficient.isZero() ? 0n : coefficient.asRational().toBigInt())
  }
  return { ok: true, coeffs }
}

