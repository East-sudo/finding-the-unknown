import katex from 'katex'
import { useMemo } from 'react'
import { glossary } from '../../content/glossary.ts'

interface MathProps {
  latex: string
  display?: boolean
}

export function MathText({ latex, display = false }: MathProps) {
  const html = useMemo(
    () =>
      katex.renderToString(latex, {
        throwOnError: false,
        output: 'htmlAndMathml',
        displayMode: display,
        trust: false,
      }),
    [display, latex],
  )
  return (
    <span
      className={display ? 'my-4 block overflow-x-auto' : 'inline-block max-w-full overflow-x-auto align-middle'}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}

export function RichText({ text }: { text: string }) {
  const parts = useMemo(() => splitRichText(text), [text])
  return (
    <>
      {parts.map((part, index) => {
        if (part.kind === 'math') return <MathText key={index} latex={part.value} />
        if (part.kind === 'bold') return <strong key={index}>{part.value}</strong>
        if (part.kind === 'term') {
          const entry = glossary.find((item) => item.id === part.value || item.term.toLowerCase() === part.value.toLowerCase())
          if (!entry) return <span key={index}>{part.value}</span>
          return (
            <abbr
              key={index}
              title={entry.definition}
              className="cursor-help border-b border-dotted border-soft text-inherit no-underline"
            >
              {entry.term}
            </abbr>
          )
        }
        return <span key={index}>{part.value}</span>
      })}
    </>
  )
}

type Part = { kind: 'text' | 'math' | 'bold' | 'term'; value: string }

function splitRichText(text: string): Part[] {
  const pattern = /\$([^$]+)\$|\*\*([^*]+)\*\*|\[\[([^\]]+)\]\]/g
  const parts: Part[] = []
  let cursor = 0
  for (const match of text.matchAll(pattern)) {
    const index = match.index ?? 0
    if (index > cursor) parts.push({ kind: 'text', value: text.slice(cursor, index) })
    if (match[1]) parts.push({ kind: 'math', value: match[1] })
    else if (match[2]) parts.push({ kind: 'bold', value: match[2] })
    else if (match[3]) parts.push({ kind: 'term', value: match[3] })
    cursor = index + match[0].length
  }
  if (cursor < text.length) parts.push({ kind: 'text', value: text.slice(cursor) })
  return parts
}
