import { Exact } from '../arithmetic/exact.ts'
import { Rational } from '../arithmetic/rational.ts'
import { pairsEqual, solveSumProduct } from '../quadratic/sumProduct.ts'
import { type Difficulty, mulberry32, randomInteger } from './random.ts'

export interface GeneratedSumProduct {
  key: string
  difficulty: Difficulty
  sum: Rational
  product: Rational
  larger: Exact
  smaller: Exact
  classification: 'integer' | 'rational' | 'irrational' | 'complex'
}

export function generateSumProduct(seed: number, difficulty: Difficulty): GeneratedSumProduct {
  const random = mulberry32(seed)
  for (let attempt = 0; attempt < 40; attempt += 1) {
    const candidate = candidateFrom(random, difficulty, attempt)
    if (candidate) return candidate
  }
  return requiredInteger(3n, 8n, difficulty)
}

export function generateSession(options: {
  seed: number
  count: number
  difficulty: Difficulty
}): GeneratedSumProduct[] {
  const questions: GeneratedSumProduct[] = []
  const seen = new Set<string>()
  let salt = 0
  while (questions.length < options.count && salt < options.count * 30) {
    const question = generateSumProduct(options.seed + salt * 997, options.difficulty)
    salt += 1
    if (seen.has(question.key)) continue
    seen.add(question.key)
    questions.push(question)
  }
  if (questions.length < options.count) {
    throw new Error('The generator could not build a session of distinct questions.')
  }
  return questions
}

function candidateFrom(random: () => number, difficulty: Difficulty, attempt: number): GeneratedSumProduct | null {
  if (difficulty === 'advanced' || (difficulty === 'extension' && attempt % 2 === 0)) {
    return irrationalCandidate(random, difficulty)
  }
  if (difficulty === 'extension') return complexCandidate(random)
  const [low, high] =
    difficulty === 'foundation' ? [1, 9] : difficulty === 'gcse' ? [-12, 12] : [-30, 30]
  let first = randomInteger(random, low, high)
  let second = randomInteger(random, low, high)
  if (difficulty === 'foundation' && (first === 0 || second === 0)) return null
  if (first > second) {
    const swap = first
    first = second
    second = swap
  }
  return requiredInteger(BigInt(first), BigInt(second), difficulty)
}

function irrationalCandidate(random: () => number, difficulty: Difficulty): GeneratedSumProduct | null {
  const sum = randomInteger(random, difficulty === 'extension' ? -40 : -20, difficulty === 'extension' ? 40 : 20)
  const odd = Math.abs(sum) % 2 === 1
  const options = odd ? [5, 13, 17, 21, 29, 33, 37, 41] : [8, 12, 20, 24, 28, 40, 44, 48]
  const discriminant = options[randomInteger(random, 0, options.length - 1)] ?? 5
  const numerator = BigInt(sum * sum - discriminant)
  if (numerator % 4n !== 0n) return null
  const product = new Rational(numerator, 4n)
  const solution = solveSumProduct(Rational.fromSafeInteger(sum), product)
  if (solution.kind !== 'irrational') return null
  return pack(solution.sum, solution.product, difficulty, 'irrational')
}

function complexCandidate(random: () => number): GeneratedSumProduct | null {
  const sum = randomInteger(random, -12, 12)
  const magnitude = [4, 16, 36, 64][randomInteger(random, 0, 3)] ?? 4
  const numerator = BigInt(sum * sum + magnitude)
  if (numerator % 4n !== 0n) return null
  const product = new Rational(numerator, 4n)
  const solution = solveSumProduct(Rational.fromSafeInteger(sum), product)
  if (solution.kind !== 'complex') return null
  return pack(solution.sum, solution.product, 'extension', 'complex')
}

function requiredInteger(first: bigint, second: bigint, difficulty: Difficulty): GeneratedSumProduct {
  const sum = Rational.fromBigInt(first + second)
  const product = Rational.fromBigInt(first * second)
  const kind = 'integer' as const
  const packed = pack(sum, product, difficulty, kind)
  const solution = solveSumProduct(sum, product)
  if (!pairsEqual([solution.larger, solution.smaller], [Exact.fromInteger(first), Exact.fromInteger(second)])) {
    throw new Error('Generated integer question failed validation.')
  }
  return packed
}

function pack(
  sum: Rational,
  product: Rational,
  difficulty: Difficulty,
  classification: GeneratedSumProduct['classification'],
): GeneratedSumProduct {
  const solution = solveSumProduct(sum, product)
  if (solution.kind !== classification && classification !== 'rational') {
    throw new Error('Generated question did not have the intended number type.')
  }
  const check = solution.larger.add(solution.smaller)
  const productCheck = solution.larger.mul(solution.smaller)
  if (!check.eq(Exact.rational(sum)) || !productCheck.eq(Exact.rational(product))) {
    throw new Error('Generated solution does not satisfy the original constraints.')
  }
  const key = [solution.smaller.toLatex(), solution.larger.toLatex()].join('|')
  return {
    key,
    difficulty,
    sum,
    product,
    larger: solution.larger,
    smaller: solution.smaller,
    classification: solution.kind,
  }
}
