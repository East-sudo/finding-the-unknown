import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router'
import { QuestionCard } from '../../components/assessment/QuestionCard.tsx'
import { Button } from '../../components/common/Controls.tsx'
import { AcMethodWorkspace, AlgebraGrid, ReverseFactorisation, StrategySelector } from '../../components/interactive/factorWork.tsx'
import { DirectSolutionExplorer, DiscriminantLab, QuadraticGraphExplorer, SquaredIdentity } from '../../components/interactive/algebra.tsx'
import { FactorArray, FactorPairExplorer, PrimeTree, ConstraintExplorer } from '../../components/interactive/explorers.tsx'
import { MidpointExplorer, SignExplorer } from '../../components/interactive/geometry.tsx'
import { MathText, RichText } from '../../components/mathematics/MathText.tsx'
import { summariseScore } from '../../engine/assessment/scoring.ts'
import { useProgress } from '../../stores/progress.ts'
import type { ImplementedLesson } from '../schema.ts'
import { courseById } from '../registry.ts'
import { algebraCourse, algebraLessons } from './catalogue.ts'
import { lessonActivities } from './activities.tsx'
import { StudioActivity, studioActivities } from './studio.tsx'
import type { Question } from '../../types/question.ts'

const reused = {
  'factor-pair-explorer': FactorPairExplorer,
  'factor-array': FactorArray,
  'prime-tree': PrimeTree,
  'constraint-explorer': ConstraintExplorer,
  'direct-solution': DirectSolutionExplorer,
  'midpoint-explorer': MidpointExplorer,
  'discriminant-lab': DiscriminantLab,
  'quadratic-graph': QuadraticGraphExplorer,
  'reverse-factorisation': ReverseFactorisation,
  'algebra-grid': AlgebraGrid,
  'ac-method': AcMethodWorkspace,
  'strategy-selector': StrategySelector,
  'sign-explorer': SignExplorer,
  'squared-identity': SquaredIdentity,
}

export function AlgebraHome() {
  const lessons = useProgress((state) => state.lessons)
  const assessments = useProgress((state) => state.lessonAssessments)
  const lastSectionId = useProgress((state) => state.lastSectionId)
  const registration = courseById(algebraCourse.id)
  const implemented = registration?.implemented ?? {}
  const resume = algebraLessons.find((lesson) => lesson.id === lastSectionId)
  const recommended = algebraLessons.find((lesson) => {
    const module = implemented[lesson.id]
    if (!module) return false
    return module.completion.sectionIds.some((id) => lessons[id]?.status !== 'completed')
  })
  return (
    <div className="space-y-6">
      <header className="max-w-3xl space-y-3">
        <p className="text-sm font-semibold tracking-[0.16em] uppercase text-soft">A second course</p>
        <h1 className="text-4xl font-semibold tracking-tight">{algebraCourse.title}</h1>
        <p className="text-xl text-soft">{algebraCourse.subtitle}</p>
        <p className="leading-8">{algebraCourse.description}</p>
      </header>
      <p>Finding the Unknown keeps its own progress. Lessons here are not locked.</p>
      <div className="flex flex-wrap gap-3">
        {resume ? <Link className="inline-flex min-h-11 items-center font-semibold underline" to={`/algebra/lessons/${resume.id}`}>Resume {resume.title}</Link> : null}
        {recommended ? <Link className="inline-flex min-h-11 items-center underline font-semibold" to={`/algebra/lessons/${recommended.id}`}>Recommended next: {recommended.title}</Link> : <p>Every listed section is marked complete. You can still revisit any lesson.</p>}
        <Link className="inline-flex min-h-11 items-center underline" to="/algebra/practice">Practice laboratory</Link>
        <Link className="inline-flex min-h-11 items-center underline" to="/algebra/cumulative">Cumulative assessment</Link>
        <Link className="inline-flex min-h-11 items-center underline" to="/algebra/sheets">Revision sheets</Link>
        <Link className="inline-flex min-h-11 items-center underline" to="/algebra/reference">Glossary and reference</Link>
      </div>
      <ol className="space-y-3">
        {algebraLessons.map((lesson) => {
          const module = implemented[lesson.id]
          const sectionIds = module?.completion.sectionIds ?? []
          const done = sectionIds.filter((id) => lessons[id]?.status === 'completed').length
          const record = assessments[`${algebraCourse.id}:${lesson.id}:lesson-assessment`]
          return (
            <li key={lesson.id} className="rounded-2xl border border-line bg-elevated p-4">
              <h2 className="text-xl font-semibold">Lesson {lesson.sequence}. {lesson.title}</h2>
              <p className="mt-2 text-soft">{lesson.description}</p>
              <p className="mt-2 text-sm">About {lesson.estimatedMinutes} minutes. {done} of {sectionIds.length} sections marked complete.</p>
              <p className="text-sm">Assessment: {record?.status === 'complete' ? 'Completed' : record ? 'In progress' : 'Not started'}.</p>
              <p className="text-sm">Competencies: {lesson.competencies.join(', ') || 'listed inside the lesson'}.</p>
              {lesson.available ? (
                <Link className="mt-3 inline-flex min-h-11 items-center font-semibold underline" to={`/algebra/lessons/${lesson.id}`}>Open lesson</Link>
              ) : (
                <p className="mt-3 text-sm font-semibold">Unavailable until this lesson is implemented.</p>
              )}
            </li>
          )
        })}
      </ol>
    </div>
  )
}

export function AlgebraLessonPage() {
  const params = useParams()
  const lessonId = params.lessonId ?? ''
  const meta = algebraLessons.find((lesson) => lesson.id === lessonId)
  const lesson = courseById(algebraCourse.id)?.implemented[lessonId]
  if (!meta) return <p>That lesson is not registered.</p>
  if (!meta.available || !lesson) {
    return (
      <div className="space-y-3">
        <h1 className="text-3xl font-semibold">{meta.title}</h1>
        <p>This lesson is specified and registered. Its teaching module is not available yet.</p>
        <Link className="underline" to="/algebra">Back to the course</Link>
      </div>
    )
  }
  return <LessonView lesson={lesson} />
}

function questionOf(lesson: ImplementedLesson, id: string): Question {
  const question = lesson.questions.find((item) => item.id === id)
  if (!question) throw new Error(`Missing question ${id}`)
  return question
}

function LessonView({ lesson }: { lesson: ImplementedLesson }) {
  const visitSection = useProgress((state) => state.visitSection)
  const completeSection = useProgress((state) => state.completeSection)
  const recordAttempt = useProgress((state) => state.recordAttempt)
  const lessonAssessments = useProgress((state) => state.lessonAssessments)
  const recordLessonAnswer = useProgress((state) => state.recordLessonAnswer)
  const recordLessonHint = useProgress((state) => state.recordLessonHint)
  const finishLessonAssessment = useProgress((state) => state.finishLessonAssessment)
  const assessmentKey = `${lesson.meta.courseId}:${lesson.meta.id}:lesson-assessment`
  const savedAssessment = lessonAssessments[assessmentKey]
  const [scores, setScores] = useState<Record<string, boolean>>({})
  useEffect(() => {
    void visitSection(lesson.meta.courseId, lesson.meta.id)
  }, [lesson.meta.courseId, lesson.meta.id, visitSection])
  const assessmentScore = useMemo(() => {
    const items = lesson.pools.assessment.map((id) => ({
      id,
      correct: Boolean(scores[id]),
      firstCorrect: Boolean(scores[id]),
      hintsUsed: 0,
      marks: questionOf(lesson, id).marks,
      concept: questionOf(lesson, id).concept,
      competency: questionOf(lesson, id).competency,
    }))
    return summariseScore(items)
  }, [lesson, scores])

  return (
    <article className="space-y-10">
      <header className="max-w-3xl space-y-3">
        <p className="text-sm text-soft">Lesson {lesson.meta.sequence} · about {lesson.meta.estimatedMinutes} minutes · version {lesson.meta.version}</p>
        <h1 className="text-4xl font-semibold tracking-tight">{lesson.meta.title}</h1>
        <p className="text-xl text-soft">{lesson.meta.subtitle}</p>
        <h2 className="text-lg font-semibold">Learning objectives</h2>
        <ul className="list-disc space-y-1 pl-5">{lesson.meta.objectives.map((objective) => <li key={objective}>{objective}</li>)}</ul>
        <p className="flex flex-wrap gap-3 text-sm">
          <Link className="underline" to="/algebra">Course</Link>
          <Link className="underline" to="/algebra/practice">Practice laboratory</Link>
          <Link className="underline" to="/algebra/sheets">Revision sheet</Link>
          <Link className="underline" to="/algebra/reference">Reference</Link>
        </p>
      </header>
      <nav aria-label="Lesson sections">
        <ol className="flex flex-wrap gap-2 text-sm">
          {lesson.sections.map((section, index) => (
            <li key={section.id}><a className="inline-flex min-h-11 items-center underline" href={`#${section.id}`}>{index + 1}. {section.title}</a></li>
          ))}
        </ol>
      </nav>
      {lesson.sections.map((section) => (
        <section key={section.id} id={section.id} className="space-y-4">
          <h2 className="text-2xl font-semibold">{section.title}</h2>
          {section.paragraphs.map((paragraph) => <p key={paragraph} className="prose-measure leading-8"><RichText text={paragraph} /></p>)}
          {section.maths?.map((item) => (
            <figure key={item.latex}>
              <MathText display latex={item.latex} />
              {item.caption ? <figcaption className="text-sm text-soft">{item.caption}</figcaption> : null}
            </figure>
          ))}
          {section.proof ? (
            <div className="space-y-3 rounded-2xl border border-line p-4">
              <h3 className="font-semibold">{section.proof.title}</h3>
              <ol className="space-y-3">
                {section.proof.steps.map((step, index) => (
                  <li key={step.title}>
                    <h4 className="font-semibold">{index + 1}. {step.title}</h4>
                    <p>{step.text}</p>
                    {step.latex ? <MathText display latex={step.latex} /> : null}
                  </li>
                ))}
              </ol>
            </div>
          ) : null}
          {section.examples?.map((example) => (
            <div key={example.id} className="space-y-2 rounded-2xl border border-line p-4">
              <h3 className="font-semibold">{example.title}</h3>
              <p>{example.prompt}</p>
              {example.steps.map((step) => (
                <div key={step.text}>
                  <p>{step.text}</p>
                  {step.latex ? <MathText display latex={step.latex} /> : null}
                </div>
              ))}
              <p className="font-semibold">{example.conclusion}</p>
            </div>
          ))}
          {section.activityId ? <Activity id={section.activityId} /> : null}
          {section.questionIds?.map((id) => (
            <QuestionCard
              key={`${id}:${savedAssessment ? 'saved' : 'fresh'}`}
              question={questionOf(lesson, id)}
              showFeedback
              initial={savedAssessment?.responses[id] ? {
                answer: savedAssessment.responses[id]?.answer ?? '',
                hintsUsed: savedAssessment.responses[id]?.hintsUsed ?? 0,
                attempts: savedAssessment.responses[id]?.attempts ?? 0,
                correct: savedAssessment.responses[id]?.correct ?? null,
              } : undefined}
              onHint={lesson.pools.assessment.includes(id) ? (hintsUsed) => {
                void recordLessonHint({
                  courseId: lesson.meta.courseId,
                  lessonId: lesson.meta.id,
                  assessmentId: 'lesson-assessment',
                  version: lesson.meta.version,
                  questionId: id,
                  hintsUsed,
                })
              } : undefined}
              onResult={(result) => {
                if (lesson.pools.assessment.includes(id)) {
                  setScores((current) => ({ ...current, [id]: result.correct }))
                  void recordLessonAnswer({
                    courseId: lesson.meta.courseId,
                    lessonId: lesson.meta.id,
                    assessmentId: 'lesson-assessment',
                    version: lesson.meta.version,
                    questionId: id,
                    answer: result.answer,
                    correct: result.correct,
                    hintsUsed: result.hintsUsed,
                    attempts: result.attempts,
                    firstAttempt: result.firstAttempt,
                    misconceptionIds: result.errorCode ? [result.errorCode] : [],
                  })
                }
                void recordAttempt({
                  questionId: id,
                  conceptId: questionOf(lesson, id).concept,
                  competency: questionOf(lesson, id).competency,
                  difficulty: questionOf(lesson, id).difficulty,
                  correct: result.correct,
                  firstCorrect: result.firstAttempt,
                  hintsUsed: result.hintsUsed,
                  errorCode: result.errorCode,
                  mode: lesson.pools.assessment.includes(id) ? 'assessment' : 'lesson',
                })
              }}
            />
          ))}
          <Button onClick={() => void completeSection(lesson.meta.courseId, section.id)}>Mark this section complete</Button>
        </section>
      ))}
      <section className="space-y-3 rounded-2xl border border-line p-4" aria-label="Assessment summary">
        <h2 className="text-xl font-semibold">Assessment summary</h2>
        <p>Answers given during this visit currently score {assessmentScore.earned} marks out of {assessmentScore.total}. The saved record below is reconstructed from IndexedDB and remains after a refresh.</p>
        <p>Status: {savedAssessment?.status === 'complete' ? 'Completed' : savedAssessment ? 'In progress' : 'Not started'}.</p>
        {savedAssessment?.latest ? <p>Most recent completed result: {savedAssessment.latest.independentCorrect} of {savedAssessment.latest.questionCount} correct without hints, and {savedAssessment.latest.hintAssistedCorrect} of {savedAssessment.latest.questionCount} eventually correct. Completed {savedAssessment.latest.completedAt}.</p> : null}
        {savedAssessment?.best ? <p>Best completed result: {savedAssessment.best.independentCorrect} of {savedAssessment.best.questionCount} correct without hints.</p> : null}
        <p>{lesson.pools.assessment.filter((id) => (savedAssessment?.responses[id]?.attempts ?? 0) > 0).length} of {lesson.pools.assessment.length} assessment questions have a saved attempt. Finish is available once each one has been submitted. An unfinished record stays in progress.</p>
        <Button disabled={lesson.pools.assessment.some((id) => (savedAssessment?.responses[id]?.attempts ?? 0) === 0)} onClick={() => void finishLessonAssessment({
          courseId: lesson.meta.courseId,
          lessonId: lesson.meta.id,
          assessmentId: 'lesson-assessment',
          version: lesson.meta.version,
          questions: lesson.pools.assessment.map((id) => ({ id, marks: questionOf(lesson, id).marks })),
        })}>Finish assessment</Button>
      </section>
      <section className="space-y-2">
        <h2 className="text-xl font-semibold">Terms used in this lesson</h2>
        <dl className="space-y-2">
          {lesson.glossary.map((entry) => (
            <div key={entry.id}><dt className="font-semibold">{entry.term}</dt><dd>{entry.definition}</dd></div>
          ))}
        </dl>
      </section>
    </article>
  )
}

function Activity({ id }: { id: string }) {
  if (id in reused) {
    const Reused = reused[id as keyof typeof reused]
    return <Reused />
  }
  if (id in lessonActivities) {
    const Custom = lessonActivities[id as keyof typeof lessonActivities]
    return <Custom />
  }
  if (id in studioActivities) return <StudioActivity id={id} />
  return <p>The activity {id} is not registered.</p>
}
