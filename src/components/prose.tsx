import Link from 'next/link'
import type { ReactNode } from 'react'

/**
 * Minimal, safe Markdown subset renderer for guide bodies:
 * paragraphs, "- " bullets, "1. " numbered lists, ### sub-headings, **bold**, *italic*, [text](https://url),
 * and internal links [text](/path/) to pages of this site (same tab).
 * No raw HTML is ever rendered.
 */
export function Prose({ markdown, className }: { markdown: string; className?: string }) {
  const blocks = markdown.replace(/\r\n/g, '\n').split(/\n{2,}/)
  return (
    <div className={className ?? 'prose-mek'}>
      {blocks.map((block, i) => {
        const lines = block.split('\n').filter((l) => l.trim().length)
        if (!lines.length) return null
        if (lines.every((l) => /^\s*[-*]\s+/.test(l))) {
          return (
            <ul key={i}>
              {lines.map((l, j) => (
                <li key={j}>{inline(l.replace(/^\s*[-*]\s+/, ''))}</li>
              ))}
            </ul>
          )
        }
        if (lines.every((l) => /^\s*\d+[.)]\s+/.test(l))) {
          return (
            <ol key={i}>
              {lines.map((l, j) => (
                <li key={j}>{inline(l.replace(/^\s*\d+[.)]\s+/, ''))}</li>
              ))}
            </ol>
          )
        }
        if (/^#{2,4}\s+/.test(lines[0]) && lines.length === 1) {
          return <h3 key={i}>{inline(lines[0].replace(/^#{2,4}\s+/, ''))}</h3>
        }
        // mixed block: paragraph lines followed by list lines
        const firstList = lines.findIndex((l) => /^\s*([-*]|\d+[.)])\s+/.test(l))
        if (firstList > 0) {
          const para = lines.slice(0, firstList).join(' ')
          const list = lines.slice(firstList)
          const ordered = /^\s*\d+[.)]\s+/.test(list[0])
          const items = list.map((l, j) => <li key={j}>{inline(l.replace(/^\s*([-*]|\d+[.)])\s+/, ''))}</li>)
          return (
            <div key={i}>
              <p>{inline(para)}</p>
              {ordered ? <ol className="mt-3">{items}</ol> : <ul className="mt-3">{items}</ul>}
            </div>
          )
        }
        return <p key={i}>{inline(lines.join(' '))}</p>
      })}
    </div>
  )
}

const TOKEN = /(\*\*[^*]+\*\*|\*[^*\s][^*]*\*|\[[^\]]+\]\((?:https?:\/\/[^)\s]+|\/(?!\/)[^)\s]*)\))/g

function inline(text: string): ReactNode[] {
  const out: ReactNode[] = []
  let last = 0
  let m: RegExpExecArray | null
  let k = 0
  TOKEN.lastIndex = 0
  while ((m = TOKEN.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index))
    const t = m[0]
    if (t.startsWith('**')) out.push(<strong key={k++}>{t.slice(2, -2)}</strong>)
    else if (t.startsWith('[')) {
      const internal = /^\[([^\]]+)\]\((\/(?!\/)[^)\s]*)\)$/.exec(t)
      const mm = /^\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)$/.exec(t)
      if (internal)
        out.push(
          <Link key={k++} href={internal[2]}>
            {internal[1]}
          </Link>,
        )
      else if (mm)
        out.push(
          <a key={k++} href={mm[2]} target="_blank" rel="noopener noreferrer">
            {mm[1]}
          </a>,
        )
    } else out.push(<em key={k++}>{t.slice(1, -1)}</em>)
    last = m.index + t.length
  }
  if (last < text.length) out.push(text.slice(last))
  return out
}

/** Plain-text version (for llms-full.txt and search). */
export function stripMarkdown(md: string) {
  return md
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
}
