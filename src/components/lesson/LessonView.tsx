import { lazy, Suspense, useEffect } from 'react'
import { Link } from 'react-router'
import type { Block, ConceptId, Section } from '../../types/course.ts'
import type { Question } from '../../types/question.ts'
import { getQuestion } from '../../content/questions.ts'
import { glossary } from '../../content/glossary.ts'
import { modelById } from '../interactive/registry.tsx'

const EliminationTable = lazy(() => import('../interactive/explorers.tsx').then((module) => ({ default: module.EliminationTable })))
import { QuestionCard } from '../assessment/QuestionCard.tsx'
import { MathText, RichText } from '../mathematics/MathText.tsx'
import { Button } from '../common/Controls.tsx'
import { useProgress } from '../../stores/progress.ts'

export function LessonView({
  chapterId,
  section,
  onComplete,
  trackResume = true,
  resolveQuestion = getQuestion,
  allowHints = true,
  showFeedback = true,
}: {
  chapterId: string
  section: Section
  onComplete: () => void
  trackResume?: boolean
  resolveQuestion?: (id: string) => Question
  allowHints?: boolean
  showFeedback?: boolean
}) {
  const visitSection = useProgress((state) => state.visitSection)
  const recordAttempt = useProgress((state) => state.recordAttempt)
  const saveReflection = useProgress((state) => state.saveReflection)
  useEffect(() => {
    void visitSection(chapterId, section.id, { trackResume })
  }, [chapterId, section.id, trackResume, visitSection])

  return (
    <article className="space-y-6">
      <header>
        <h2 className="text-2xl font-semibold tracking-tight">{section.title}</h2>
      </header>
      {section.blocks.map((block, index) => (
        <BlockView
          key={`${section.id}-${index}`}
          block={block}
          resolveQuestion={resolveQuestion}
          allowHints={allowHints}
          showFeedback={showFeedback}
          onAttempt={(questionId, result) => {
            const question = resolveQuestion(questionId)
            void recordAttempt({
              questionId,
              conceptId: question.concept,
              competency: question.competency,
              difficulty: question.difficulty,
              correct: result.correct,
              firstCorrect: result.firstAttempt,
              hintsUsed: result.hintsUsed,
              errorCode: result.errorCode,
              mode: 'lesson',
            })
          }}
          onReflection={(id, concept, note, confidence) => {
            void saveReflection({ id, conceptId: concept, note, confidence })
          }}
        />
      ))}
      <Button onClick={onComplete}>Mark this section complete</Button>
    </article>
  )
}

function BlockView({
  block,
  onAttempt,
  onReflection,
  resolveQuestion,
  allowHints,
  showFeedback,
}: {
  block: Block
  onAttempt: (questionId: string, result: { correct: boolean; hintsUsed: number; errorCode?: string; firstAttempt: boolean }) => void
  onReflection: (id: string, concept: ConceptId, note: string, confidence: 'not-yet' | 'partly' | 'confident') => void
  resolveQuestion: (id: string) => Question
  allowHints: boolean
  showFeedback: boolean
}) {
  if (block.type === 'p') return <p className="prose-measure leading-8"><RichText text={block.text} /></p>
  if (block.type === 'h') return <h3 className="text-xl font-semibold">{block.text}</h3>
  if (block.type === 'math') return <figure><MathText display latex={block.latex} />{block.caption ? <figcaption className="text-sm text-soft">{block.caption}</figcaption> : null}</figure>
  if (block.type === 'callout') {
    return (
      <aside className="rounded-2xl border border-line bg-muted p-4">
        <h3 className="font-semibold">{block.title}</h3>
        <p className="mt-2 leading-7"><RichText text={block.text} /></p>
      </aside>
    )
  }
  if (block.type === 'list') {
    const ListTag = block.ordered ? 'ol' : 'ul'
    return <ListTag className={`${block.ordered ? 'list-decimal' : 'list-disc'} space-y-2 pl-6`}>{block.items.map((item) => <li key={item}><RichText text={item} /></li>)}</ListTag>
  }
  if (block.type === 'proof') {
    return (
      <section className="space-y-3 rounded-2xl border border-line p-4">
        <h3 className="font-semibold">{block.title}</h3>
        <ol className="space-y-3">
          {block.steps.map((step, index) => (
            <li key={step.title}>
              <h4 className="font-semibold">{index + 1}. {step.title}</h4>
              <p><RichText text={step.text} /></p>
              {step.latex ? <MathText display latex={step.latex} /> : null}
            </li>
          ))}
        </ol>
      </section>
    )
  }
  if (block.type === 'example') {
    return (
      <section className="space-y-2 rounded-2xl border border-line p-4">
        <h3 className="font-semibold">{block.title}</h3>
        <p>{block.prompt}</p>
        {block.steps.map((step) => (
          <div key={step.text}>
            <p>{step.text}</p>
            {step.latex ? <MathText display latex={step.latex} /> : null}
          </div>
        ))}
        <p className="font-semibold">{block.conclusion}</p>
      </section>
    )
  }
  if (block.type === 'model') {
    const model = modelById(block.model)
    if (!model) return null
    const Model = model.Component
    return (
      <Suspense fallback={<p>Loading the mathematical model…</p>}>
        <Model />
        <p className="text-sm text-soft">Suggested experiment: {model.experiments[0]}</p>
      </Suspense>
    )
  }
  if (block.type === 'elimination') {
    return (
      <Suspense fallback={<p>Loading the elimination table…</p>}>
        <EliminationTable />
      </Suspense>
    )
  }
  if (block.type === 'question') {
    const question = resolveQuestion(block.id)
    return <QuestionCard question={question} showFeedback={showFeedback} allowHints={allowHints} onResult={(result) => onAttempt(block.id, result)} />
  }
  if (block.type === 'reflection') {
    return (
      <form
        className="space-y-3 rounded-2xl border border-line p-4"
        onSubmit={(event) => {
          event.preventDefault()
          const data = new FormData(event.currentTarget)
          onReflection(block.id, block.concept, String(data.get('note') ?? ''), (String(data.get('confidence') ?? 'partly') as 'not-yet' | 'partly' | 'confident'))
        }}
      >
        <h3 className="font-semibold">{block.prompt}</h3>
        {block.prompts.map((prompt) => <p key={prompt}>{prompt}</p>)}
        <label className="block text-sm font-semibold">Your note<textarea name="note" className="mt-1 min-h-28 w-full rounded-lg border border-line p-3" /></label>
        <label className="block text-sm font-semibold">
          Confidence
          <select name="confidence" className="mt-1 min-h-11 w-full rounded-lg border border-line px-3" defaultValue="partly">
            <option value="not-yet">Not yet</option>
            <option value="partly">Partly</option>
            <option value="confident">Confident</option>
          </select>
        </label>
        <Button type="submit">Save reflection</Button>
        <details>
          <summary className="cursor-pointer font-semibold">Model explanation</summary>
          <p className="mt-2">{block.model}</p>
        </details>
      </form>
    )
  }
  return null
}

export function RelatedTerms({ chapterId }: { chapterId: string }) {
  const terms = glossary.filter((entry) => entry.chapterId === chapterId)
  if (terms.length === 0) return null
  return (
    <div className="space-y-3">
      <h2 className="text-sm font-semibold tracking-wide uppercase">Related terms</h2>
      {terms.map((term) => (
        <p key={term.id}><Link className="font-semibold underline" to={`/glossary/${term.id}`}>{term.term}</Link>: {term.definition}</p>
      ))}
    </div>
  )
}
