import { whatsappHref } from '@/config/site'

/** Context for a quote draft or a general WhatsApp enquiry. */
export type QuoteContext = {
  /** Human readable, e.g. "Cat C15 engine parts" */
  topic?: string
  engine?: string
  machine?: string
  model?: string
  category?: string
  industry?: string
  /** ISO-3166 alpha-2 */
  country?: string
  countryName?: string
  parts?: string
}

export function quoteHref(ctx: QuoteContext = {}) {
  const p = new URLSearchParams()
  if (ctx.parts) p.set('parts', ctx.parts)
  if (ctx.engine) p.set('engine', ctx.engine)
  if (ctx.machine) p.set('machine', ctx.machine)
  if (ctx.model) p.set('model', ctx.model)
  if (ctx.category) p.set('category', ctx.category)
  if (ctx.industry) p.set('industry', ctx.industry)
  if (ctx.country) p.set('country', ctx.country)
  if (ctx.topic) p.set('topic', ctx.topic)
  const q = p.toString()
  return `/request-a-quote/${q ? `?${q}` : ''}`
}

export function whatsappMessage(ctx: QuoteContext = {}) {
  const parts: string[] = ['Hello MEK Parts,']
  if (ctx.topic && ctx.countryName) parts.push(`I have a question about ${ctx.topic} for delivery to ${ctx.countryName}.`)
  else if (ctx.topic) parts.push(`I have a question about ${ctx.topic}.`)
  else parts.push('I have a question about genuine Cat parts.')
  return parts.join(' ')
}

export const whatsappFor = (ctx: QuoteContext = {}) => whatsappHref(whatsappMessage(ctx))
