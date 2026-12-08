import { MathInputError } from '../errors.ts'
import { gcd } from './integer.ts'

/** An exact rational number in lowest terms, with a positive denominator. */
export class Rational {
  readonly n: bigint
  readonly d: bigint

  constructor(n: bigint, d: bigint = 1n) {
    if (d === 0n) throw new MathInputError('Division by zero')
    let numerator = n
    let denominator = d
    if (denominator < 0n) {
      numerator = -numerator
      denominator = -denominator
    }
    const divisor = gcd(numerator, denominator)
    this.n = numerator / divisor
    this.d = denominator / divisor
  }

  static zero(): Rational {
    return new Rational(0n, 1n)
  }

  static one(): Rational {
    return new Rational(1n, 1n)
  }

  static fromBigInt(n: bigint): Rational {
    return new Rational(n, 1n)
  }

  static fromSafeInteger(n: number): Rational {
    if (!Number.isSafeInteger(n)) throw new MathInputError('That number is not a safe integer.')
    return new Rational(BigInt(n), 1n)
  }

  /** Parses an integer or decimal string exactly. `0.5` becomes 1/2. */
  static parseDecimal(source: string): Rational {
    const text = source.trim()
    if (!/^[+-]?\d+(\.\d+)?$/.test(text)) {
      throw new MathInputError(`“${source}” is not a decimal or integer.`)
    }
    const negative = text.startsWith('-')
    const unsigned = text.replace(/^[+-]/, '')
    const [whole, fraction = ''] = unsigned.split('.')
    const digits = `${whole}${fraction}`.replace(/^0+(?=\d)/, '')
    const numerator = BigInt((negative ? '-' : '') + (digits === '' ? '0' : digits))
    const denominator = 10n ** BigInt(fraction.length)
    return new Rational(numerator, denominator)
  }

  isZero(): boolean {
    return this.n === 0n
  }

  isOne(): boolean {
    return this.n === 1n && this.d === 1n
  }

  isInteger(): boolean {
    return this.d === 1n
  }

  sign(): -1 | 0 | 1 {
    if (this.n === 0n) return 0
    return this.n > 0n ? 1 : -1
  }

  abs(): Rational {
    return this.n < 0n ? this.neg() : this
  }

  neg(): Rational {
    return new Rational(-this.n, this.d)
  }

  inverse(): Rational {
    if (this.n === 0n) throw new MathInputError('Division by zero')
    return new Rational(this.d, this.n)
  }

  add(other: Rational): Rational {
    return new Rational(this.n * other.d + other.n * this.d, this.d * other.d)
  }

  sub(other: Rational): Rational {
    return this.add(other.neg())
  }

  mul(other: Rational): Rational {
    return new Rational(this.n * other.n, this.d * other.d)
  }

  div(other: Rational): Rational {
    return this.mul(other.inverse())
  }

  pow(exponent: bigint): Rational {
    if (exponent < 0n) return this.pow(-exponent).inverse()
    let result = Rational.one()
    let base: Rational = this
    let remaining = exponent
    while (remaining > 0n) {
      if (remaining % 2n === 1n) result = result.mul(base)
      remaining /= 2n
      if (remaining > 0n) base = base.mul(base)
    }
    return result
  }

  compare(other: Rational): -1 | 0 | 1 {
    const left = this.n * other.d
    const right = other.n * this.d
    if (left === right) return 0
    return left > right ? 1 : -1
  }

  eq(other: Rational): boolean {
    return this.n === other.n && this.d === other.d
  }

  toBigInt(): bigint {
    if (!this.isInteger()) throw new MathInputError('This rational is not an integer.')
    return this.n
  }

  toNumber(): number {
    return Number(this.n) / Number(this.d)
  }

  toLatex(): string {
    if (this.d === 1n) return this.n.toString()
    const sign = this.n < 0n ? '-' : ''
    const numerator = this.n < 0n ? -this.n : this.n
    return `${sign}\\dfrac{${numerator.toString()}}{${this.d.toString()}}`
  }

  toString(): string {
    return this.d === 1n ? this.n.toString() : `${this.n.toString()}/${this.d.toString()}`
  }
}
