/**
 * Documented bounds for interactive calculations and student input.
 * These limits keep enumeration responsive on a school laptop while still
 * covering GCSE Higher Tier work and the extension challenges in the course.
 */
export const LIMITS = {
  maxExpressionLength: 400,
  maxTokens: 250,
  maxParseDepth: 32,
  maxExponent: 12,
  /** Distinct single-letter variables in one expanded polynomial. */
  maxVariables: 8,
  /** Terms allowed after expansion. */
  maxExpandedTerms: 256,
  maxIntegerDigits: 40,
  /** Inclusive upper bound for exact factor enumeration in the engine. */
  maxFactorEnumeration: 1_000_000_000_000n,
  /** Suggested upper bound for the interactive factor explorer. */
  maxUiFactorEnumeration: 1_000_000n,
  /** Absolute bound on integer quadratic coefficients for a full factor search. */
  maxQuadraticCoefficient: 1_000_000n,
} as const

export const SUPPORTED_INPUT_SYNTAX = [
  'Integers, including negatives, such as 24 and -13',
  'Decimals such as 0.5, stored exactly as fractions',
  'Fractions written with /, such as 3/4',
  'Square roots written as sqrt(5) or √5',
  'The imaginary unit i, as in 3 + 2i',
  'Parentheses, powers with ^ or the superscripts ² and ³',
  'Single-letter variables other than i, with implicit multiplication such as 11x, 15ab or (x + 3)(x + 8)',
  'i is the imaginary unit, not a variable',
  'Addition, subtraction, multiplication and division',
] as const
