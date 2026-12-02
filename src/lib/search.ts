/** Client-safe search helpers (no Node APIs). */

export type SearchEntry = {
  /** type label, e.g. "Engine" */
  t: string
  title: string
  sub?: string
  href: string
  /** extra keywords (models, aliases, regions …) */
  k?: string
}

/** Cat part numbers look like 1R-0750, 326-1644, 10R-4462 (with or without dash). */
const PART_NO = /^[0-9][0-9a-z]{1,2}-?[0-9]{4}$/i

export function looksLikePartNumber(q: string) {
  return q
    .split(/[\s,;]+/)
    .filter(Boolean)
    .every((x) => PART_NO.test(x)) && q.trim().length > 0
}

export function normalizePartNumbers(q: string) {
  return q
    .split(/[\s,;]+/)
    .filter(Boolean)
    .map((x) => {
      const s = x.toUpperCase()
      return s.includes('-') ? s : s.replace(/^([0-9][0-9A-Z]{1,2})([0-9]{4})$/, '$1-$2')
    })
    .join(', ')
}

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[®™]/g, '')

export function searchEntries(index: SearchEntry[], query: string, limit = 8): SearchEntry[] {
  const q = norm(query).trim()
  if (!q) return []
  const tokens = q.split(/[\s,/]+/).filter((t) => t.length > 0)
  const scored: { e: SearchEntry; s: number }[] = []
  for (const e of index) {
    const title = norm(e.title)
    const hay = `${title} ${norm(e.sub ?? '')} ${norm(e.k ?? '')} ${norm(e.t)}`
    let s = 0
    let all = true
    for (const t of tokens) {
      const tt = t.replace(/^cat$/, '')
      if (!tt) continue
      if (title === tt) s += 120
      else if (title.startsWith(tt) || title.includes(` ${tt}`)) s += 60
      else if (title.includes(tt)) s += 35
      else if (new RegExp(`(^|[^a-z0-9])${escapeRe(tt)}`).test(hay)) s += 18
      else if (hay.includes(tt)) s += 8
      else all = false
    }
    if (all && s > 0) scored.push({ e, s: s - title.length * 0.05 })
  }
  return scored
    .sort((a, b) => b.s - a.s)
    .slice(0, limit)
    .map((x) => x.e)
}

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
