import type { GlossaryEntry } from '../types/course.ts'

export const glossary: GlossaryEntry[] = [
  { id: 'unknown', term: 'unknown', definition: 'A number we are trying to determine. It is unknown as a value, not unknowable.', concept: 'constraints', chapterId: 'nature' },
  { id: 'constraint', term: 'constraint', definition: 'A condition a number must satisfy, such as an equation. Two constraints can determine a pair that one constraint leaves free.', concept: 'constraints', chapterId: 'nature' },
  { id: 'sum', term: 'sum', definition: 'The result of adding. For two numbers a and b the sum is a + b, written S.', concept: 'constraints', chapterId: 'nature' },
  { id: 'product', term: 'product', definition: 'The result of multiplying. For two numbers a and b the product is ab, written P.', concept: 'constraints', chapterId: 'nature' },
  { id: 'solution', term: 'solution', definition: 'A value, or pair of values, that satisfies every constraint of a problem. A candidate is not a solution until it has been checked.', concept: 'constraints', chapterId: 'nature' },
  { id: 'factor', term: 'factor', definition: 'A factor of a number divides it exactly. In a factor pair, the two factors multiply to the original number.', concept: 'factor-pairs', chapterId: 'enumeration' },
  { id: 'factor-pair', term: 'factor pair', definition: 'Two numbers whose product is a given number. This course treats unordered pairs, so 3 and 8 is the same pair as 8 and 3.', concept: 'factor-pairs', chapterId: 'enumeration' },
  { id: 'prime', term: 'prime number', definition: 'An integer greater than 1 whose only positive divisors are 1 and itself. The number 1 is not prime.', concept: 'divisibility', chapterId: 'enumeration' },
  { id: 'composite', term: 'composite number', definition: 'An integer greater than 1 that is not prime. It has a positive factor other than 1 and itself.', concept: 'divisibility', chapterId: 'enumeration' },
  { id: 'prime-factorisation', term: 'prime factorisation', definition: 'An expression of a positive integer as a product of primes. The primes are unique apart from order.', concept: 'divisibility', chapterId: 'enumeration' },
  { id: 'square-root', term: 'square root', definition: 'A non-negative number whose square is the given number. The floor of √P is the last smaller factor that an exhaustive positive search must test.', concept: 'square-root-bound', chapterId: 'enumeration' },
  { id: 'identity', term: 'identity', definition: 'An equation that is true for all values in its domain, not only for the unknown numbers in one problem.', concept: 'identities', chapterId: 'direct' },
  { id: 'discriminant', term: 'discriminant', definition: 'For a sum S and product P, D = S² − 4P. It equals (a − b)², so its sign decides whether real numbers exist.', concept: 'discriminant', chapterId: 'discriminant' },
  { id: 'midpoint', term: 'midpoint', definition: 'The number halfway between two numbers. It is half their sum.', concept: 'midpoint', chapterId: 'direct' },
  { id: 'rational', term: 'rational number', definition: 'A number that can be written as an integer divided by a non-zero integer.', concept: 'number-classification', chapterId: 'discriminant' },
  { id: 'irrational', term: 'irrational number', definition: 'A real number that is not rational. A simple example arising here is √5.', concept: 'number-classification', chapterId: 'discriminant' },
  { id: 'real', term: 'real number', definition: 'A number on the number line. Real numbers include integers, other rationals and irrationals.', concept: 'number-classification', chapterId: 'discriminant' },
  { id: 'complex', term: 'complex number', definition: 'A number of the form x + yi with i² = −1. Non-real complex numbers are an extension beyond the GCSE core of this course.', concept: 'complex-numbers', chapterId: 'discriminant' },
  { id: 'quadratic', term: 'quadratic', definition: 'A polynomial of degree 2, or an equation asking when such a polynomial is zero.', concept: 'quadratic-roots', chapterId: 'quadratic' },
  { id: 'root', term: 'root', definition: 'A value of x that makes a polynomial equal zero. The roots of x² − Sx + P are the unknown numbers with sum S and product P.', concept: 'quadratic-roots', chapterId: 'quadratic' },
  { id: 'monic', term: 'monic', definition: 'A polynomial whose leading coefficient is 1, such as x² + 11x + 24.', concept: 'monic-factorisation', chapterId: 'factorisation' },
  { id: 'factorisation', term: 'factorisation', definition: 'Writing an expression as a product. Complete integer factorisation leaves no common factor inside a linear bracket.', concept: 'monic-factorisation', chapterId: 'factorisation' },
  { id: 'bracket-constant', term: 'bracket constant', definition: 'A number added to x inside a bracket, such as 3 in (x + 3). It is the negation of the corresponding root.', concept: 'bracket-roots', chapterId: 'factorisation' },
  { id: 'common-factor', term: 'common factor', definition: 'A factor shared by every term, or by the coefficients inside one bracket. Extracting it is part of a complete factorisation.', concept: 'common-factors', chapterId: 'factorisation' },
  { id: 'ac-method', term: 'AC method', definition: 'A method for Ax² + Bx + C that splits B into two integers which add to B and multiply to AC, then factors by grouping.', concept: 'non-monic-factorisation', chapterId: 'factorisation' },
  { id: 'arithmetic-mean', term: 'arithmetic mean', definition: 'For two numbers, half their sum. For positive numbers it is at least the geometric mean.', concept: 'area-perimeter', chapterId: 'patterns' },
  { id: 'geometric-mean', term: 'geometric mean', definition: 'For two positive numbers, the square root of their product.', concept: 'area-perimeter', chapterId: 'patterns' },
  { id: 'vieta', term: "Vieta's formulas", definition: 'The sum of the roots of Ax² + Bx + C = 0 is −B/A, and the product is C/A, provided A ≠ 0.', concept: 'vieta', chapterId: 'quadratic' },
]

export function glossaryById(id: string): GlossaryEntry | undefined {
  return glossary.find((entry) => entry.id === id)
}
