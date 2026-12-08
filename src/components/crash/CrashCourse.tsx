import { lazy, Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useParams } from 'react-router'
import { QuestionCard } from '../assessment/QuestionCard.tsx'
import { Button } from '../common/Controls.tsx'
import { LessonView } from '../lesson/LessonView.tsx'
import { MathText, RichText } from '../mathematics/MathText.tsx'
import {
  CRASH_COURSE_ID,
  CRASH_TEST_ASSESSMENT,
  CRASH_TEST_LESSON,
  CRASH_TEST_MS,
  crashNeighbours,
  crashSectionId,
  crashUnitById,
  crashUnits,
  type CrashUnit,
} from '../../content/crash/course.ts'
import {
  activeGaps,
  classifyMistake,
  diagnosticFocus,
  GAP_EXPLANATIONS,
  GAP_LABELS,
  latestAttempt,
  misconceptionText,
  targetedFor,
} from '../../content/crash/feedback.ts'
import {
  AC_IDS,
  COMPREHENSION_IDS,
  FOLLOW_UP_OF,
  RAPID_IDS,
  SIMULATED_IDS,
  getCrashQuestion,
} from '../../content/crash/questions.ts'
import { blankLessonAssessment, finishAssessment, lessonAssessmentKey } from '../../persistence/lessonAssessment.ts'
import { db, type LessonAssessmentRow } from '../../persistence/db.ts'
import { useProgress } from '../../stores/progress.ts'
import type { Question } from '../../types/question.ts'

const AcMethod = lazy(() => import('../interactive/factorWork.tsx').then((module) => ({ default: module.AcMethodWorkspace })))

const TEST_KEY = lessonAssessmentKey(CRASH_COURSE_ID, CRASH_TEST_LESSON, CRASH_TEST_ASSESSMENT)

export function CrashHome() {
  const lessons = useProgress((state) => state.lessons)
  const done = crashUnits.filter((unit) => lessons[crashSectionId(unit.id)]?.status === 'completed').length
  return (
    <div className="space-y-8">
      <header className="max-w-3xl space-y-3">
        <p className="text-sm font-semibold tracking-[0.16em] uppercase text-soft">Two-day class test revision</p>
        <h1 className="text-4xl font-semibold tracking-tight">Finding the Unknown — Class Test Crash Course</h1>
        <p className="text-xl text-soft">Two sessions of about 60 minutes, plus an optional 15-minute rapid revision on the morning of the test.</p>
        <p className="leading-8">This is preparation for a normal school mathematics class test. It concentrates on finding two unknown numbers and factorising quadratic expressions. It is separate from the full Finding the Unknown course and from Understanding Algebra. Your existing progress is left in place.</p>
      </header>
      <p>{done} of {crashUnits.length} parts are marked complete on this device.</p>
      <SessionList session="1" title="Session 1 — Understand the mathematics" lessons={lessons} />
      <SessionList session="2" title="Session 2 — Consolidate the mathematics" lessons={lessons} />
      <section className="max-w-3xl space-y-3 rounded-2xl border border-line bg-elevated p-5">
        <h2 className="text-2xl font-semibold">Rapid revision</h2>
        <p>About 15 minutes on the morning of the test: the essential relationships, the sign rules, the factor-pair search, three worked examples, six questions and a one-page reference sheet.</p>
        <Link className="inline-flex min-h-11 items-center rounded-lg bg-accent px-4 font-semibold text-accent-ink" to="/crash/rapid">Open rapid revision</Link>
      </section>
    </div>
  )
}

export function CrashUnitPage() {
  const params = useParams()
  const unit = crashUnitById(params.unitId ?? '')
  if (!unit) return <p>That part of the crash course is not available.</p>
  return (
    <CrashFrame unit={unit}>
      {unit.kind === 'lesson' && unit.section ? <LessonUnit unit={unit} /> : null}
      {unit.kind === 'targeted' ? <TargetedRevision /> : null}
      {unit.kind === 'test' ? <SimulatedTest /> : null}
      {unit.kind === 'review' ? <ReviewCorrection /> : null}
      {unit.kind === 'rapid' ? <RapidRevision /> : null}
    </CrashFrame>
  )
}

function LessonUnit({ unit }: { unit: CrashUnit }) {
  const completeSection = useProgress((state) => state.completeSection)
  const section = unit.section
  if (!section) return null
  return (
    <div className="space-y-6">
      <LessonView
        chapterId={CRASH_COURSE_ID}
        section={section}
        trackResume={false}
        resolveQuestion={getCrashQuestion}
        onComplete={() => void completeSection(CRASH_COURSE_ID, section.id)}
      />
      {unit.id === 'unknowns' ? (
        <p>The optional direct formula is in the <Link className="underline" to="/laboratory/direct-solution">laboratory</Link>. Leave it until after the factor-pair method feels secure.</p>
      ) : null}
      {unit.id === 'diagnostic' ? <DiagnosticPanel /> : null}
      {unit.id === 'comprehension' ? <ComprehensionPanel /> : null}
      {unit.id === 'mixed' ? <OptionalAc /> : null}
    </div>
  )
}

function DiagnosticPanel() {
  const attempts = useProgress((state) => state.attempts)
  const plan = diagnosticFocus(attempts)
  return (
    <section className="space-y-3 rounded-2xl border border-line bg-elevated p-4" aria-labelledby="diagnostic-recommendation">
      <h2 id="diagnostic-recommendation" className="text-xl font-semibold">Recommended revision</h2>
      <p>The written explanation is not auto-marked. Compare it with the rubric in that question.</p>
      {plan.unanswered.length > 0 ? <p>Answer the remaining short questions before you treat this list as complete. {plan.unanswered.length} auto-marked {plan.unanswered.length === 1 ? 'question is' : 'questions are'} still open.</p> : null}
      {plan.focus.length === 0 && plan.unanswered.length === 0 ? (
        <p>The auto-marked diagnostic items held. Continue through the session, and use targeted revision later if a mixed question exposes a gap.</p>
      ) : (
        <ul className="space-y-2">
          {plan.focus.map((item) => {
            const unit = crashUnitById(item.unitId)
            return (
              <li key={item.unitId}>
                <Link className="font-semibold underline" to={`/crash/${item.unitId}`}>{unit?.title ?? item.unitId}</Link>
                <span> — latest difficulty: {item.detail}.</span>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}

function ComprehensionPanel() {
  const attempts = useProgress((state) => state.attempts)
  return (
    <section className="space-y-3 rounded-2xl border border-line p-4" aria-labelledby="error-sort">
      <h2 id="error-sort" className="text-xl font-semibold">Where the errors come from</h2>
      <ul className="space-y-2">
        {COMPREHENSION_IDS.map((id, index) => {
          const question = getCrashQuestion(id)
          const latest = latestAttempt(attempts, id)
          const label = !latest ? 'Not answered yet' : latest.correct ? 'Held' : GAP_LABELS[classifyMistake(question, latest.errorCode)]
          return <li key={id}>Question {index + 1}: {label}</li>
        })}
      </ul>
    </section>
  )
}

function OptionalAc() {
  const [enabled, setEnabled] = useState(() => window.localStorage.getItem('ftu-crash-ac-method') === 'on')
  const change = (checked: boolean) => {
    setEnabled(checked)
    window.localStorage.setItem('ftu-crash-ac-method', checked ? 'on' : 'off')
  }
  return (
    <section className="space-y-4 rounded-2xl border border-line p-4">
      <h2 className="text-xl font-semibold">Optional: non-monic quadratics</h2>
      <label className="flex min-h-11 items-start gap-2">
        <input type="checkbox" checked={enabled} onChange={(event) => change(event.target.checked)} />
        <span>Include non-monic quadratics and the AC method. Turn this on only if your class test includes expressions such as 2x² + 7x + 3.</span>
      </label>
      {enabled ? (
        <>
          <p>Find two numbers that add to the middle coefficient and multiply to the product of the leading coefficient and the constant term. Split the middle term, then factorise by grouping. Either order of a valid split is acceptable.</p>
          <Suspense fallback={<p>Loading the AC workspace…</p>}><AcMethod /></Suspense>
          {AC_IDS.map((id) => <CrashQuestion key={id} question={getCrashQuestion(id)} />)}
        </>
      ) : (
        <p>The monic questions above are the required practice. The AC method stays available here if you need it.</p>
      )}
    </section>
  )
}

function TargetedRevision() {
  const attempts = useProgress((state) => state.attempts)
  const gaps = activeGaps(attempts)
  const seen = attempts.some((attempt) => attempt.questionId.startsWith('ct-'))
  if (!seen) {
    return <p>Targeted revision uses answers you have already recorded. Start with the diagnostic assessment, then return here.</p>
  }
  if (gaps.length === 0) {
    return <p>The latest recorded answer in each area held. Move on to mixed factorisation, or open rapid revision if the test is soon.</p>
  }
  return (
    <div className="space-y-8">
      <p>These are the areas where the latest recorded answer did not hold. Each block adds a short explanation and two exercises.</p>
      {gaps.map((gap) => (
        <section key={gap} className="space-y-4">
          <h2 className="text-xl font-semibold">{GAP_EXPLANATIONS[gap].title}</h2>
          <p className="leading-8"><RichText text={GAP_EXPLANATIONS[gap].text} /></p>
          {targetedFor(gap).map((question) => <CrashQuestion key={question.id} question={question} />)}
        </section>
      ))}
    </div>
  )
}

function SimulatedTest() {
  const row = useProgress((state) => state.lessonAssessments[TEST_KEY])
  const reload = useProgress((state) => state.reload)
  const recordAttempt = useProgress((state) => state.recordAttempt)
  const recordLessonAnswer = useProgress((state) => state.recordLessonAnswer)
  const completeSection = useProgress((state) => state.completeSection)
  const [now, setNow] = useState(() => Date.now())
  const finishing = useRef('')

  useEffect(() => {
    if (!row || row.status !== 'in-progress' || row.timing !== 'timed') return
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [row])

  const finish = useCallback(async (current: LessonAssessmentRow) => {
    if (current.status === 'complete') return
    const stored = await db.lessonAssessments.get(TEST_KEY)
    const source = stored ?? current
    await db.lessonAssessments.put(finishAssessment(source, SIMULATED_IDS.map((id) => ({ id, marks: 1 })), new Date().toISOString()))
    await completeSection(CRASH_COURSE_ID, crashSectionId('test'))
    await reload()
  }, [completeSection, reload])

  useEffect(() => {
    if (!row || row.status !== 'in-progress' || row.timing !== 'timed') return
    const started = new Date(row.startedAt).getTime()
    if (!Number.isFinite(started) || now - started < CRASH_TEST_MS || finishing.current === row.startedAt) return
    finishing.current = row.startedAt
    void finish(row)
  }, [finish, now, row])

  const start = async (timing: 'timed' | 'untimed') => {
    const existing = await db.lessonAssessments.get(TEST_KEY)
    const fresh = blankLessonAssessment({
      courseId: CRASH_COURSE_ID,
      lessonId: CRASH_TEST_LESSON,
      assessmentId: CRASH_TEST_ASSESSMENT,
      version: 1,
      now: new Date().toISOString(),
    })
    fresh.timing = timing
    if (existing?.best) fresh.best = existing.best
    await db.lessonAssessments.put(fresh)
    await reload()
  }

  if (!row) {
    return (
      <div className="space-y-4">
        <p>Twelve original questions. Hints and worked solutions stay hidden until you open Review and correction after the paper. You can take 15 minutes, or work untimed.</p>
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => void start('timed')}>Start the 15-minute paper</Button>
          <Button variant="secondary" onClick={() => void start('untimed')}>Start untimed</Button>
        </div>
      </div>
    )
  }

  if (row.status === 'complete' && row.latest) {
    return (
      <div className="space-y-4">
        <p>Score {row.latest.earned} / {row.latest.total}. {row.latest.hintAssistedCorrect} of {row.latest.questionCount} questions held on the latest recorded answer.</p>
        <p>{row.timing === 'timed' ? 'This sitting used the 15-minute limit.' : 'This sitting was untimed.'}</p>
        <Link className="inline-flex min-h-11 items-center font-semibold underline" to="/crash/review">Open review and correction</Link>
        <div>
          <Button variant="secondary" onClick={() => void start(row.timing ?? 'untimed')}>Start again</Button>
        </div>
      </div>
    )
  }

  const started = new Date(row.startedAt).getTime()
  const remaining = row.timing === 'timed' && Number.isFinite(started) ? Math.max(0, CRASH_TEST_MS - (now - started)) : null
  return (
    <div className="space-y-6">
      <p>Record an answer for each question. The paper does not say whether an answer holds. That check is in the review.</p>
      <p role="timer" aria-live="polite">{remaining === null ? 'Untimed. Finish when you are ready.' : `Time remaining: ${formatDuration(remaining)}`}</p>
      {SIMULATED_IDS.map((id, index) => {
        const question = getCrashQuestion(id)
        const saved = row.responses[id]
        return (
          <section key={`${id}-${row.startedAt}`} className="space-y-2">
            <p className="text-sm font-semibold text-soft">Question {index + 1} of {SIMULATED_IDS.length}</p>
            <QuestionCard
              question={question}
              showFeedback={false}
              allowHints={false}
              allowSolution={false}
              checkLabel="Record answer"
              initial={saved ? { answer: saved.answer, hintsUsed: 0, attempts: saved.attempts, correct: null } : undefined}
              onResult={(result) => {
                void recordLessonAnswer({
                  courseId: CRASH_COURSE_ID,
                  lessonId: CRASH_TEST_LESSON,
                  assessmentId: CRASH_TEST_ASSESSMENT,
                  version: 1,
                  questionId: id,
                  answer: result.answer,
                  correct: result.correct,
                  hintsUsed: 0,
                  attempts: result.attempts,
                  firstAttempt: result.firstAttempt,
                  misconceptionIds: result.correct ? [] : [result.errorCode ?? 'incorrect'],
                })
                void recordAttempt({
                  questionId: id,
                  conceptId: question.concept,
                  competency: question.competency,
                  difficulty: question.difficulty,
                  correct: result.correct,
                  firstCorrect: result.firstAttempt,
                  hintsUsed: 0,
                  errorCode: result.errorCode,
                  mode: 'assessment',
                })
              }}
            />
          </section>
        )
      })}
      <Button onClick={() => void finish(row)}>Finish the paper</Button>
    </div>
  )
}

function ReviewCorrection() {
  const row = useProgress((state) => state.lessonAssessments[TEST_KEY])
  const attempts = useProgress((state) => state.attempts)
  if (!row) return <p>Take the simulated class test first. The review uses that paper. <Link className="underline" to="/crash/test">Open the paper</Link></p>
  if (row.status !== 'complete') return <p>Finish the paper before the review. Worked solutions stay hidden while the paper is open. <Link className="underline" to="/crash/test">Return to the paper</Link></p>
  const incorrect = SIMULATED_IDS.filter((id) => row.responses[id]?.correct !== true)
  const held = SIMULATED_IDS.filter((id) => row.responses[id]?.correct === true)
  return (
    <div className="space-y-8">
      <p>Score {row.latest?.earned ?? 0} / {row.latest?.total ?? SIMULATED_IDS.length}. Each incorrect or unanswered item has the misconception, a correct line of reasoning, and a similar question.</p>
      {held.length > 0 ? (
        <section>
          <h2 className="text-xl font-semibold">Answers that held</h2>
          <ul className="mt-2 list-disc pl-5">
            {held.map((id) => <li key={id}>{plainPrompt(getCrashQuestion(id).prompt)}</li>)}
          </ul>
        </section>
      ) : null}
      {incorrect.length === 0 ? <p>Every recorded answer held. The follow-up questions are not needed.</p> : incorrect.map((id) => {
        const question = getCrashQuestion(id)
        const response = row.responses[id]
        const gap = classifyMistake(question, response?.misconceptionIds[0])
        const followUp = getCrashQuestion(FOLLOW_UP_OF[id] ?? '')
        const followLatest = latestAttempt(attempts, followUp.id)
        return (
          <section key={id} className="space-y-3 rounded-2xl border border-line p-4">
            <h2 className="text-xl font-semibold">{plainPrompt(question.prompt)}</h2>
            <p>{response ? 'This answer did not hold.' : 'This question was not answered.'} Category: {GAP_LABELS[gap]}.</p>
            <p className="leading-7"><RichText text={misconceptionText(question, response?.misconceptionIds[0])} /></p>
            <div>
              <h3 className="font-semibold">Correct reasoning</h3>
              <p className="leading-7"><RichText text={question.solution} /></p>
            </div>
            <h3 className="font-semibold">A similar question</h3>
            <CrashQuestion question={followUp} />
            {followLatest?.correct ? <p className="text-success">Independent understanding shown.</p> : <p>A correct answer here shows that you can do this without the worked line above.</p>}
          </section>
        )
      })}
    </div>
  )
}

function RapidRevision() {
  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h2 className="text-xl font-semibold">Essential relationships</h2>
        <p>Two numbers are fixed when you know their sum and their product. For a monic quadratic, those two facts are the coefficients.</p>
        <MathText display latex="(x + a)(x + b) = x^2 + (a + b)x + ab" />
      </section>
      <section className="space-y-3">
        <h2 className="text-xl font-semibold">Sign deduction</h2>
        <ul className="list-disc space-y-2 pl-5">
          <li>Positive product: the numbers have the same sign. The sum tells you which sign.</li>
          <li>Negative product: the signs differ. The sum has the sign of the greater magnitude.</li>
          <li>Zero product: one number is zero and the other is the sum.</li>
        </ul>
      </section>
      <section className="space-y-3">
        <h2 className="text-xl font-semibold">Factor-pair search</h2>
        <p>List positive pairs of the absolute value of the product. Start at 1 and stop at the square root. Attach the signs you predicted, then keep the pair with the required sum. Check by substituting, or by expanding the brackets.</p>
      </section>
      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Three worked examples</h2>
        <Worked title="Product 24 and sum 11" text="The positive pairs of 24 stop at 4: 1 and 24, 2 and 12, 3 and 8, 4 and 6. Only 3 and 8 add to 11. Check: 3 + 8 = 11 and 3 × 8 = 24." />
        <Worked title="Factorise x² − 7x + 12" text="The product is positive and the sum is negative, so both constants are negative. The pair −3 and −4 adds to −7. The factorisation is (x − 3)(x − 4). Expanding returns x² − 7x + 12." />
        <Worked title="Factorise x² + 5x − 24" text="The product is negative, so the signs differ, and the positive sum means 8 is positive and 3 is negative. The factorisation is (x + 8)(x − 3). Expanding returns x² + 5x − 24." />
      </section>
      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Six independent questions</h2>
        <p>Try these before you open a hint.</p>
        {RAPID_IDS.map((id) => <CrashQuestion key={id} question={getCrashQuestion(id)} />)}
      </section>
      <section id="crash-reference" className="space-y-3 rounded-2xl border border-line p-4">
        <h2 className="text-xl font-semibold">Reference sheet</h2>
        <dl className="space-y-3">
          <Sheet term="Same sign" text="Positive product. Both positive if the sum is positive. Both negative if the sum is negative." />
          <Sheet term="Opposite signs" text="Negative product. The sum has the sign of the number with the greater magnitude." />
          <Sheet term="Zero" text="A zero product means one number is zero. The other number equals the sum." />
          <Sheet term="Search" text="Test whole numbers from 1 up to the floor of the square root. Larger factors are partners already found." />
          <Sheet term="Quadratic" text="In x² + Sx + P the bracket constants add to S and multiply to P. Either bracket order is acceptable." />
          <Sheet term="Check" text="Add and multiply the numbers, or expand the brackets. Both the sum and the product must return." />
          <Sheet term="Common factor" text="Take out a factor shared by every term. Do not leave a common factor inside a bracket." />
        </dl>
        <Button variant="secondary" onClick={() => window.print()}>Print this page</Button>
      </section>
    </div>
  )
}

function CrashQuestion({ question }: { question: Question }) {
  const recordAttempt = useProgress((state) => state.recordAttempt)
  return (
    <QuestionCard
      question={question}
      showFeedback
      onResult={(result) => void recordAttempt({
        questionId: question.id,
        conceptId: question.concept,
        competency: question.competency,
        difficulty: question.difficulty,
        correct: result.correct,
        firstCorrect: result.firstAttempt,
        hintsUsed: result.hintsUsed,
        errorCode: result.errorCode,
        mode: 'practice',
      })}
    />
  )
}

function CrashFrame({ unit, children }: { unit: CrashUnit; children: ReactNode }) {
  const visitSection = useProgress((state) => state.visitSection)
  const completeSection = useProgress((state) => state.completeSection)
  const neighbours = crashNeighbours(unit.id)
  useEffect(() => {
    if (unit.kind === 'lesson') return
    void visitSection(CRASH_COURSE_ID, crashSectionId(unit.id), { trackResume: false })
  }, [unit.id, unit.kind, visitSection])
  const sessionLabel = unit.session === 'rapid' ? 'Morning of the test' : `Session ${unit.session}`
  return (
    <div className="space-y-6">
      <p className="text-sm text-soft"><Link className="underline" to="/crash">Class test crash course</Link></p>
      <header className="space-y-2">
        <p className="text-sm font-semibold text-soft">{sessionLabel} · about {unit.minutes} minutes</p>
        <h1 className="text-3xl font-semibold">{unit.kind === 'rapid' ? unit.title : `Unit ${unit.number} — ${unit.title}`}</h1>
        <p>{unit.summary}</p>
      </header>
      {children}
      {unit.kind === 'lesson' ? null : (
        <Button variant="secondary" onClick={() => void completeSection(CRASH_COURSE_ID, crashSectionId(unit.id))}>Mark this part complete</Button>
      )}
      <div className="flex flex-wrap justify-between gap-3">
        {neighbours.previous ? <Link className="underline" to={`/crash/${neighbours.previous.id}`}>Previous</Link> : <span />}
        {neighbours.next ? <Link className="underline" to={`/crash/${neighbours.next}`}>Next</Link> : <span />}
      </div>
    </div>
  )
}

function SessionList({ session, title, lessons }: { session: '1' | '2'; title: string; lessons: ReturnType<typeof useProgress.getState>['lessons'] }) {
  const units = crashUnits.filter((unit) => unit.session === session)
  return (
    <section className="space-y-3">
      <h2 className="text-2xl font-semibold">{title}</h2>
      <ol className="space-y-3">
        {units.map((unit) => {
          const status = lessons[crashSectionId(unit.id)]?.status
          return (
            <li key={unit.id} className="rounded-2xl border border-line p-4">
              <h3 className="font-semibold"><Link className="underline" to={`/crash/${unit.id}`}>Unit {unit.number} — {unit.title}</Link></h3>
              <p className="mt-1 text-sm text-soft">About {unit.minutes} minutes. {unit.summary}</p>
              <p className="mt-1 text-sm">{status === 'completed' ? 'Marked complete' : status === 'introduced' ? 'Started' : 'Not started'}</p>
            </li>
          )
        })}
      </ol>
    </section>
  )
}

function Worked({ title, text }: { title: string; text: string }) {
  return (
    <article className="space-y-2 rounded-2xl border border-line p-4">
      <h3 className="font-semibold">{title}</h3>
      <p className="leading-7">{text}</p>
    </article>
  )
}

function Sheet({ term, text }: { term: string; text: string }) {
  return (
    <div>
      <dt className="font-semibold">{term}</dt>
      <dd>{text}</dd>
    </div>
  )
}

function plainPrompt(prompt: string): string {
  return prompt.replaceAll('$', '')
}

function formatDuration(milliseconds: number): string {
  const total = Math.ceil(milliseconds / 1000)
  const minutes = Math.floor(total / 60)
  const seconds = total % 60
  return `${minutes}:${seconds.toString().padStart(2, '0')}`
}
