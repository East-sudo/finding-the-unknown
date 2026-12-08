# Curriculum validation

`validateCurriculum` in `src/curriculum/validate.ts` checks:

- Unique course, lesson, question and activity identifiers.
- Lesson sequence and course ownership.
- An available Understanding Algebra lesson has a module, and an unavailable one does not.
- Authored minimums: 5 examples, 6 activities, 8 guided, 12 independent, 8 conceptual, 6 misconception, 4 extension, 10 assessment and 3 reflection items.
- Four hints and a non-empty worked solution on every pooled question.
- Every activity id is registered in the lesson, studio or reused interactive maps.

`src/curriculum/algebraLessons.test.ts` grades the worked answer of every markable authored question, including the 42 cumulative questions. Reasoning items are not auto-marked. Generated practice is not part of these pools.

Core Lesson 6 material is separate from the optional cubic section. The optional section is labelled in the lesson and is not required to finish the lesson assessment.
