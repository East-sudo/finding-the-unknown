# Curriculum

The course is *Finding the Unknown*. The twelve chapters follow the brief: the nature of the problem, enumeration, numerical patterns, signs, the direct method, the discriminant, quadratic equations, factorisation, strategies, practice, extension challenges, and conceptual mastery.

Each chapter is original teaching prose with worked examples, at least one interactive model where the brief required one, and a question or a reflection. The central challenge is posed on the home page. The pair 8 and 3 is derived in Chapter 5, after the identities, rather than announced at the start.

## What the student is asked to understand

A sum alone does not determine a pair. A product alone does not either. Together they determine an unordered pair of complex numbers, which are real precisely when the discriminant is not negative. Factorisation is the same relationship read from the coefficients of a quadratic.

The course distinguishes an identity, a constraint, a deduction and a proof. The square-root stopping rule is proved. The identity `(a − b)² = S² − 4P` is derived by subtracting the two square expansions. The quadratic formula is connected to that result by the substitution `A = 1`, `B = −S`, `C = P`. Bracket constants are distinguished from roots: `(x + 3)(x + 8) = 0` has roots −3 and −8.

## Laboratory

The laboratory exposes all twenty-two models without requiring the chapters to be completed in order:

1. Simultaneous constraint explorer
2. Factor-pair explorer
3. Factor array visualiser
4. Prime factorisation tree
5. Constant-area rectangle
6. Sum-versus-dimension graph
7. Arithmetic–geometric mean explorer
8. Sign explorer
9. Squared identity visualiser
10. Identity comparison
11. Midpoint and difference explorer
12. Direct mathematical solution explorer
13. Discriminant laboratory
14. Discriminant parameter-space graph
15. Number classification explorer
16. Complex-plane explorer
17. Quadratic graph explorer
18. Completing-the-square model
19. Algebraic area grid
20. Reverse factorisation workspace
21. AC method workspace
22. Mathematical strategy selector

The rectangle and the sum graph share one component, so moving the width updates both pictures. The parameter-space graph sets the sum and product used by the classification.

## Practice and assessment

Authored questions cover pairs, numeric values, expressions, choices, multiple selection, ordering, error spotting, step checks and reflective writing. Generated practice builds a sum and product from a chosen pair, or from a chosen discriminant for irrational and non-real items, and rejects a session that cannot produce distinct keys.

The formal assessment is thirty-two authored items across fluency, reasoning, conceptual understanding and algebraic application. Learning mode shows feedback immediately. Independent mode stores answers and reports them after submission. There is no timer. An in-progress assessment is stored and reopened after a refresh.

Reflective items use a model explanation and a rubric. They are not given an automatic mark. Confidence ratings are stored separately from the assessment score.

## Mastery

The progress page uses the criteria in `src/engine/assessment/scoring.ts`:

- Not yet explored: the related lesson has not been opened and there is no attempt.
- Introduced: fewer than two attempts.
- Developing: the recent hint-light window has fewer than three attempts, or first-attempt accuracy on that window is below 70%.
- Demonstrated: at least three hint-light attempts and at least 70% first-attempt accuracy.
- Secure: at least five hint-light attempts and at least 85% first-attempt accuracy.

The recent window is the last eight attempts with at most one hint. A single incorrect answer does not erase that window by itself. Any section can be reopened regardless of the state. The practice centre can jump to a concept currently marked introduced or developing.
