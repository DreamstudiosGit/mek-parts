import { isIP } from 'node:net'
import { createTransport } from 'nodemailer'
import { NextResponse, type NextRequest } from 'next/server'
import { site } from '@/config/site'
import { countryName } from '@/lib/iso-countries'
import { newReference, parsePartLines, RfqSchema, UPLOAD, URGENCY, type Rfq } from '@/lib/rfq'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/* ------------------------------------------------------------ rate limit */
// Fixed-window counter per client, in memory (Coolify runs one container by default).
// Entries expire after WINDOW_MS; a timer sweeps them so no IP is held longer than that.
const WINDOW_MS = 10 * 60 * 1000
const MAX_PER_WINDOW = 6
const MAX_KEYS = 10_000
const hits = new Map<string, { start: number; count: number }>()

const g = globalThis as unknown as { __rfqSweep?: ReturnType<typeof setInterval> }
if (!g.__rfqSweep) {
  g.__rfqSweep = setInterval(() => {
    const now = Date.now()
    for (const [k, v] of hits) if (now - v.start >= WINDOW_MS) hits.delete(k)
  }, 60_000)
  g.__rfqSweep.unref?.()
}

function clientKey(req: NextRequest) {
  // Behind Coolify's Traefik the right-most X-Forwarded-For entry is the one the proxy added.
  const xff = (req.headers.get('x-forwarded-for') ?? '').split(',').map((s) => s.trim()).filter(Boolean)
  const raw = xff[xff.length - 1] || req.headers.get('x-real-ip') || ''
  const v = isIP(raw)
  if (v === 4) return raw
  if (v === 6) return `${raw.toLowerCase().split(':').slice(0, 4).join(':')}::/64`
  return 'unknown'
}

function rateLimited(key: string) {
  const now = Date.now()
  const entry = hits.get(key)
  if (!entry || now - entry.start >= WINDOW_MS) {
    if (hits.size >= MAX_KEYS) hits.delete(hits.keys().next().value as string)
    hits.set(key, { start: now, count: 1 })
    return false
  }
  entry.count++
  return entry.count > MAX_PER_WINDOW
}

/* --------------------------------------------------------------- helpers */
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

type Body = { ok: boolean; ref?: string; code?: string; error?: string; fieldErrors?: Record<string, string>; dev?: boolean }

function respond(req: NextRequest, status: number, body: Body) {
  const wantsJson = (req.headers.get('accept') ?? '').includes('application/json')
  if (wantsJson) return NextResponse.json(body, { status })
  // No-JavaScript fallback (classic form post).
  if (body.ok) {
    // Relative Location: the browser resolves it against the public origin it used (works behind any proxy).
    return new Response(null, { status: 303, headers: { Location: `/request-a-quote/thanks/?ref=${encodeURIComponent(String(body.ref))}` } })
  }
  const errors = Object.values(body.fieldErrors ?? {}).filter(Boolean)
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Please check your request — MEK Parts</title>
<style>body{font:17px/1.6 system-ui,sans-serif;background:#f5f4f0;color:#10222c;margin:0;padding:48px 20px}main{max-width:640px;margin:auto}h1{font-size:28px;line-height:1.2}li{margin:.3em 0}a{color:#16394d}</style></head>
<body><main><h1>Your request could not be sent yet</h1><p>${esc(body.error ?? 'Please check the form and try again.')}</p>
${errors.length ? `<ul>${errors.map((e) => `<li>${esc(e)}</li>`).join('')}</ul>` : ''}
<p>Use your browser's <strong>Back</strong> button — your entries are kept.</p>
<p>Or send the request directly: <a href="https://wa.me/${esc(site.contact.whatsapp)}">WhatsApp ${esc(site.contact.whatsappDisplay)}</a> · <a href="mailto:${esc(site.contact.email)}">${esc(site.contact.email)}</a></p>
<p><a href="/request-a-quote/">Back to the quote form</a></p></main></body></html>`
  return new Response(html, { status, headers: { 'Content-Type': 'text/html; charset=utf-8' } })
}

function smtpConfigured() {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_FROM)
}

function transporter() {
  const port = Number(process.env.SMTP_PORT || 587)
  const secure = process.env.SMTP_SECURE ? process.env.SMTP_SECURE === 'true' : port === 465
  return createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure,
    // enforce STARTTLS unless implicit TLS is used (opt-out only for a trusted local relay)
    requireTLS: !secure && process.env.SMTP_REQUIRE_TLS !== 'false',
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS ?? '' } : undefined,
  })
}

const label = (v: string | undefined, list: readonly { value: string; label: string }[]) => list.find((x) => x.value === v)?.label ?? v

function buildMail(ref: string, d: Rfq, files: File[]) {
  const lines = parsePartLines(d.parts)
  const country = `${countryName(d.country)} (${d.country})`
  const rows: [string, string | undefined][] = [
    ['Reference', ref],
    ['Request type', d.requestType],
    ['Urgency', label(d.urgency, URGENCY)],
    ['Delivery country', country],
    ['Delivery city / port', d.deliveryCity],
    ['Incoterm preference', d.incoterm],
    ['Machine model', d.machineModel],
    ['Serial no. / prefix', d.serial],
    ['Engine', d.engine],
    ['Arrangement no.', d.arrangement],
    ['Name', d.name],
    ['Company', d.company],
    ['E-mail', d.email],
    ['Phone / WhatsApp', d.phone],
    ['Preferred contact', d.preferredContact],
    ['Sent from page', d.page],
    ['Page context', d.context],
  ]
  const filled = rows.filter(([, v]) => v) as [string, string][]
  const partsTable = lines.length
    ? `<table cellpadding="6" style="border-collapse:collapse;font:14px/1.4 Arial,sans-serif"><tr style="background:#eee"><th align="left">#</th><th align="left">Part number</th><th align="left">Qty</th><th align="left">Note</th></tr>${lines
        .map(
          (l, i) =>
            `<tr style="border-top:1px solid #ddd"><td>${i + 1}</td><td><b>${esc(l.partNumber || '—')}</b></td><td>${l.qty ?? ''}</td><td>${esc(l.note ?? '')}</td></tr>`,
        )
        .join('')}</table>`
    : ''

  const text = [
    `New quote request ${ref}`,
    '',
    ...filled.map(([k, v]) => `${k}: ${v}`),
    '',
    'PART LIST',
    d.parts ?? '—',
    '',
    'DESCRIPTION',
    d.description ?? '—',
    '',
    'MESSAGE',
    d.message ?? '—',
    '',
    files.length ? `Attachments: ${files.map((f) => f.name).join(', ')}` : 'No attachments',
  ].join('\n')

  const html = `<div style="font:14px/1.5 Arial,sans-serif;color:#10222c">
<h2 style="margin:0 0 12px">Quote request ${esc(ref)}</h2>
<table cellpadding="5" style="border-collapse:collapse">${filled
    .map(([k, v]) => `<tr><td style="color:#566872;padding-right:16px">${esc(k)}</td><td><b>${esc(v)}</b></td></tr>`)
    .join('')}</table>
${partsTable ? `<h3 style="margin:20px 0 8px">Parts (${lines.length} lines)</h3>${partsTable}` : ''}
${d.parts ? `<h3 style="margin:20px 0 8px">Part list as entered</h3><pre style="background:#f5f4f0;padding:12px;white-space:pre-wrap">${esc(d.parts)}</pre>` : ''}
${d.description ? `<h3 style="margin:20px 0 8px">Description</h3><p style="white-space:pre-wrap">${esc(d.description)}</p>` : ''}
${d.message ? `<h3 style="margin:20px 0 8px">Message</h3><p style="white-space:pre-wrap">${esc(d.message)}</p>` : ''}
<p style="color:#566872">${files.length ? `Attachments: ${files.map((f) => esc(f.name)).join(', ')}` : 'No attachments'}</p>
</div>`

  // Subject values are single-line by construction (zod trims, company has no newlines after this replace).
  const oneLine = (s: string) => s.replace(/[\r\n]+/g, ' ').slice(0, 120)
  const subject = `RFQ ${ref} · ${oneLine(d.company)} · ${countryName(d.country)}${lines.length ? ` · ${lines.length} lines` : ''}${d.urgency === 'machine-down' ? ' · MACHINE DOWN' : ''}`
  return { subject, text, html }
}

function sameOrigin(req: NextRequest) {
  const sfs = req.headers.get('sec-fetch-site')
  if (sfs) return sfs === 'same-origin' || sfs === 'none'
  const origin = req.headers.get('origin')
  if (!origin) return true // older clients without Origin on same-site form posts
  const host = req.headers.get('x-forwarded-host') ?? req.headers.get('host')
  try {
    return new URL(origin).host === host
  } catch {
    return false
  }
}

const MAX_BODY = UPLOAD.maxTotalBytes + 512 * 1024

/* ------------------------------------------------------------------ POST */
export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return respond(req, 403, { ok: false, code: 'origin', error: 'Requests must be sent from the MEK Parts website.' })
  if (rateLimited(clientKey(req))) return respond(req, 429, { ok: false, code: 'rate', error: 'Too many requests. Please try again later or use WhatsApp.' })

  const tooLarge = () => respond(req, 413, { ok: false, code: 'files', error: 'Attachments exceed 15 MB in total.' })
  if (Number(req.headers.get('content-length') ?? 0) > MAX_BODY) return tooLarge()

  // Read the body with a hard size cap before parsing it.
  let form: FormData
  try {
    const chunks: Uint8Array[] = []
    let size = 0
    const reader = req.body?.getReader()
    if (reader) {
      for (;;) {
        const { done, value } = await reader.read()
        if (done) break
        size += value.byteLength
        if (size > MAX_BODY) {
          await reader.cancel()
          return tooLarge()
        }
        chunks.push(value)
      }
    }
    form = await new Response(Buffer.concat(chunks), { headers: { 'Content-Type': req.headers.get('content-type') ?? '' } }).formData()
  } catch {
    return respond(req, 400, { ok: false, code: 'invalid', error: 'The form could not be read.' })
  }

  // Spam traps: hidden honeypot field + minimum fill time measured on the client (clock-skew free).
  const honeypot = String(form.get('website') ?? '')
  if (honeypot) return respond(req, 200, { ok: true, ref: newReference() }) // pretend success, bots learn nothing
  const elapsed = Number(form.get('elapsed') || NaN)
  if (Number.isFinite(elapsed) && elapsed >= 0 && elapsed < 2500) {
    console.info('[rfq] rejected: submitted too fast', { elapsed })
    return respond(req, 422, { ok: false, code: 'too-fast', error: 'Please review your request and submit it again.' })
  }

  const data: Record<string, string> = {}
  for (const [k, v] of form.entries()) if (typeof v === 'string' && k !== 'files') data[k] = v
  const parsed = RfqSchema.safeParse(data)
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {}
    for (const i of parsed.error.issues) fieldErrors[i.path.join('.')] ??= i.message
    return respond(req, 422, { ok: false, code: 'validation', error: 'Please check the highlighted fields.', fieldErrors })
  }
  const d = parsed.data

  const files = form.getAll('files').filter((f): f is File => typeof f !== 'string' && f.size > 0)
  if (files.length > UPLOAD.maxFiles)
    return respond(req, 422, { ok: false, code: 'files', error: `Please attach at most ${UPLOAD.maxFiles} files.`, fieldErrors: { files: `Max. ${UPLOAD.maxFiles} files.` } })
  let total = 0
  for (const f of files) {
    const ext = f.name.split('.').pop()?.toLowerCase() ?? ''
    total += f.size
    if (!UPLOAD.extensions.includes(ext))
      return respond(req, 422, { ok: false, code: 'files', error: `File type .${ext} is not accepted.`, fieldErrors: { files: `File type .${ext} is not accepted.` } })
    if (f.size > UPLOAD.maxFileBytes)
      return respond(req, 422, { ok: false, code: 'files', error: `${f.name} is larger than 8 MB.`, fieldErrors: { files: `${f.name} is larger than 8 MB.` } })
  }
  if (total > UPLOAD.maxTotalBytes) return tooLarge()

  if (!d.parts && !d.description && !d.machineModel && !d.engine && files.length === 0) {
    return respond(req, 422, {
      ok: false,
      code: 'validation',
      error: 'Please add part numbers, a description, a machine/engine or a parts list file.',
      fieldErrors: { parts: 'Add part numbers or a description' },
    })
  }

  const ref = newReference()
  const mail = buildMail(ref, d, files)

  if (!smtpConfigured()) {
    if (process.env.NODE_ENV !== 'production') {
      console.info('[rfq] SMTP not configured — request logged instead of sent:\n', mail.text)
      return respond(req, 200, { ok: true, ref, dev: true })
    }
    console.error('[rfq] SMTP is not configured (SMTP_HOST / SMTP_FROM missing)')
    return respond(req, 503, {
      ok: false,
      code: 'unavailable',
      error: `The form is temporarily unavailable. Please send your request by WhatsApp or to ${site.contact.email}.`,
    })
  }

  try {
    const t = transporter()
    const attachments = await Promise.all(
      files.map(async (f) => ({ filename: f.name.replace(/[^\w.\- ()]/g, '_').slice(0, 120), content: Buffer.from(await f.arrayBuffer()) })),
    )
    await t.sendMail({
      from: process.env.SMTP_FROM,
      to: process.env.RFQ_TO || site.contact.email,
      replyTo: { name: d.name, address: d.email },
      subject: mail.subject,
      text: mail.text,
      html: mail.html,
      attachments,
    })
    if (process.env.RFQ_SEND_CONFIRMATION === 'true') {
      // Only server-generated text — never echo user input to an arbitrary address.
      await t
        .sendMail({
          from: process.env.SMTP_FROM,
          to: d.email,
          replyTo: process.env.RFQ_TO || site.contact.email,
          subject: `Your quote request ${ref} — MEK Parts`,
          text: `Hello,\n\nthank you for your request. Your reference is ${ref}.\nMEK Parts will reply with a written quote stating price, availability, lead time and delivery terms.\n\nIf you did not send this request, please ignore this e-mail.\n\nMEK Parts — independent supplier of genuine Cat® parts\n${site.url}\nPrivacy policy: ${site.url}/legal/privacy/`,
        })
        .catch((e) => console.warn('[rfq] confirmation mail failed', e))
    }
    return respond(req, 200, { ok: true, ref })
  } catch (e) {
    console.error('[rfq] sending failed', e)
    return respond(req, 502, {
      ok: false,
      code: 'send',
      error: `Your request could not be sent. Please try again, or use WhatsApp / ${site.contact.email}.`,
    })
  }
}
