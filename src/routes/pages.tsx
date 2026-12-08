import { Suspense, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { crashSectionId, crashUnits } from '../content/crash/course.ts'
import { course, findSection } from '../content/course.ts'
import { glossary } from '../content/glossary.ts'
import { referenceEntries } from '../content/reference.ts'
import { FINAL_ASSESSMENT_IDS, questions } from '../content/questions.ts'
import { modelById, modelCatalog } from '../components/interactive/registry.tsx'
import { LessonView, RelatedTerms } from '../components/lesson/LessonView.tsx'
import { QuestionCard } from '../components/assessment/QuestionCard.tsx'
import { MathText } from '../components/mathematics/MathText.tsx'
import { Button } from '../components/common/Controls.tsx'
import { generateSession } from '../engine/assessment/generator.ts'
import { summariseScore } from '../engine/assessment/scoring.ts'
import { CONCEPT_LABELS, type Question } from '../types/question.ts'
import { completionRatio, conceptsNeedingWork, masteryFor, useProgress } from '../stores/progress.ts'
import { usePreferences } from '../stores/preferences.ts'
import { db, type AssessmentRow } from '../persistence/db.ts'
import { exportProgress, importProgress, resetProgress } from '../persistence/transfer.ts'
export function HomePage() {
  const lessons = useProgress((state) => state.lessons)
  const attempts = useProgress((state) => state.attempts)
  const lastChapterId = useProgress((state) => state.lastChapterId)
  const lastSectionId = useProgress((state) => state.lastSectionId)
  const ratio = completionRatio(lessons)
  const mainResume = lastChapterId && lastSectionId ? findSection(lastChapterId, lastSectionId) : null
  const continueTo = lastChapterId === 'understanding-algebra'
    ? '/algebra/lessons/hidden-structure'
    : mainResume
      ? `/course/${lastChapterId}/${lastSectionId}`
      : '/course/nature/known-unknown'
  const recent = lastSectionId ? findSection(lastChapterId ?? '', lastSectionId) : null
  const completed = Object.values(lessons).filter((lesson) => lesson.status === 'completed').length
  const assessments = attempts.filter((attempt) => attempt.mode === 'assessment')
  const correct = assessments.filter((attempt) => attempt.correct).length
  const needs = conceptsNeedingWork(attempts)
  return (
    <div className="space-y-8">
      <header className="max-w-3xl space-y-3">
        <p className="text-sm font-semibold tracking-[0.16em] uppercase text-soft">An interactive mathematics course</p>
        <h1 className="text-4xl font-semibold tracking-tight">Finding the Unknown</h1>
        <p className="text-xl text-soft">The Mathematics of Sums, Products and Deduction</p>
        <p className="leading-8">This course treats factorisation as the reversal of a structure. Two numbers are linked by a sum and a product. Understanding that link explains quadratic equations, instead of asking you to memorise a procedure.</p>
      </header>
      <section className="max-w-3xl space-y-3 rounded-2xl border border-line bg-elevated p-5" aria-labelledby="central-challenge">
        <h2 id="central-challenge" className="text-2xl font-semibold">The central challenge</h2>
        <p>Two numbers add together to give 11 and multiply to give 24.</p>
        <p>How can we determine precisely what those numbers are, establish that our answer is correct, and prove that no other unordered pair of real numbers satisfies both conditions?</p>
        <p className="text-sm text-soft">The solution is not shown here. The course builds the reason before the result.</p>
      </section>
      <section className="max-w-3xl space-y-3 rounded-2xl border-2 border-accent bg-elevated p-5" aria-labelledby="class-test-crash-course">
        <p className="text-sm font-semibold tracking-[0.16em] uppercase text-soft">Class test in two days</p>
        <h2 id="class-test-crash-course" className="text-2xl font-semibold">Finding the Unknown — Class Test Crash Course</h2>
        <p>Two sessions of about 60 minutes, plus an optional 15-minute rapid revision for the morning of the test. The module builds fluency with unknown numbers and quadratic factorisation. It stays separate from this course and from Understanding Algebra, and it does not replace either of them.</p>
        <div className="flex flex-wrap gap-3">
          <Link className="inline-flex min-h-11 items-center rounded-lg bg-accent px-4 font-semibold text-accent-ink" to="/crash">Open the crash course</Link>
          <Link className="inline-flex min-h-11 items-center rounded-lg border border-line px-4 font-semibold" to="/crash/rapid">15-minute rapid revision</Link>
        </div>
      </section>
      <div className="flex flex-wrap gap-3">
        <Link className="inline-flex min-h-11 items-center rounded-lg bg-accent px-4 font-semibold text-accent-ink" to={continueTo}>Continue learning</Link>
        <Link className="inline-flex min-h-11 items-center rounded-lg border border-line px-4 font-semibold" to="/laboratory">Mathematical laboratory</Link>
        <Link className="inline-flex min-h-11 items-center rounded-lg border border-line px-4 font-semibold" to="/reference">Reference</Link>
      </div>
      <dl className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Sections complete" value={`${ratio.done} / ${ratio.total}`} />
        <Stat label="Most recent section" value={recent ? recent.section.title : 'Not yet opened'} />
        <Stat label="Completed lesson records" value={String(completed)} />
        <Stat label="Assessment items correct" value={assessments.length ? `${correct} / ${assessments.length}` : 'No assessment yet'} />
      </dl>
      <section>
        <section className="max-w-3xl space-y-2 rounded-2xl border border-line p-4">
        <h2 className="text-xl font-semibold">Understanding Algebra — From First Principles</h2>
        <p>A separate course about factors and factorisation. Lesson 1 is available. Later lessons are registered and marked unavailable until they are built. Progress in that course is stored separately from this one.</p>
        <Link className="inline-flex min-h-11 items-center font-semibold underline" to="/algebra">Open Understanding Algebra</Link>
      </section>
      <h2 className="text-xl font-semibold">Concepts requiring further study</h2>
        {needs.length === 0 ? <p className="mt-2 text-soft">None yet. Progress is based on completed activities, not on time spent.</p> : (
          <ul className="mt-2 list-disc pl-5">{needs.map((concept) => <li key={concept}>{CONCEPT_LABELS[concept]}</li>)}</ul>
        )}
      </section>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return <div className="rounded-2xl border border-line bg-elevated p-4"><dt className="text-sm text-soft">{label}</dt><dd className="mt-1 font-semibold">{value}</dd></div>
}

export function CoursePage() {
  const params = useParams()
  const readingMode = usePreferences((state) => state.readingMode)
  const update = usePreferences((state) => state.update)
  const completeSection = useProgress((state) => state.completeSection)
  const chapter = course.chapters.find((item) => item.id === params.chapterId) ?? course.chapters[0]
  const section = chapter?.sections.find((item) => item.id === params.sectionId) ?? chapter?.sections[0]
  if (!chapter || !section) return <p>That section is not in the course.</p>
  const chapterIndex = course.chapters.findIndex((item) => item.id === chapter.id)
  const sectionIndex = chapter.sections.findIndex((item) => item.id === section.id)
  const next = nextSection(chapterIndex, sectionIndex)
  const previous = previousSection(chapterIndex, sectionIndex)
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm text-soft">Chapter {chapter.number}</p>
          <h1 className="text-3xl font-semibold">{chapter.title}</h1>
        </div>
        <div className="flex gap-2" role="group" aria-label="Reading mode">
          <Button variant={readingMode === 'guided' ? 'primary' : 'secondary'} onClick={() => void update({ readingMode: 'guided' })}>Guided</Button>
          <Button variant={readingMode === 'continuous' ? 'primary' : 'secondary'} onClick={() => void update({ readingMode: 'continuous' })}>Continuous</Button>
        </div>
      </div>
      {readingMode === 'continuous' ? (
        course.chapters.map((item) => (
          <section key={item.id} className="space-y-8">
            <h2 className="text-2xl font-semibold">Chapter {item.number}. {item.title}</h2>
            {item.sections.map((part) => (
              <LessonView key={part.id} chapterId={item.id} section={part} onComplete={() => void completeSection(item.id, part.id)} />
            ))}
          </section>
        ))
      ) : (
        <>
          <LessonView chapterId={chapter.id} section={section} onComplete={() => void completeSection(chapter.id, section.id)} />
          <div className="flex flex-wrap justify-between gap-3">
            {previous ? <Link className="underline" to={`/course/${previous.chapterId}/${previous.sectionId}`}>Previous</Link> : <span />}
            {next ? <Link className="underline" to={`/course/${next.chapterId}/${next.sectionId}`}>Next</Link> : <span />}
          </div>
          <RelatedTerms chapterId={chapter.id} />
        </>
      )}
    </div>
  )
}

export function LaboratoryPage() {
  const params = useParams()
  const selected = params.modelId ? modelById(params.modelId) : undefined
  if (selected) {
    const Model = selected.Component
    return (
      <div className="space-y-4">
        <Link className="underline" to="/laboratory">All models</Link>
        <h1 className="text-3xl font-semibold">{selected.title}</h1>
        <p>{selected.summary}</p>
        <ul className="list-disc pl-5">{selected.experiments.map((experiment) => <li key={experiment}>{experiment}</li>)}</ul>
        <Suspense fallback={<p>Loading the model…</p>}><Model /></Suspense>
        <Link className="underline" to={`/course/${selected.chapterId}`}>Related lesson</Link>
      </div>
    )
  }
  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-semibold">Mathematical laboratory</h1>
      <p>Every model can be used without following the course in order. Each one calculates from your inputs.</p>
      <ul className="grid gap-3 md:grid-cols-2">
        {modelCatalog.map((model) => (
          <li key={model.id} className="rounded-2xl border border-line bg-elevated p-4">
            <h2 className="font-semibold"><Link className="underline" to={`/laboratory/${model.id}`}>{model.title}</Link></h2>
            <p className="mt-2 text-sm text-soft">{model.summary}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function PracticePage() {
  const [concept, setConcept] = useState('all')
  const [limit, setLimit] = useState(8)
  const [generated, setGenerated] = useState<Question[]>([])
  const recordAttempt = useProgress((state) => state.recordAttempt)
  const attempts = useProgress((state) => state.attempts)
  const needs = conceptsNeedingWork(attempts)
  const filtered = questions.filter((question) => concept === 'all' || question.concept === concept)
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold">Practice centre</h1>
      <p>{questions.length} authored questions, plus generated practice built from known solutions.</p>
      <label className="block text-sm font-semibold">
        Concept
        <select className="mt-1 min-h-11 w-full max-w-md rounded-lg border border-line px-3" value={concept} onChange={(event) => setConcept(event.target.value)}>
          <option value="all">All concepts</option>
          {Object.entries(CONCEPT_LABELS).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
        </select>
      </label>
      <Button variant="secondary" onClick={() => { setConcept(needs[0] ?? 'all'); setLimit(8) }}>
        {needs.length ? `Study next: ${CONCEPT_LABELS[needs[0] ?? 'constraints']}` : 'No concept is currently flagged for further study'}
      </Button>
      <Button onClick={() => {
        const session = generateSession({ seed: Date.now() % 100000, count: 6, difficulty: 'gcse' })
        setGenerated(session.map((item, index) => ({
          id: `generated-${item.key}-${index}`,
          concept: 'direct-method',
          difficulty: item.difficulty,
          competency: 'fluency',
          format: 'pair',
          prompt: `Find two numbers with sum ${item.sum.toString()} and product ${item.product.toString()}.`,
          marks: 1,
          pair: { sum: item.sum.toString(), product: item.product.toString() },
          hints: ['Use the sign of the product first.', 'Compute the discriminant.', 'Take the square root if it is real.', 'Divide by two.'] as [string, string, string, string],
          solution: `The numbers are ${item.larger.toLatex()} and ${item.smaller.toLatex()}.`,
        })))
      }}>Generate a practice set</Button>
      {generated.map((question) => <QuestionCard key={question.id} question={question} showFeedback onResult={(result) => void recordAttempt({ questionId: question.id, conceptId: question.concept, competency: question.competency, difficulty: question.difficulty, correct: result.correct, firstCorrect: result.firstAttempt, hintsUsed: result.hintsUsed, errorCode: result.errorCode, mode: 'practice' })} />)}
      {filtered.slice(0, limit).map((question) => (
        <QuestionCard key={question.id} question={question} showFeedback onResult={(result) => void recordAttempt({ questionId: question.id, conceptId: question.concept, competency: question.competency, difficulty: question.difficulty, correct: result.correct, firstCorrect: result.firstAttempt, hintsUsed: result.hintsUsed, errorCode: result.errorCode, mode: 'practice' })} />
      ))}
      {limit < filtered.length ? (
        <Button variant="secondary" onClick={() => setLimit((current) => current + 12)}>
          Show more authored questions ({filtered.length - limit} remaining)
        </Button>
      ) : null}
    </div>
  )
}

export function AssessmentPage() {
  const [session, setSession] = useState<AssessmentRow | null>(null)
  const [loaded, setLoaded] = useState(false)
  useEffect(() => {
    void db.assessments.filter((row) => row.status === 'in-progress').last().then((row) => {
      setSession(row ?? null)
      setLoaded(true)
    })
  }, [])
  const start = async (mode: AssessmentRow['mode']) => {
    const row: AssessmentRow = {
      id: crypto.randomUUID(),
      mode,
      status: 'in-progress',
      questionIds: FINAL_ASSESSMENT_IDS,
      index: 0,
      responses: {},
      startedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    await db.assessments.put(row)
    setSession(row)
  }
  if (!loaded) return <p>Loading assessment…</p>
  if (!session) {
    return (
      <div className="space-y-4">
        <h1 className="text-3xl font-semibold">Assessment centre</h1>
        <p>Thirty-two questions across numerical fluency, logical reasoning, conceptual understanding and algebraic application. There is no time limit. You can leave and resume. This is a record of performance on these tasks, not a psychometric measure of intelligence.</p>
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => void start('learning')}>Learning assessment</Button>
          <Button variant="secondary" onClick={() => void start('independent')}>Independent assessment</Button>
        </div>
      </div>
    )
  }
  return <AssessmentRunner session={session} onChange={setSession} />
}

function AssessmentRunner({ session, onChange }: { session: AssessmentRow; onChange: (row: AssessmentRow | null) => void }) {
  const recordAttempt = useProgress((state) => state.recordAttempt)
  const [previousPercent, setPreviousPercent] = useState<number | null>(null)
  const questionId = session.questionIds[session.index] ?? session.questionIds[0]
  const question = questions.find((item) => item.id === questionId)
  useEffect(() => {
    if (session.status !== 'complete') return
    void db.assessments.where('status').equals('complete').toArray().then((rows) => {
      const earlier = rows.filter((row) => row.id !== session.id && row.summary)
      setPreviousPercent(earlier.at(-1)?.summary?.percent ?? null)
    })
  }, [session.id, session.status])
  const save = async (patch: Partial<AssessmentRow>) => {
    const next = { ...session, ...patch, updatedAt: new Date().toISOString() }
    await db.assessments.put(next)
    onChange(next)
  }
  if (session.status === 'complete' && session.summary) {
    return (
      <div className="space-y-4">
        <h1 className="text-3xl font-semibold">Assessment result</h1>
        <p>Score {session.summary.earned} / {session.summary.total} ({session.summary.percent}%). First-attempt accuracy {session.summary.firstAttemptPercent}%.</p>
        <h2 className="text-xl font-semibold">Competencies</h2>
        <ul>{Object.entries(session.summary.byCompetency).map(([name, band]) => <li key={name}>{name}: {band.percent}%</li>)}</ul>
        <h2 className="text-xl font-semibold">Concepts</h2>
        <ul>{Object.entries(session.summary.byConcept).map(([name, band]) => <li key={name}>{CONCEPT_LABELS[name as keyof typeof CONCEPT_LABELS] ?? name}: {band.percent}%</li>)}</ul>
        <p>Suggested revision follows the concepts with the lowest percentages. Confidence ratings elsewhere in the course are kept separate from this score.</p>
        <p>{previousPercent === null ? 'This is the first completed assessment stored on this device.' : `The previous completed assessment scored ${previousPercent}%.`}</p>
        <h2 className="text-xl font-semibold">Recorded error categories</h2>
        <ul>
          {Object.entries(session.responses).filter(([, response]) => response.errorCode).map(([id, response]) => (
            <li key={id}>{id}: {response.errorCode}</li>
          ))}
        </ul>
        <Button onClick={() => window.print()}>Print summary</Button>
        <Button variant="secondary" onClick={() => onChange(null)}>Close</Button>
      </div>
    )
  }
  if (!question) return <p>The assessment question is missing.</p>
  const finish = async (responses: AssessmentRow['responses']) => {
    const items = session.questionIds.map((id) => {
      const response = responses[id]
      const source = questions.find((item) => item.id === id)
      return {
        id,
        correct: Boolean(response?.correct),
        firstCorrect: Boolean(response?.firstCorrect),
        hintsUsed: response?.hintsUsed ?? 0,
        marks: source?.marks ?? 1,
        concept: source?.concept ?? 'constraints',
        competency: source?.competency ?? 'fluency',
      }
    })
    const summary = summariseScore(items)
    await save({ status: 'complete', responses, summary, completedAt: new Date().toISOString() })
  }
  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-semibold">{session.mode === 'learning' ? 'Learning assessment' : 'Independent assessment'}</h1>
      <p>Question {session.index + 1} of {session.questionIds.length}. Feedback is {session.mode === 'learning' ? 'immediate' : 'withheld until you submit the assessment'}.</p>
      <QuestionCard
        key={question.id}
        question={question}
        showFeedback={session.mode === 'learning'}
        onResult={(result) => {
          const responses = {
            ...session.responses,
            [question.id]: {
              answer: result.answer,
              attempts: (session.responses[question.id]?.attempts ?? 0) + 1,
              correct: result.correct,
              firstCorrect: session.responses[question.id] ? session.responses[question.id].firstCorrect : result.firstAttempt,
              hintsUsed: result.hintsUsed,
              submitted: true,
              errorCode: result.errorCode,
            },
          }
          void recordAttempt({
            questionId: question.id,
            conceptId: question.concept,
            competency: question.competency,
            difficulty: question.difficulty,
            correct: result.correct,
            firstCorrect: result.firstAttempt && !session.responses[question.id],
            hintsUsed: result.hintsUsed,
            errorCode: result.errorCode,
            mode: 'assessment',
            assessmentId: session.id,
          })
          void save({ responses })
        }}
      />
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" onClick={() => void save({ index: Math.max(0, session.index - 1) })}>Previous</Button>
        {session.index < session.questionIds.length - 1 ? (
          <Button onClick={() => void save({ index: session.index + 1 })}>Next</Button>
        ) : (
          <Button onClick={() => void finish(session.responses)}>Submit assessment</Button>
        )}
      </div>
    </div>
  )
}

export function ReferencePage() {
  const [query, setQuery] = useState('')
  const entries = referenceEntries.filter((entry) => `${entry.title} ${entry.explanation}`.toLowerCase().includes(query.toLowerCase()))
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold">Mathematical reference</h1>
      <input className="min-h-11 w-full max-w-md rounded-lg border border-line px-3" value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Search the reference" />
      {entries.map((entry) => (
        <article key={entry.id} id={entry.id} className="space-y-2 rounded-2xl border border-line p-4">
          <h2 className="text-xl font-semibold">{entry.title}</h2>
          <MathText display latex={entry.latex} />
          <p><strong>Meaning. </strong>{entry.meaning}</p>
          <p><strong>Conditions. </strong>{entry.conditions}</p>
          <p><strong>Explanation. </strong>{entry.explanation}</p>
          <p><strong>Example. </strong>{entry.example}</p>
          <Link className="underline" to={`/course/${entry.chapterId}`}>Derivation in the course</Link>
        </article>
      ))}
    </div>
  )
}

export function GlossaryPage() {
  const params = useParams()
  const [query, setQuery] = useState('')
  const selected = glossary.find((entry) => entry.id === params.termId)
  const entries = glossary.filter((entry) => entry.term.toLowerCase().includes(query.toLowerCase()) || entry.definition.toLowerCase().includes(query.toLowerCase()))
  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-semibold">Glossary</h1>
      <input className="min-h-11 w-full max-w-md rounded-lg border border-line px-3" aria-label="Search the glossary" value={query} onChange={(event) => setQuery(event.target.value)} />
      {selected ? <article className="rounded-2xl border border-line p-4"><h2 className="text-xl font-semibold">{selected.term}</h2><p>{selected.definition}</p></article> : null}
      <ul className="space-y-3">
        {entries.map((entry) => (
          <li key={entry.id}><Link className="font-semibold underline" to={`/glossary/${entry.id}`}>{entry.term}</Link>: {entry.definition}</li>
        ))}
      </ul>
    </div>
  )
}

export function ProgressPage() {
  const lessons = useProgress((state) => state.lessons)
  const attempts = useProgress((state) => state.attempts)
  const ratio = completionRatio(lessons)
  const concepts = Object.keys(CONCEPT_LABELS) as (keyof typeof CONCEPT_LABELS)[]
  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-semibold">Progress</h1>
      <p>{ratio.done} of {ratio.total} sections are marked complete. States are not-yet-explored, introduced, developing, demonstrated and secure. Secure understanding needs at least five hint-light attempts with first-attempt accuracy of at least 85%. One incorrect answer does not by itself erase a recent pattern.</p>
      <p>Class test crash course: {crashUnits.filter((unit) => lessons[crashSectionId(unit.id)]?.status === 'completed').length} of {crashUnits.length} parts marked complete. That record is separate from the section count above.</p>
      <ul className="space-y-2">
        {concepts.map((concept) => {
          const visited = course.chapters.some((chapter) => chapter.concepts.includes(concept) && chapter.sections.some((section) => lessons[section.id]))
          const state = masteryFor(concept, attempts, visited)
          return <li key={concept} className="flex justify-between gap-3 border-b border-line py-2"><span>{CONCEPT_LABELS[concept]}</span><span>{state}</span></li>
        })}
      </ul>
    </div>
  )
}

export function SettingsPage() {
  const prefs = usePreferences()
  const reload = useProgress((state) => state.reload)
  const [message, setMessage] = useState('')
  const [confirmReset, setConfirmReset] = useState(false)
  const download = async () => {
    const data = await exportProgress()
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'finding-the-unknown-progress.json'
    link.click()
    URL.revokeObjectURL(url)
  }
  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-3xl font-semibold">Settings</h1>
      <fieldset className="space-y-2">
        <legend className="font-semibold">Theme</legend>
        {(['system', 'light', 'dark'] as const).map((theme) => (
          <label key={theme} className="flex min-h-11 items-center gap-2"><input type="radio" name="theme" checked={prefs.theme === theme} onChange={() => void prefs.update({ theme })} />{theme}</label>
        ))}
      </fieldset>
      <label className="block font-semibold">Text scale
        <input className="mt-2 w-full" type="range" min={0.9} max={1.5} step={0.05} value={prefs.textScale} aria-valuetext={`${Math.round(prefs.textScale * 100)} percent`} onChange={(event) => void prefs.update({ textScale: Number(event.target.value) })} />
      </label>
      <label className="flex min-h-11 items-center gap-2"><input type="checkbox" checked={prefs.reducedMotion} onChange={(event) => void prefs.update({ reducedMotion: event.target.checked })} />Reduce motion</label>
      <label className="flex min-h-11 items-center gap-2"><input type="checkbox" checked={prefs.reducedComplexity} onChange={(event) => void prefs.update({ reducedComplexity: event.target.checked })} />Reduce visual complexity</label>
      <section className="space-y-2">
        <h2 className="text-xl font-semibold">Progress backup</h2>
        <p>Progress is stored in this browser. Clearing site data removes it. Export a JSON file if you want a backup. Nothing is sent to a server.</p>
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => void download()}>Export progress</Button>
          <label className="inline-flex min-h-11 cursor-pointer items-center rounded-lg border border-line px-4 font-semibold">
            Import progress
            <input className="sr-only" type="file" accept="application/json" onChange={async (event) => {
              const file = event.target.files?.[0]
              if (!file) return
              try {
                await importProgress(JSON.parse(await file.text()))
                await reload()
                setMessage('Progress imported.')
              } catch (error) {
                setMessage(error instanceof Error ? error.message : 'The file could not be imported.')
              }
            }} />
          </label>
          <Button variant="danger" onClick={() => setConfirmReset(true)}>Reset progress</Button>
        </div>
        {confirmReset ? (
          <div className="rounded-xl border border-danger p-3">
            <p>This deletes lesson records, attempts, reflections and unfinished assessments on this device. Preferences are kept.</p>
            <div className="mt-2 flex gap-2">
              <Button variant="danger" onClick={() => { void resetProgress().then(() => reload()); setConfirmReset(false); setMessage('Progress reset.') }}>Confirm reset</Button>
              <Button variant="secondary" onClick={() => setConfirmReset(false)}>Cancel</Button>
            </div>
          </div>
        ) : null}
        {message ? <p role="status">{message}</p> : null}
      </section>
      <section className="space-y-2">
        <h2 className="text-xl font-semibold">Privacy</h2>
        <p>The application is entirely on your device after it has been cached. It does not create an account, collect a name, or send answers anywhere. Exported files leave the device only when you save or share them.</p>
      </section>
      <section className="space-y-2">
        <h2 className="text-xl font-semibold">Install</h2>
        <p>Use the browser’s install control where it is offered. On iPhone, open the Share menu and choose Add to Home Screen. On desktop Chrome or Edge, use the install icon in the address bar. After installation the course, models and assessments work offline.</p>
      </section>
    </div>
  )
}

function nextSection(chapterIndex: number, sectionIndex: number) {
  const chapter = course.chapters[chapterIndex]
  const nextInChapter = chapter?.sections[sectionIndex + 1]
  if (chapter && nextInChapter) return { chapterId: chapter.id, sectionId: nextInChapter.id }
  const following = course.chapters[chapterIndex + 1]
  const first = following?.sections[0]
  if (following && first) return { chapterId: following.id, sectionId: first.id }
  return null
}

function previousSection(chapterIndex: number, sectionIndex: number) {
  const chapter = course.chapters[chapterIndex]
  const previousInChapter = chapter?.sections[sectionIndex - 1]
  if (chapter && previousInChapter) return { chapterId: chapter.id, sectionId: previousInChapter.id }
  const preceding = course.chapters[chapterIndex - 1]
  const last = preceding?.sections.at(-1)
  if (preceding && last) return { chapterId: preceding.id, sectionId: last.id }
  return null
}
