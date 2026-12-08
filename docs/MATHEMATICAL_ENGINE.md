# Mathematical engine

The engine is in `src/engine`. Presentation components call it. They do not reimplement the arithmetic.

## Exact values

`Rational` is a reduced fraction of `BigInt` values with a positive denominator. Decimals are parsed as exact fractions. `Exact` is a sum of rational multiples of square roots, plus an optional imaginary part. Quadratic solutions stay in that form. A display such as `(7 + √5)/2` is the exact value. A separate approximation is shown beside it.

Nested square roots that do not simplify raise `MathInputError` rather than being replaced by a float.

## Capabilities

The engine provides gcd, lcm, positive divisors, unordered factor pairs, prime detection, prime factorisation, integer square roots, perfect-square tests, radical simplification, sum-and-product solving, discriminants, quadratic roots, polynomial expansion, exact polynomial comparison, integer factorisation, real factorisation, complex roots, solution classification, an AC-method split, and answer diagnosis.

`1` is neither prime nor composite. `0` is not given a finite factor list. A square factor pair is listed once. Reversed pairs are the same unordered pair.

Integer factorisation extracts the content and writes primitive linear factors. `(x + 6)^2` is complete. An expanded polynomial, a remaining common factor such as `(3x + 6)(x + 5)`, or a constant multiple left inside a bracket is not.

## Parser

Student input is read by a recursive-descent parser in `src/engine/symbolic/expression.ts`. It builds an expression tree. `eval` and `Function` are not used.

```
expression = term (('+' | '-') term)*
term       = factor (('*' | '/') factor)*
factor     = ('+' | '-') factor | primary ('^' factor)?
primary    = number | letter | 'i' | 'sqrt' primary | 'sqrt(' expression ')' | '(' expression ')'
```

A letter is one of `a`–`z` or `A`–`Z` except `i`. `i` is the imaginary unit. `sqrt` is the only multi-letter name. Other words are read one letter at a time, so `15ab` means `15*a*b`. Explicit `*` is also accepted. Powers are non-negative integers, including zero. A unicode minus and the superscripts ² and ³ are normalised before parsing.

The expanded value is a map from monomials to exact coefficients, in `src/engine/symbolic/multivariate.ts`. Two expressions are equivalent when those maps agree. Order of factors and terms does not matter. The older univariate `Polynomial` type remains for quadratic factorisation in `x`.

Limits, from `src/engine/limits.ts`:

| Limit | Value |
| --- | --- |
| Expression length | 400 characters |
| Tokens | 250 |
| Parse depth | 32 |
| Exponent | 12 |
| Variables in one polynomial | 8 |
| Terms after expansion | 256 |
| Integer digits | 40 |
| Engine factor enumeration | 10¹² |
| Interactive factor explorer | 1 to 1,000,000 |
| Prime-factor tree interaction | up to 100,000 |
| Integer quadratic coefficients | absolute value up to 1,000,000 |

Factor arrays draw a cell for each unit only up to 80 cells. Larger products are drawn as a scaled rectangle.

## Answer checking

`diagnoseNumberPair` compares an unordered pair with the exact solution and classifies several wrong turns: the wrong sign relationship, the correct product with the wrong sum, the correct sum with the wrong product, a failure to divide by two, using the discriminant as if it were a root, and offering real numbers for a non-real problem.

`diagnoseExpression` expands both sides and compares exact coefficients. Equivalent order is accepted. Complete factorisation is a separate requirement from mere equivalence.

Mode `expanded` accepts an equivalent polynomial written as a sum of monomials, including a linear sum such as `3x + 12`. A product that still contains a bracket is rejected. Mode `common-factor` is for extracting a shared numerical and algebraic factor. The answer must be equivalent, written as a product rather than a sum, and the bracket that remains must have integer coefficients with no shared numerical or algebraic factor. `5a(3b + 2)` and `(3b + 2)5a` are complete for `15ab + 10a`. `a(15b + 10)` and `5(3ab + 2a)` are equivalent and incomplete. This is not a general multivariate factoriser. Quadratic trinomials still use `factorised-integer`, which requires primitive linear factors in `x`.

Polynomial equivalence does not depend on sampling numeric points.

## Generation

`generateSession` uses a seeded mulberry32 generator. Foundation and GCSE items come from integer pairs. Advanced items use a non-square discriminant. Extension items alternate irrational and non-real cases. Each item is solved and checked before it is returned. Duplicate keys in one session are skipped.

## Classification

Solutions are reported as two distinct real values, one repeated real value, or non-real. Number kind distinguishes integers, other rationals, irrationals and non-real values. When the sum, product and discriminant root are integers of the same parity, the two numbers are integers, which is the parity argument used in the discriminant chapter.
