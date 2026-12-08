# Question authoring

Use the helpers in `src/curriculum/understanding-algebra/author.ts`.

- Put the answer on the first line of `solution`. An explanation follows.
- Expression questions name the polynomial as the target. Use `expanded` when the student must multiply out, `common-factor` for a highest common factor, and `factorised-integer` for a complete integer factorisation into linear factors.
- A quartic that still contains a real quadratic factor is asked as a choice. The integer factoriser expects one linear factor for each degree, so it is not used to claim a partial real factorisation.
- Choice answers are the option ids `a`, `b` and `c`.
- Reasoning items carry a rubric and a model explanation. They score no marks.
- `followUp` is a similar question shown after an incorrect attempt. It is prose, not a second auto-marked item.
- Four hints run from a direction, to the principle, to partial working, to a stated form. The worked solution stays behind its own control until an attempt exists.
- Generated practice lives in `AlgebraTools.tsx`. It is built from integer pairs or from fixed checked polynomials. It must not be added to a lesson pool to meet a minimum.

The cumulative assessment uses ids beginning `uac-`. It is not part of a lesson pool. During that assessment, hints and worked solutions stay hidden until the student finishes.
