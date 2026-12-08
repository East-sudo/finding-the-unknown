import { MathInputError } from '../errors.ts'
import { LIMITS } from '../limits.ts'

export function absBig(n: bigint): bigint {
  return n < 0n ? -n : n
}

export function gcd(a: bigint, b: bigint): bigint {
  let x = absBig(a)
  let y = absBig(b)
  while (y !== 0n) {
    const next = x % y
    x = y
    y = next
  }
  return x
}

export function lcm(a: bigint, b: bigint): bigint {
  if (a === 0n || b === 0n) return 0n
  const g = gcd(a, b)
  return absBig(a / g) * absBig(b)
}

/** Floor of the non-negative square root. */
export function isqrt(n: bigint): bigint {
  if (n < 0n) throw new MathInputError('Square root of a negative integer is not real')
  if (n < 2n) return n
  let x = n
  let y = (x + 1n) / 2n
  while (y < x) {
    x = y
    y = (x + n / x) / 2n
  }
  return x
}

export function isPerfectSquare(n: bigint): boolean {
  if (n < 0n) return false
  const root = isqrt(n)
  return root * root === n
}

export function sameParity(a: bigint, b: bigint): boolean {
  return (a - b) % 2n === 0n
}

/**
 * Positive divisors in ascending order.
 * Zero is rejected: every integer divides zero, so the list is not finite in the ordinary sense.
 */
export function positiveDivisors(n: bigint): bigint[] {
  if (n <= 0n) {
    throw new MathInputError(
      n === 0n
        ? 'Zero is excluded from ordinary finite factor enumeration because every integer divides zero.'
        : 'Factor enumeration expects a positive integer.',
    )
  }
  if (n > LIMITS.maxFactorEnumeration) {
    throw new MathInputError(
      `This integer is above the supported enumeration limit of ${LIMITS.maxFactorEnumeration.toString()}.`,
    )
  }
  const small: bigint[] = []
  const large: bigint[] = []
  const root = isqrt(n)
  for (let i = 1n; i <= root; i++) {
    if (n % i === 0n) {
      small.push(i)
      const other = n / i
      if (other !== i) large.push(other)
    }
  }
  large.reverse()
  return small.concat(large)
}

export function isPrime(n: bigint): boolean {
  if (n <= 1n) return false
  if (n <= 3n) return true
  if (n % 2n === 0n || n % 3n === 0n) return false
  if (n > LIMITS.maxFactorEnumeration) {
    throw new MathInputError('This integer is above the supported range for a primality test.')
  }
  const root = isqrt(n)
  for (let i = 5n; i <= root; i += 6n) {
    if (n % i === 0n || n % (i + 2n) === 0n) return false
  }
  return true
}

export interface PrimePower {
  prime: bigint
  exponent: number
}

export function primeFactorisation(n: bigint): PrimePower[] {
  if (n <= 0n) {
    throw new MathInputError(
      n === 0n
        ? 'Zero has no prime factorisation in the ordinary sense.'
        : 'Prime factorisation is defined here for positive integers.',
    )
  }
  if (n === 1n) return []
  if (n > LIMITS.maxFactorEnumeration) {
    throw new MathInputError('This integer is above the supported range for prime factorisation.')
  }
  const factors: PrimePower[] = []
  let rest = n
  const absorb = (prime: bigint) => {
    if (rest % prime !== 0n) return
    let exponent = 0
    while (rest % prime === 0n) {
      rest /= prime
      exponent += 1
    }
    factors.push({ prime, exponent })
  }
  absorb(2n)
  absorb(3n)
  let p = 5n
  while (p * p <= rest) {
    absorb(p)
    absorb(p + 2n)
    p += 6n
  }
  if (rest > 1n) factors.push({ prime: rest, exponent: 1 })
  return factors
}

/** n = square² × squareFree, with squareFree square-free and non-negative. */
export function simplifyRadical(n: bigint): { coefficient: bigint; radicand: bigint } {
  if (n < 0n) throw new MathInputError('A real radical expects a non-negative integer.')
  if (n === 0n) return { coefficient: 0n, radicand: 0n }
  let coefficient = 1n
  let radicand = 1n
  let rest = n
  const absorb = (prime: bigint) => {
    let count = 0n
    while (rest % prime === 0n) {
      rest /= prime
      count += 1n
    }
    if (count > 0n) {
      coefficient *= prime ** (count / 2n)
      if (count % 2n === 1n) radicand *= prime
    }
  }
  absorb(2n)
  absorb(3n)
  let p = 5n
  while (p * p <= rest) {
    absorb(p)
    absorb(p + 2n)
    p += 6n
  }
  if (rest > 1n) {
    const root = isqrt(rest)
    if (root * root === rest) coefficient *= root
    else radicand *= rest
  }
  return { coefficient, radicand }
}

export interface FactorPair {
  smaller: bigint
  larger: bigint
  sum: bigint
  difference: bigint
  product: bigint
}

export interface PositiveFactorReport {
  status: 'ok' | 'zero' | 'invalid'
  message?: string
  value?: bigint
  prime: boolean
  composite: boolean
  unit: boolean
  divisors: bigint[]
  pairs: FactorPair[]
  squareRootFloor?: bigint
  perfectSquare: boolean
  largestDivisorToTest?: bigint
  primeFactors: PrimePower[]
}

export function positiveFactorReport(n: bigint): PositiveFactorReport {
  if (n === 0n) {
    return {
      status: 'zero',
      message:
        'Zero is handled separately. Every integer is a factor of zero, so there is no finite list of positive factor pairs.',
      prime: false,
      composite: false,
      unit: false,
      divisors: [],
      pairs: [],
      perfectSquare: false,
      primeFactors: [],
    }
  }
  if (n < 0n) {
    return {
      status: 'invalid',
      message: 'Enter a positive integer. Negative products are studied through signed factor pairs, not this table.',
      prime: false,
      composite: false,
      unit: false,
      divisors: [],
      pairs: [],
      perfectSquare: false,
      primeFactors: [],
    }
  }
  const divisors = positiveDivisors(n)
  const root = isqrt(n)
  const pairs: FactorPair[] = []
  for (const divisor of divisors) {
    if (divisor > root) break
    const other = n / divisor
    pairs.push({
      smaller: divisor,
      larger: other,
      sum: divisor + other,
      difference: other - divisor,
      product: n,
    })
  }
  const prime = isPrime(n)
  return {
    status: 'ok',
    value: n,
    prime,
    composite: n > 1n && !prime,
    unit: n === 1n,
    divisors,
    pairs,
    squareRootFloor: root,
    perfectSquare: root * root === n,
    largestDivisorToTest: root,
    primeFactors: primeFactorisation(n),
  }
}

export type PairSort = 'factor' | 'sum' | 'difference'

export function sortFactorPairs(pairs: readonly FactorPair[], sort: PairSort): FactorPair[] {
  const copy = pairs.slice()
  copy.sort((left, right) => {
    const key = sort === 'sum' ? 'sum' : sort === 'difference' ? 'difference' : 'smaller'
    if (left[key] !== right[key]) return left[key] < right[key] ? -1 : 1
    if (left.smaller !== right.smaller) return left.smaller < right.smaller ? -1 : 1
    return 0
  })
  return copy
}

/** Non-trivial splits for a prime-factor tree. Primes and 1 return an empty list. */
export function compositeSplits(n: bigint): FactorPair[] {
  if (n <= 1n) return []
  const report = positiveFactorReport(n)
  return report.pairs.filter((pair) => pair.smaller > 1n && pair.larger > 1n)
}

export interface SignedPair {
  first: bigint
  second: bigint
  sum: bigint
  product: bigint
}

/** Unordered signed pairs of integers whose product is the given integer. */
export function signedIntegerPairs(product: bigint): SignedPair[] {
  if (product === 0n) return []
  const magnitude = positiveFactorReport(absBig(product))
  const pairs: SignedPair[] = []
  for (const pair of magnitude.pairs) {
    if (product > 0n) {
      pairs.push(signed(pair.smaller, pair.larger))
      pairs.push(signed(-pair.larger, -pair.smaller))
    } else {
      pairs.push(signed(-pair.smaller, pair.larger))
      if (pair.smaller !== pair.larger) pairs.push(signed(pair.smaller, -pair.larger))
    }
  }
  return pairs
}

function signed(first: bigint, second: bigint): SignedPair {
  const left = first <= second ? first : second
  const right = first <= second ? second : first
  return { first: left, second: right, sum: left + right, product: left * right }
}

export function formatPrimePowers(factors: readonly PrimePower[]): string {
  if (factors.length === 0) return '1'
  return factors
    .map((factor) =>
      factor.exponent === 1 ? factor.prime.toString() : `${factor.prime.toString()}^{${factor.exponent}}`,
    )
    .join(' \\times ')
}
