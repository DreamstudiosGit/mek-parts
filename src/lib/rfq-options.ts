/**
 * Client-safe RFQ constants and helpers. Must not import zod or server-only modules,
 * so the quote form bundle stays small.
 */

export const REQUEST_TYPES = [
  { value: 'parts', label: 'Parts by part number', hint: 'I have part numbers or a parts list' },
  { value: 'engine', label: 'Engine or major component', hint: 'Complete engine, long/short block, transmission, final drive …' },
  { value: 'identify', label: 'Help identifying parts', hint: 'I know the machine, not the part numbers' },
] as const

export const URGENCY = [
  { value: 'machine-down', label: 'Machine down', hint: 'Fastest available option' },
  { value: 'planned', label: 'Planned maintenance', hint: 'Needed for a scheduled service' },
  { value: 'stock', label: 'Stock order', hint: 'Replenishing inventory' },
] as const

export const INCOTERMS = ['Not sure', 'EXW', 'FCA', 'CPT', 'CIP', 'DAP', 'DPU', 'DDP', 'FOB', 'CFR', 'CIF'] as const

export const CONTACT_PREF = [
  { value: 'email', label: 'E-mail' },
  { value: 'whatsapp', label: 'WhatsApp' },
  { value: 'phone', label: 'Phone' },
] as const

export const UPLOAD = {
  maxFiles: 5,
  maxFileBytes: 8 * 1024 * 1024,
  maxTotalBytes: 15 * 1024 * 1024,
  extensions: ['pdf', 'xlsx', 'xls', 'csv', 'txt', 'docx', 'jpg', 'jpeg', 'png', 'webp', 'heic'],
}

export const LIMITS = { parts: 6000, description: 3000, message: 3000 }

const PN = /\b([0-9][0-9A-Za-z]{1,2}-?[0-9]{4})\b/g
const normPn = (s: string) => {
  const u = s.toUpperCase()
  return u.includes('-') ? u : u.replace(/^(.{2,3})(\d{4})$/, '$1-$2')
}

export type PartLine = { partNumber: string; qty?: number; note?: string }

/** Parse one segment that contains exactly one part number. */
function parseSegment(seg: string, pnMatch: RegExpMatchArray): PartLine {
  const partNumber = normPn(pnMatch[1])
  const idx = pnMatch.index ?? 0
  const rest = `${seg.slice(0, idx)} ${seg.slice(idx + pnMatch[1].length)}`.trim()
  // a standalone integer is the quantity ("4", "x4", "4 pcs", "qty 4")
  const q = /(?:^|[\s,;:x×*])(\d{1,5})(?=$|[\s,;.)]|pcs?\b|ea\b)/i.exec(rest)
  const qty = q && Number(q[1]) > 0 ? Number(q[1]) : undefined
  const note = (q ? rest.slice(0, q.index) + ' ' + rest.slice(q.index + q[0].length) : rest)
    .replace(/\b(qty|pcs?|pieces?|ea)\b\.?/gi, ' ')
    .replace(/(^|\s)[x×*](\s|$)/gi, ' ')
    .replace(/[\t,;:]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  return { partNumber, qty, note: note || undefined }
}

/** Parse a pasted parts list: "1R-0750, 4" / "1R-0750\t4" / "4 x 1R0749" / "1R-0750 2, 326-1644 1". */
export function parsePartLines(text: string | undefined): PartLine[] {
  if (!text) return []
  const out: PartLine[] = []
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim()
    if (!line) continue
    const matches = [...line.matchAll(PN)]
    if (!matches.length) {
      out.push({ partNumber: '', note: line.slice(0, 200) })
      continue
    }
    if (matches.length === 1) {
      out.push(parseSegment(line, matches[0]))
      continue
    }
    // several part numbers on one line: split before each match and parse each segment on its own
    for (let i = 0; i < matches.length; i++) {
      const start = matches[i].index ?? 0
      const end = i + 1 < matches.length ? (matches[i + 1].index ?? line.length) : line.length
      const seg = line.slice(start, end)
      const m = [...seg.matchAll(PN)][0]
      if (m) out.push(parseSegment(seg, m))
    }
  }
  return out.slice(0, 300)
}
