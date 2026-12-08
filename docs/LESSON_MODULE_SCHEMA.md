# Lesson module schema

The implemented types live in `src/curriculum/schema.ts`. Registration lives in `src/curriculum/registry.ts`. `validateCurriculum` in `src/curriculum/validate.ts` checks the registry whenever the curriculum tests run.

## Course registration

`courseRegistry` is a list of `CourseRegistration` values.

- `finding-the-unknown` is the existing course. Its lessons are the twelve chapters already rendered at `/course/:chapterId/:sectionId`. Their progress keys are unchanged.
- `understanding-algebra` is a separate course. Its home route is `/algebra`. Lesson pages are `/algebra/lessons/:lessonId`.

A lesson meta record has a stable `id`, `courseId`, `version`, `sequence`, title, subtitle, description, `estimatedMinutes`, `available`, objectives, prerequisites and competency ids.

If `available` is false, the route renders a short unavailable notice. It does not invent a lesson. If `available` is true for Understanding Algebra, `implemented` must contain the module under the same id.

## Implemented lesson

`ImplementedLesson` holds:

- `meta`
- `glossary` terms
- `sections`, each with paragraphs, optional mathematics, an optional proof, worked examples, one activity id, question ids and reflection prompts
- `questions`, using the existing `Question` type so the current checker, hint ladder and solution reveal apply
- `pools` for guided, independent, conceptual, misconception, extension, assessment and reflection ids
- `examples` and `activities`
- `completion.sectionIds` and `completion.assessmentQuestionIds`

An implemented lesson must meet the counts in `docs/LESSON_AUTHORING_GUIDE.md`. Every pooled question needs four hints and a non-empty solution. Section ids named by the completion rule must exist. Question ids must be unique.

## Activities

Lesson 1 reuses `FactorPairExplorer`, `FactorArray` and `PrimeTree`. The lesson-specific activities are registered in `src/curriculum/understanding-algebra/activities.tsx`: factor search, common-factor comparison, the distributive rectangle, reverse expansion, and algebraic common-factor extraction. Algebraic answers use `common-factor` mode, including `15ab + 10a`.

## Progress

Section completion uses the existing IndexedDB `lessons` table. Understanding Algebra writes `chapterId: "understanding-algebra"` and section ids that do not collide with Finding the Unknown. Attempts use the existing `attempts` table. Lesson 1’s formal assessment is a separate `lessonAssessments` row, id `understanding-algebra:hidden-structure:lesson-assessment`, version 1. It stores each answer, correctness, hint count, attempt count and misconception codes. The row stays `in-progress` until every assessment question has been submitted and the student finishes it. Finishing stores the latest summary and replaces the best summary only when the new independent score is higher, or the hint-assisted score is higher when the independent scores match. The home page sends a returning Understanding Algebra student back to Lesson 1 rather than into a Finding the Unknown chapter.

## Adding the next lesson

1. Add the teaching module beside `lesson01.ts`, with its own question ids prefixed so they cannot clash.
2. Set that lesson’s `available` flag to true in `catalogue.ts`.
3. Put the module on `implemented` in `registry.ts`.
4. Extend `AlgebraLessonPage` so the new id renders its module. Until that happens, leave `available` false.
5. Run `validateCurriculum` and the lesson tests. Do not mark the lesson approved in `docs/CURRICULUM_IMPLEMENTATION_STATUS.md` unless the user has said so.
