import { existsSync } from 'node:fs'
import path from 'node:path'

export type ImageGroup = 'machines' | 'categories' | 'industries'

/** Public path of a generated photo (public/images/<group>/<slug>.webp) or null if none exists. */
export function imageFor(group: ImageGroup, slug: string): string | null {
  const rel = `/images/${group}/${slug}.webp`
  return existsSync(path.join(process.cwd(), 'public', rel)) ? rel : null
}

/** First sentence of a text (for short card lines). */
export function firstSentence(text: string, max = 120) {
  const clean = text.replace(/\s+/g, ' ').trim()
  const m = /^(.{30,}?[.!?])(\s|$)/.exec(clean)
  const s = m ? m[1] : clean
  return s.length <= max ? s : teaser(s, max)
}

/** First sentence(s) of a text, trimmed to roughly `max` characters on a word boundary. */
export function teaser(text: string, max = 210) {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (clean.length <= max) return clean
  const cut = clean.slice(0, max)
  const end = Math.max(cut.lastIndexOf('. '), -1)
  return end > 80 ? cut.slice(0, end + 1) : `${cut.slice(0, cut.lastIndexOf(' '))} …`
}
