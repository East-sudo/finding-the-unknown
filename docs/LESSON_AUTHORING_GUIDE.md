# Lesson authoring guide

Every implemented lesson in Understanding Algebra contains:

1. Learning objectives.
2. An initial mathematical investigation.
3. Conceptual explanations.
4. Interactive experimentation.
5. Formal mathematical reasoning.
6. Worked examples.
7. Guided practice.
8. Independent practice.
9. Misconception analysis.
10. Conceptual assessment.
11. Reflection.
12. Extension challenges.

## Minimum authored content

An implemented lesson includes at least:

- 5 fully explained worked examples.
- 6 genuinely functional interactive activities.
- 8 guided practice questions.
- 12 independent practice questions.
- 8 conceptual comprehension questions.
- 6 misconception questions.
- 4 extension challenges.
- 10 formal assessment questions.
- 3 reflective explanation activities.

## Interactive activities

Each activity has an educational purpose, adjustable inputs, live calculation, a dynamic visualisation or an equivalent structured display, immediate feedback, suggested experiments, a reset control, an accessible alternative to any slider, and optional hints.

Controls must perform the calculation they claim to perform. A slider that does not change a result is not an activity.

## Exercises

A substantial exercise has four progressive hints and a worked solution that stays hidden until the student asks for it, after an attempt where the question is auto-marked. Open explanations use a prompt list and a self-assessment rubric. They are not given an automatic mark.

Validation uses exact arithmetic where the answer is a number or an algebraic expression. Equivalent expressions and either bracket order are accepted. A common-factor question uses mode `common-factor`: equivalence is not enough, and a remaining shared numerical or algebraic factor is reported as incomplete. A quadratic question that asks for complete integer factorisation still uses `factorised-integer` and rejects an expanded polynomial and a linear factor that still has a common factor.

## Interface

Layouts work on a laptop and on a narrow phone. Keyboard users can reach every control. Progress for the lesson is stored in the existing IndexedDB database under ids that do not collide with Finding the Unknown. Lesson modules are part of the production build, so the service worker can cache them with the rest of the application.
