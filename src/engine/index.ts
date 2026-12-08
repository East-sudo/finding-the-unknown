export { MathInputError } from './errors.ts'
export { LIMITS, SUPPORTED_INPUT_SYNTAX } from './limits.ts'
export { Rational } from './arithmetic/rational.ts'
export { Exact } from './arithmetic/exact.ts'
export {
  gcd,
  lcm,
  isqrt,
  isPerfectSquare,
  isPrime,
  primeFactorisation,
  positiveDivisors,
  positiveFactorReport,
  signedIntegerPairs,
  compositeSplits,
  sameParity,
  simplifyRadical,
  sortFactorPairs,
  formatPrimePowers,
} from './arithmetic/integer.ts'
export { parseExpression, evaluateInput, normaliseMathInput } from './symbolic/expression.ts'
export { Polynomial, expandInput, polynomialsEquivalent, expressionToPolynomial } from './symbolic/polynomial.ts'
export { solveSumProduct, solveQuadratic, discriminantOf, pairsEqual } from './quadratic/sumProduct.ts'
export {
  factoriseIntegerQuadratic,
  factoriseQuadraticRational,
  acMethodGuide,
  canonicalFactorisation,
} from './quadratic/factorise.ts'
export { diagnoseExpression, diagnoseNumberPair, parseExactList, canonicalIntegerFactor } from './validation/answers.ts'
export { generateSession, generateSumProduct } from './assessment/generator.ts'
export { summariseScore, masteryFromEvidence, percentage } from './assessment/scoring.ts'
export type { Difficulty } from './assessment/random.ts'
export type { MasteryState, ScoreSummary, MasteryEvidence, ScoredItem } from './assessment/scoring.ts'
export type { SumProductSolution, SolutionClassification, NumberKind } from './quadratic/sumProduct.ts'
