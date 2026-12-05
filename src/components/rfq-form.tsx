'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useMemo, useRef, useState } from 'react'
import { site } from '@/config/site'
import type { CountryOption } from '@/lib/iso-countries'
import { previousPath } from '@/lib/nav-history'
import { normalizePartNumbers } from '@/lib/search'
import { CONTACT_PREF, INCOTERMS, LIMITS, parsePartLines, REQUEST_TYPES, UPLOAD, URGENCY } from '@/lib/rfq-options'
import { ArrowRight, Check, FileText, Upload, WhatsAppIcon } from './icons'
import { cx } from './ui'

type Labels = { engines: Record<string, string>; machines: Record<string, string>; categories: Record<string, string>; industries: Record<string, string> }

const STEPS = ['Request', 'Machine', 'Delivery', 'Contact'] as const

/** Milliseconds since a performance.now() mark (used only in event handlers). */
const elapsedSince = (mark: number) => Math.round(performance.now() - mark)

const URL_ERRORS: Record<string, string> = {
  rate: 'Too many requests — please try again later or use WhatsApp.',
  'too-fast': 'Please review your request and submit it again.',
}

export function RfqForm({ countries, labels, whatsapp, email }: { countries: CountryOption[]; labels: Labels; whatsapp: string; email: string }) {
  const formRef = useRef<HTMLFormElement>(null)
  const startRef = useRef(0)
  const router = useRouter()
  const [step, setStep] = useState(0)
  const [status, setStatus] = useState<'idle' | 'sending' | 'error'>('idle')
  const [error, setError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [focusName, setFocusName] = useState<string | null>(null)

  const [v, setV] = useState({
    requestType: 'parts',
    parts: '',
    description: '',
    machineModel: '',
    serial: '',
    engine: '',
    arrangement: '',
    country: '',
    deliveryCity: '',
    urgency: '',
    incoterm: '',
    name: '',
    company: '',
    email: '',
    phone: '',
    preferredContact: 'email',
    message: '',
    context: '',
    page: '',
  })
  const [files, setFiles] = useState<File[]>([])
  const set = (k: keyof typeof v) => (e: { target: { value: string } }) => setV((s) => ({ ...s, [k]: e.target.value }))

  // Prefill from the URL (set by CTAs across the site). Read once after hydration:
  // the page itself stays fully static, the URL is an external source for the form.
  useEffect(() => {
    startRef.current = performance.now()
    const p = new URLSearchParams(window.location.search)
    const ctx: string[] = []
    let page = previousPath()
    if (!page && document.referrer) {
      try {
        const u = new URL(document.referrer)
        if (u.origin === window.location.origin) page = u.pathname
      } catch {}
    }
    const next: Partial<typeof v> = { page }
    const parts = p.get('parts')
    if (parts) next.parts = normalizePartNumbers(parts).split(/,\s*/).join('\n')
    const engine = p.get('engine')
    if (engine) {
      next.engine = labels.engines[engine] ?? engine
      ctx.push(`engine:${engine}`)
    }
    const machine = p.get('machine')
    const model = p.get('model')
    if (machine) ctx.push(`machine:${machine}`)
    if (model) next.machineModel = `Cat ${model}`
    else if (machine && labels.machines[machine]) next.description = `Parts for Cat ${labels.machines[machine].toLowerCase()}`
    const category = p.get('category')
    if (category) {
      ctx.push(`category:${category}`)
      next.description = `${labels.categories[category] ?? category}: `
    }
    const industry = p.get('industry')
    if (industry) ctx.push(`industry:${industry}`)
    const country = p.get('country')
    if (country && countries.some((c) => c.code === country.toUpperCase())) next.country = country.toUpperCase()
    const topic = p.get('topic')
    if (topic && !next.description && !parts) next.description = topic.slice(0, 300)
    next.context = ctx.join(' ')
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time sync from window.location
    setV((s) => ({ ...s, ...next }))
    const err = p.get('error')
    if (err) setError(URL_ERRORS[err] ?? 'Your request could not be sent. Please check the form and try again.')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Move focus to a field after React has rendered its (possibly hidden) step.
  useEffect(() => {
    if (!focusName) return
    formRef.current?.querySelector<HTMLElement>(`[name="${focusName}"]`)?.focus()
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reset the one-shot focus request
    setFocusName(null)
  }, [focusName, step])

  const lines = useMemo(() => parsePartLines(v.parts), [v.parts])
  const validLines = lines.filter((l) => l.partNumber)
  const countryLabel = countries.find((c) => c.code === v.country)?.name
  const hasRequestContent = () =>
    Boolean(v.parts.trim() || v.description.trim() || v.machineModel.trim() || v.engine.trim() || files.length)

  function validateStep(i: number) {
    const fs = formRef.current?.querySelector<HTMLFieldSetElement>(`[data-step="${i}"]`)
    if (!fs) return true
    const els = Array.from(fs.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>('input,select,textarea'))
    for (const el of els) {
      if (!el.checkValidity()) {
        setStep(i)
        setFieldErrors({ [el.name]: el.validationMessage })
        setFocusName(el.name)
        return false
      }
    }
    if (i === 0 && v.requestType === 'parts' && !hasRequestContent()) {
      setFieldErrors({ parts: 'Add part numbers, a description or upload a parts list.' })
      setFocusName('parts')
      return false
    }
    if (i === 1 && !hasRequestContent()) {
      setFieldErrors({ machineModel: 'Add a machine model or engine — or go back and add part numbers or a description.' })
      setFocusName('machineModel')
      return false
    }
    if (i === 3 && v.preferredContact !== 'email' && !v.phone.trim()) {
      setFieldErrors({ phone: 'Please add a phone / WhatsApp number for this contact method.' })
      setFocusName('phone')
      return false
    }
    setFieldErrors({})
    return true
  }

  function go(to: number) {
    if (to > step && !validateStep(step)) return
    setStep(to)
    requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>(`[data-step="${to}"]`)?.focus())
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    for (let i = 0; i < STEPS.length; i++) if (!validateStep(i)) return
    setStatus('sending')
    setError(null)
    const fd = new FormData(e.currentTarget)
    fd.delete('files')
    for (const f of files) fd.append('files', f)
    fd.set('elapsed', String(elapsedSince(startRef.current)))
    try {
      const res = await fetch('/api/rfq/', { method: 'POST', body: fd, headers: { Accept: 'application/json' } })
      const json = await res.json().catch(() => ({}))
      if (res.ok && json.ok) {
        router.push(`/request-a-quote/thanks/?ref=${encodeURIComponent(json.ref)}`)
        return
      }
      setStatus('error')
      setError(json.error ?? 'Something went wrong. Please try again.')
      if (json.fieldErrors && Object.keys(json.fieldErrors).length) {
        setFieldErrors(json.fieldErrors)
        const first = Object.keys(json.fieldErrors)[0]
        const el = formRef.current?.querySelector(`[name="${first}"]`)
        const fs = el?.closest<HTMLFieldSetElement>('[data-step]')
        if (fs) setStep(Number(fs.dataset.step))
        setFocusName(first)
      } else {
        requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>('[role="alert"]')?.focus())
      }
    } catch {
      setStatus('error')
      setError('Network error. Please try again, or send the request via WhatsApp.')
    }
  }

  function onFiles(list: FileList | null) {
    if (!list) return
    const incoming = Array.from(list)
    const room = Math.max(0, UPLOAD.maxFiles - files.length)
    const accepted = incoming.slice(0, room)
    const bad = accepted.find((f) => !UPLOAD.extensions.includes(f.name.split('.').pop()?.toLowerCase() ?? '') || f.size > UPLOAD.maxFileBytes)
    if (bad) {
      setFieldErrors({ files: `${bad.name}: allowed are ${UPLOAD.extensions.join(', ')} up to 8 MB.` })
      return
    }
    const dropped = incoming.length - accepted.length
    setFieldErrors((f) => ({ ...f, files: dropped ? `Max. ${UPLOAD.maxFiles} files — ${dropped} file(s) were not added.` : '' }))
    setFiles([...files, ...accepted])
  }

  const invalid = (k: string) => (fieldErrors[k] ? { 'aria-invalid': true as const, 'aria-describedby': `err-${k}` } : {})
  const err = (k: string) =>
    fieldErrors[k] ? (
      <p id={`err-${k}`} className="mt-1.5 text-sm text-[#b42318]">
        {fieldErrors[k]}
      </p>
    ) : null

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-14">
      <form ref={formRef} action="/api/rfq/" method="post" encType="multipart/form-data" onSubmit={onSubmit} className="scroll-mt-32" aria-describedby="rfq-privacy">
        {/* progress */}
        <ol className="js-only mb-8 grid grid-cols-4 gap-2" aria-label="Form progress">
          {STEPS.map((s, i) => (
            <li key={s}>
              <button
                type="button"
                onClick={() => (i <= step + 1 ? go(i) : undefined)}
                className="group w-full text-left"
                aria-label={`Step ${i + 1} of ${STEPS.length}: ${s}`}
                aria-current={i === step ? 'step' : undefined}
              >
                <span className={cx('block h-1 transition-colors', i <= step ? 'bg-accent' : 'bg-line')} />
                <span className={cx('mt-2 block font-mono text-[0.7rem] tracking-[0.12em] uppercase', i === step ? 'text-ink' : 'text-muted')}>
                  {String(i + 1).padStart(2, '0')} <span className="hidden sm:inline">{s}</span>
                </span>
              </button>
            </li>
          ))}
        </ol>

        {error && (
          <div role="alert" tabIndex={-1} className="mb-6 border border-[#b42318]/40 bg-[#fdecea] px-4 py-3 text-[#7a1a12] outline-none">
            {error}
          </div>
        )}

        {/* honeypot */}
        <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
          <label>
            Website <input type="text" name="website" tabIndex={-1} autoComplete="off" />
          </label>
        </div>
        <input type="hidden" name="context" value={v.context} />
        <input type="hidden" name="page" value={v.page} />

        {/* ------------------------------------------------ step 1 */}
        <fieldset data-step="0" data-active={step === 0 || undefined} tabIndex={-1} className="rfq-step space-y-7 outline-none">
          <legend className="font-display text-3xl font-bold text-ink">What do you need?</legend>
          <div className="grid gap-3 sm:grid-cols-3" role="radiogroup" aria-label="Request type">
            {REQUEST_TYPES.map((t) => (
              <label
                key={t.value}
                className={cx(
                  'crop flex cursor-pointer flex-col border bg-card p-4 transition-colors',
                  v.requestType === t.value ? 'border-ink [--crop-color:var(--color-accent)]' : 'border-line-2 hover:border-ink',
                )}
              >
                <input type="radio" name="requestType" value={t.value} checked={v.requestType === t.value} onChange={set('requestType')} className="sr-only" />
                <span className="flex items-center justify-between font-semibold text-ink">
                  {t.label}
                  <span
                    aria-hidden
                    className={cx(
                      'flex h-5 w-5 items-center justify-center rounded-full border',
                      v.requestType === t.value ? 'border-accent bg-accent text-white' : 'border-[#857f73]',
                    )}
                  >
                    {v.requestType === t.value && <Check size={12} />}
                  </span>
                </span>
                <span className="mt-1 text-sm text-muted">{t.hint}</span>
              </label>
            ))}
          </div>

          <div>
            <label htmlFor="rfq-parts" className="flex items-baseline justify-between font-semibold text-ink">
              Part numbers &amp; quantities
              <span className="font-mono text-xs font-normal text-muted">one per line</span>
            </label>
            <textarea
              id="rfq-parts"
              name="parts"
              rows={6}
              value={v.parts}
              onChange={set('parts')}
              maxLength={LIMITS.parts}
              aria-invalid={Boolean(fieldErrors.parts) || undefined}
              aria-describedby={fieldErrors.parts ? 'rfq-parts-hint err-parts' : 'rfq-parts-hint'}
              placeholder={'1R-0750, 4\n326-1644, 1\n— or paste two columns from Excel'}
              className="field mt-2 font-mono text-[0.95rem]"
            />
            <p id="rfq-parts-hint" className="mt-2 text-sm text-muted" aria-live="polite">
              {validLines.length > 0 ? (
                <span className="text-ok">
                  {validLines.length} Cat part number{validLines.length > 1 ? 's' : ''} recognised
                  {validLines.some((l) => l.qty) ? ' with quantities' : ''}.
                </span>
              ) : (
                'Format: part number, quantity. Send the numbers you have — the quote states the part numbers supplied.'
              )}
            </p>
            {validLines.length > 0 && (
              <ul className="mt-3 flex flex-wrap gap-2" aria-label="Recognised part numbers">
                {validLines.slice(0, 24).map((l, i) => (
                  <li key={i} className="border border-line-2 bg-card px-2 py-1 font-mono text-xs text-ink">
                    {l.partNumber}
                    {l.qty ? <span className="text-muted"> × {l.qty}</span> : null}
                  </li>
                ))}
                {validLines.length > 24 && <li className="px-2 py-1 font-mono text-xs text-muted">+{validLines.length - 24} more</li>}
              </ul>
            )}
            {err('parts')}
          </div>

          <div>
            <label htmlFor="rfq-desc" className="font-semibold text-ink">
              Description {v.requestType === 'parts' && <span className="font-normal text-muted">(optional)</span>}
            </label>
            <textarea
              id="rfq-desc"
              name="description"
              rows={3}
              value={v.description}
              onChange={set('description')}
              maxLength={LIMITS.description}
              {...invalid('description')}
              placeholder="e.g. complete C15 in-frame overhaul kit, or: front idler for D8T"
              className="field mt-2"
            />
            {err('description')}
          </div>

          <div>
            <span className="font-semibold text-ink" id="rfq-files-label">
              Parts list or photos <span className="font-normal text-muted">(optional)</span>
            </span>
            <label
              htmlFor="rfq-files"
              className="mt-2 flex cursor-pointer flex-col items-center justify-center gap-2 border border-dashed border-[#857f73] bg-card px-4 py-6 text-center transition-colors hover:border-ink"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault()
                onFiles(e.dataTransfer.files)
              }}
            >
              <Upload size={22} className="text-muted" />
              <span className="text-sm text-ink-2">
                <span className="font-semibold text-accent-2">Choose files</span> or drop them here
              </span>
              <span className="text-xs text-muted">Excel, CSV, PDF or photos · max. 5 files, 8 MB each</span>
              <input
                id="rfq-files"
                type="file"
                name="files"
                multiple
                accept={UPLOAD.extensions.map((e) => `.${e}`).join(',')}
                onChange={(e) => {
                  onFiles(e.target.files)
                  e.currentTarget.value = ''
                }}
                aria-labelledby="rfq-files-label"
                {...invalid('files')}
                className="sr-only"
              />
            </label>
            {files.length > 0 && (
              <ul className="mt-3 space-y-1.5 text-sm">
                {files.map((f, i) => (
                  <li key={`${f.name}-${i}`} className="flex items-center justify-between gap-3 border border-line bg-card px-3 py-2">
                    <span className="flex min-w-0 items-center gap-2">
                      <FileText size={16} className="shrink-0 text-muted" />
                      <span className="truncate">{f.name}</span>
                      <span className="shrink-0 text-muted">{(f.size / 1024 / 1024).toFixed(1)} MB</span>
                    </span>
                    <button type="button" onClick={() => setFiles(files.filter((_, j) => j !== i))} className="text-muted hover:text-accent">
                      Remove<span className="sr-only"> {f.name}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {err('files')}
          </div>
        </fieldset>

        {/* ------------------------------------------------ step 2 */}
        <fieldset data-step="1" data-active={step === 1 || undefined} tabIndex={-1} className="rfq-step space-y-6 outline-none">
          <legend className="font-display text-3xl font-bold text-ink">Which machine or engine?</legend>
          <p className="-mt-2 text-muted">
            {v.requestType === 'parts' ? 'Optional, but it lets MEK Parts confirm the exact configuration.' : 'The model and serial number identify the right parts.'}
          </p>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="rfq-model" label="Machine model" hint="e.g. Cat 793F, 336, D8T" error={err('machineModel')}>
              <input id="rfq-model" name="machineModel" value={v.machineModel} onChange={set('machineModel')} className="field" maxLength={80} {...invalid('machineModel')} />
            </Field>
            <Field id="rfq-serial" label="Serial number or prefix" hint="PIN / S/N, or its first 3 characters" error={err('serial')}>
              <input id="rfq-serial" name="serial" value={v.serial} onChange={set('serial')} className="field font-mono uppercase" maxLength={40} {...invalid('serial')} />
            </Field>
            <Field id="rfq-engine" label="Engine" hint="e.g. C15, 3516B" error={err('engine')}>
              <input id="rfq-engine" name="engine" value={v.engine} onChange={set('engine')} className="field" maxLength={60} {...invalid('engine')} />
            </Field>
            <Field id="rfq-arr" label="Arrangement number" hint="From the engine information plate" error={err('arrangement')}>
              <input id="rfq-arr" name="arrangement" value={v.arrangement} onChange={set('arrangement')} className="field font-mono uppercase" maxLength={40} {...invalid('arrangement')} />
            </Field>
          </div>
          <p className="text-sm text-muted">
            Not sure where to find these?{' '}
            <Link href="/guides/find-cat-serial-number-prefix/" className="link text-ink" target="_blank">
              Serial number prefix guide
            </Link>
          </p>
        </fieldset>

        {/* ------------------------------------------------ step 3 */}
        <fieldset data-step="2" data-active={step === 2 || undefined} tabIndex={-1} className="rfq-step space-y-6 outline-none">
          <legend className="font-display text-3xl font-bold text-ink">Where should the parts go?</legend>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="rfq-country" label="Delivery country" required error={err('country')}>
              <select id="rfq-country" name="country" required value={v.country} onChange={set('country')} className="field" {...invalid('country')}>
                <option value="">Select country…</option>
                {countries.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field id="rfq-city" label="City, port or site" hint="optional" error={err('deliveryCity')}>
              <input id="rfq-city" name="deliveryCity" value={v.deliveryCity} onChange={set('deliveryCity')} className="field" maxLength={120} {...invalid('deliveryCity')} />
            </Field>
          </div>
          <div>
            <p className="font-semibold text-ink" id="urg-label">
              How urgent is it?
            </p>
            <div className="mt-2 grid gap-3 sm:grid-cols-3" role="radiogroup" aria-labelledby="urg-label">
              {URGENCY.map((u) => (
                <label
                  key={u.value}
                  className={cx('flex cursor-pointer flex-col border bg-card p-4 transition-colors', v.urgency === u.value ? 'border-ink' : 'border-line-2 hover:border-ink')}
                >
                  <input type="radio" name="urgency" value={u.value} checked={v.urgency === u.value} onChange={set('urgency')} className="sr-only" />
                  <span className={cx('font-semibold', u.value === 'machine-down' ? 'text-accent-2' : 'text-ink')}>{u.label}</span>
                  <span className="mt-0.5 text-sm text-muted">{u.hint}</span>
                </label>
              ))}
            </div>
          </div>
          <Field id="rfq-inco" label="Preferred Incoterm" hint="optional — the quote states the agreed term" error={err('incoterm')}>
            <select id="rfq-inco" name="incoterm" value={v.incoterm} onChange={set('incoterm')} className="field sm:max-w-xs" {...invalid('incoterm')}>
              <option value="">No preference</option>
              {INCOTERMS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </Field>
        </fieldset>

        {/* ------------------------------------------------ step 4 */}
        <fieldset data-step="3" data-active={step === 3 || undefined} tabIndex={-1} className="rfq-step space-y-6 outline-none">
          <legend className="font-display text-3xl font-bold text-ink">Where should the quote go?</legend>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="rfq-name" label="Your name" required error={err('name')}>
              <input id="rfq-name" name="name" required minLength={2} maxLength={120} autoComplete="name" value={v.name} onChange={set('name')} className="field" {...invalid('name')} />
            </Field>
            <Field id="rfq-company" label="Company" required error={err('company')}>
              <input
                id="rfq-company"
                name="company"
                required
                minLength={2}
                maxLength={160}
                autoComplete="organization"
                value={v.company}
                onChange={set('company')}
                className="field"
                {...invalid('company')}
              />
            </Field>
            <Field id="rfq-email" label="E-mail" required error={err('email')}>
              <input id="rfq-email" name="email" type="email" required autoComplete="email" value={v.email} onChange={set('email')} className="field" {...invalid('email')} />
            </Field>
            <Field id="rfq-phone" label="Phone / WhatsApp" hint="with country code" error={err('phone')}>
              <input id="rfq-phone" name="phone" type="tel" autoComplete="tel" value={v.phone} onChange={set('phone')} className="field" maxLength={40} {...invalid('phone')} />
            </Field>
          </div>
          <div>
            <p className="font-semibold text-ink" id="pref-label">
              Preferred contact
            </p>
            <div className="mt-2 flex flex-wrap gap-2" role="radiogroup" aria-labelledby="pref-label">
              {CONTACT_PREF.map((c) => (
                <label
                  key={c.value}
                  className={cx(
                    'cursor-pointer border px-4 py-2.5 text-sm font-medium transition-colors',
                    v.preferredContact === c.value ? 'border-ink bg-ink text-white' : 'border-line-2 bg-card text-ink-2 hover:border-ink',
                  )}
                >
                  <input type="radio" name="preferredContact" value={c.value} checked={v.preferredContact === c.value} onChange={set('preferredContact')} className="sr-only" />
                  {c.label}
                </label>
              ))}
            </div>
          </div>
          <Field id="rfq-msg" label="Anything else?" hint="optional" error={err('message')}>
            <textarea id="rfq-msg" name="message" rows={3} value={v.message} onChange={set('message')} className="field" maxLength={LIMITS.message} {...invalid('message')} />
          </Field>
          <p id="rfq-privacy" className="text-sm leading-relaxed text-muted">
            Fields marked * are required. MEK Parts uses your details to prepare and send the quote and to follow up on it
            (Art. 6(1)(b) and (f) GDPR); your request may be handled together with {site.parent.legalName} in the United Arab
            Emirates. Details, including your right to object:{' '}
            <Link href="/legal/privacy/#quote-form" className="link text-ink" target="_blank">
              privacy policy
            </Link>
            .
          </p>
        </fieldset>

        {/* navigation */}
        <div className="mt-10 flex flex-col-reverse gap-3 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="js-only">
            {step > 0 && (
              <button type="button" onClick={() => go(step - 1)} className="btn btn-ghost w-full sm:w-auto">
                Back
              </button>
            )}
          </div>
          {step < STEPS.length - 1 ? (
            <>
              <button type="button" onClick={() => go(step + 1)} className="js-only btn btn-primary w-full sm:w-auto">
                Continue: {STEPS[step + 1]} <ArrowRight size={18} />
              </button>
              <button type="submit" className="no-js-only btn btn-primary w-full sm:w-auto">
                Send quote request <ArrowRight size={18} />
              </button>
            </>
          ) : (
            <button type="submit" disabled={status === 'sending'} className="btn btn-primary w-full disabled:opacity-60 sm:w-auto" data-umami-event="rfq_submit">
              {status === 'sending' ? 'Sending…' : 'Send quote request'} <ArrowRight size={18} />
            </button>
          )}
        </div>
      </form>

      {/* summary */}
      <aside className="space-y-6 lg:sticky lg:top-28 lg:self-start" aria-label="Request summary">
        <div className="crop border border-line bg-card p-6">
          <p className="eyebrow text-accent-2">Your request</p>
          <dl className="mt-4 space-y-3 text-sm">
            <Row k="Type" val={REQUEST_TYPES.find((t) => t.value === v.requestType)?.label} />
            <Row k="Part lines" val={validLines.length ? `${validLines.length} recognised` : undefined} />
            <Row k="Files" val={files.length ? `${files.length} attached` : undefined} />
            <Row k="Machine" val={[v.machineModel, v.serial].filter(Boolean).join(' · ') || undefined} />
            <Row k="Engine" val={v.engine || undefined} />
            <Row k="Deliver to" val={countryLabel} />
            <Row k="Urgency" val={URGENCY.find((u) => u.value === v.urgency)?.label} />
          </dl>
        </div>
        <div className="border border-line bg-paper-2 p-6 text-sm leading-relaxed text-ink-2">
          <p className="font-semibold text-ink">Prefer chat?</p>
          <p className="mt-1">Send part numbers or a photo of the part plate on WhatsApp, or e-mail your list.</p>
          <div className="mt-4 grid gap-2">
            <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp" data-umami-event="whatsapp_click">
              <WhatsAppIcon size={18} /> WhatsApp
            </a>
            <a href={`mailto:${email}`} className="btn btn-ghost">
              {email}
            </a>
          </div>
          <p className="mt-3 text-xs text-muted">
            WhatsApp is a third-party service.{' '}
            <Link href="/legal/privacy/#whatsapp" className="link text-ink" target="_blank">
              How your data is handled
            </Link>
          </p>
        </div>
      </aside>
    </div>
  )
}

function Field({
  id,
  label,
  hint,
  required,
  error,
  children,
}: {
  id: string
  label: string
  hint?: string
  required?: boolean
  error?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <div>
      <label htmlFor={id} className="flex items-baseline justify-between gap-3 font-semibold text-ink">
        <span>
          {label}
          {required && (
            <span className="text-accent-2" aria-hidden>
              {' '}
              *
            </span>
          )}
        </span>
        {hint && <span className="text-right text-xs font-normal text-muted">{hint}</span>}
      </label>
      <div className="mt-2">{children}</div>
      {error}
    </div>
  )
}

function Row({ k, val }: { k: string; val?: string }) {
  return (
    <div className="flex justify-between gap-4 border-b border-line pb-2 last:border-0">
      <dt className="font-mono text-[0.68rem] tracking-wide text-muted uppercase">{k}</dt>
      <dd className={cx('text-right', val ? 'font-medium text-ink' : 'text-muted')}>{val ?? '—'}</dd>
    </div>
  )
}
