'use client'

import Link from 'next/link'
import { useEffect, useMemo, useRef, useState } from 'react'
import { site } from '@/config/site'
import type { CountryOption } from '@/lib/iso-countries'
import { normalizePartNumbers } from '@/lib/search'
import { INCOTERMS, LIMITS, parsePartLines, quoteMailto, REQUEST_TYPES, URGENCY } from '@/lib/rfq-options'
import { ArrowRight, Check } from './icons'
import { cx } from './ui'

type Labels = { engines: Record<string, string>; machines: Record<string, string>; categories: Record<string, string>; industries: Record<string, string> }

const STEPS = ['Request', 'Machine', 'Delivery', 'Contact'] as const

export function RfqForm({ countries, labels, email }: { countries: CountryOption[]; labels: Labels; email: string }) {
  const formRef = useRef<HTMLFormElement>(null)
  const draftRef = useRef<HTMLTextAreaElement>(null)
  const [step, setStep] = useState(0)
  const [showDraft, setShowDraft] = useState(false)
  const [copyStatus, setCopyStatus] = useState('')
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
    phone: '',
    message: '',
    industry: '',
  })
  const set = (key: keyof typeof v) => (event: { target: { value: string } }) => {
    const { value } = event.target
    setV((current) => ({ ...current, [key]: value }))
    setShowDraft(false)
    setCopyStatus('')
  }

  // Prefill from the URL (set by CTAs across the site). Read once after hydration:
  // the page itself stays fully static, the URL is an external source for the form.
  useEffect(() => {
    const p = new URLSearchParams(window.location.search)
    const next: Partial<typeof v> = {}
    const parts = p.get('parts')
    if (parts) next.parts = normalizePartNumbers(parts).split(/,\s*/).join('\n').slice(0, LIMITS.parts)
    const engine = p.get('engine')
    if (engine) {
      next.engine = (Object.hasOwn(labels.engines, engine) ? labels.engines[engine] : engine).slice(0, 60)
    }
    const machine = p.get('machine')
    const model = p.get('model')
    if (model) next.machineModel = `Cat ${model}`.slice(0, 80)
    else if (machine && Object.hasOwn(labels.machines, machine)) next.description = `Parts for Cat ${labels.machines[machine].toLowerCase()}`
    const category = p.get('category')
    if (category) {
      const label = Object.hasOwn(labels.categories, category) ? labels.categories[category] : category
      next.description = `${label}: `.slice(0, LIMITS.description)
    }
    const country = p.get('country')
    if (country && countries.some((c) => c.code === country.toUpperCase())) next.country = country.toUpperCase()
    const industry = p.get('industry')
    if (industry && Object.hasOwn(labels.industries, industry)) next.industry = labels.industries[industry]
    const topic = p.get('topic')
    if (topic && !next.description && !parts) next.description = topic.slice(0, 300)
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time sync from window.location
    setV((s) => ({ ...s, ...next }))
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

  const subject = 'Quote request for Cat parts'
  const defaultMailLink = quoteMailto(email, subject)
  const draft = [
    ['Name', v.name],
    ['Company', v.company],
    ['Phone', v.phone],
    ['Request type', REQUEST_TYPES.find((type) => type.value === v.requestType)?.label],
    ['Part numbers and quantities', v.parts],
    ['Description', v.description],
    ['Industry', v.industry],
    ['Machine model', v.machineModel],
    ['Serial number or prefix', v.serial],
    ['Engine', v.engine],
    ['Arrangement number', v.arrangement],
    ['Delivery country', countryLabel],
    ['Delivery city, port or site', v.deliveryCity],
    ['Urgency', URGENCY.find((urgency) => urgency.value === v.urgency)?.label],
    ['Preferred Incoterm', v.incoterm],
    ['Additional details', v.message],
  ].flatMap(([label, value]) => value?.trim() ? [label + ': ' + value.trim()] : []).join('\n')
  const mailLink = quoteMailto(email, subject, draft)
  const fitsInMailLink = mailLink.length <= 1900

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
    setFieldErrors({})
    return true
  }

  function go(to: number) {
    if (to > step && !validateStep(step)) return
    setStep(to)
    requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>(`[data-step="${to}"]`)?.focus())
  }

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (step < STEPS.length - 1) {
      go(step + 1)
      return
    }
    for (let index = 0; index < STEPS.length; index++) if (!validateStep(index)) return

    setShowDraft(true)
    setCopyStatus('')
    if (fitsInMailLink) window.location.assign(mailLink)
    else requestAnimationFrame(() => draftRef.current?.focus())
  }

  async function copyDraft() {
    try {
      await navigator.clipboard.writeText(draft)
      setCopyStatus('Request copied.')
    } catch {
      draftRef.current?.focus()
      draftRef.current?.select()
      setCopyStatus('Copy the selected request to paste it into your e-mail.')
    }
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
      <form ref={formRef} action={defaultMailLink} method="post" encType="text/plain" noValidate onSubmit={onSubmit} className="js-only scroll-mt-32" aria-describedby="rfq-privacy">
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

          <p className="text-sm text-muted">Add parts lists or photos in your e-mail app. You can leave the details above blank if your attachment contains them.</p>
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
          <legend className="font-display text-3xl font-bold text-ink">Your contact details</legend>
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
            <Field id="rfq-phone" label="Phone" hint="optional, with country code" error={err('phone')}>
              <input id="rfq-phone" name="phone" type="tel" autoComplete="tel" value={v.phone} onChange={set('phone')} className="field" maxLength={40} {...invalid('phone')} />
            </Field>
            <p className="self-end text-sm text-muted">Send from your company e-mail address so our team can reply to you.</p>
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
            <button type="button" onClick={() => go(step + 1)} className="btn btn-primary w-full sm:w-auto">
              Continue: {STEPS[step + 1]} <ArrowRight size={18} />
            </button>
          ) : (
            <button type="submit" className="btn btn-primary w-full sm:w-auto">
              {fitsInMailLink ? 'Open e-mail draft' : 'Prepare e-mail text'} <ArrowRight size={18} />
            </button>
          )}
        </div>

        {showDraft && (
          <section aria-labelledby="rfq-draft-label" className="mt-6 space-y-3 border border-line bg-card p-5">
            <label id="rfq-draft-label" htmlFor="rfq-draft" className="block font-semibold text-ink">Your e-mail text</label>
            <p className="text-sm text-muted">
              {fitsInMailLink
                ? 'Attach your files in the e-mail app and send the message. If the app does not open, copy the text into your webmail.'
                : 'Copy the full request into your e-mail app or webmail. Then add your attachments and send it.'}
            </p>
            <textarea id="rfq-draft" ref={draftRef} readOnly rows={7} value={draft} className="field" />
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={copyDraft} className="btn btn-ghost">Copy request</button>
              <a href={fitsInMailLink ? mailLink : defaultMailLink} className="btn btn-ghost">Open e-mail app</a>
            </div>
            <p role="status" className="text-sm text-muted">{copyStatus}</p>
          </section>
        )}
      </form>

      {/* summary */}
      <aside className="space-y-6 lg:sticky lg:top-28 lg:self-start" aria-label="Request summary">
        <div className="js-only crop border border-line bg-card p-6">
          <p className="eyebrow text-accent-2">Your request</p>
          <dl className="mt-4 space-y-3 text-sm">
            <Row k="Type" val={REQUEST_TYPES.find((t) => t.value === v.requestType)?.label} />
            <Row k="Part lines" val={validLines.length ? `${validLines.length} recognised` : undefined} />
            <Row k="Machine" val={[v.machineModel, v.serial].filter(Boolean).join(' · ') || undefined} />
            <Row k="Engine" val={v.engine || undefined} />
            <Row k="Deliver to" val={countryLabel} />
            <Row k="Urgency" val={URGENCY.find((u) => u.value === v.urgency)?.label} />
          </dl>
        </div>
        <div className="border border-line bg-paper-2 p-6 text-sm leading-relaxed text-ink-2">
          <p className="font-semibold text-ink">Send by e-mail</p>
          <p className="mt-1">Use your company account. Add parts lists and photos in your e-mail app.</p>
          <a href={defaultMailLink} className="link mt-3 inline-block break-all text-ink">{email}</a>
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
