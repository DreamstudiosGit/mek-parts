/** Server-side RFQ validation. Client code imports from ./rfq-options instead (no zod in the browser bundle). */
import { z } from 'zod'
import { isIso2 } from './iso-countries'
import { CONTACT_PREF, INCOTERMS, LIMITS, REQUEST_TYPES, URGENCY } from './rfq-options'

export * from './rfq-options'

const emptyToUndefined = <T extends z.ZodTypeAny>(schema: T) => z.preprocess((v) => (v === '' ? undefined : v), schema)

/** Multipart bodies turn LF into CRLF — normalise before counting characters. */
const opt = (max: number) =>
  z
    .string()
    .transform((v) => v.replace(/\r\n?/g, '\n').trim())
    .pipe(z.string().max(max, `Please shorten this text to ${max} characters.`))
    .optional()
    .transform((v) => (v ? v : undefined))

const values = <T extends readonly { value: string }[]>(list: T) => list.map((x) => x.value) as [T[number]['value'], ...T[number]['value'][]]

export const RfqSchema = z
  .object({
    requestType: emptyToUndefined(z.enum(values(REQUEST_TYPES)).default('parts')),
    parts: opt(LIMITS.parts),
    description: opt(LIMITS.description),
    machineModel: opt(80),
    serial: opt(40),
    engine: opt(60),
    arrangement: opt(40),
    country: z
      .string()
      .trim()
      .toUpperCase()
      .refine((v) => isIso2(v), 'Please choose the delivery country'),
    deliveryCity: opt(120),
    urgency: emptyToUndefined(z.enum(values(URGENCY)).optional()),
    incoterm: emptyToUndefined(z.enum(INCOTERMS).optional()),
    name: z.string().trim().min(2, 'Please enter your name').max(120),
    company: z.string().trim().min(2, 'Please enter your company').max(160),
    email: z.email('Please enter a valid e-mail address').max(200),
    phone: opt(40),
    preferredContact: emptyToUndefined(z.enum(values(CONTACT_PREF)).default('email')),
    message: opt(LIMITS.message),
    page: opt(300),
    context: opt(300),
  })
  .refine((d) => d.phone || d.preferredContact === 'email', {
    path: ['phone'],
    message: 'Please add a phone / WhatsApp number for this contact method',
  })

export type Rfq = z.infer<typeof RfqSchema>

export function newReference() {
  const d = new Date()
  const ymd = `${String(d.getUTCFullYear()).slice(2)}${String(d.getUTCMonth() + 1).padStart(2, '0')}${String(d.getUTCDate()).padStart(2, '0')}`
  const rnd = crypto.randomUUID().replace(/-/g, '').slice(0, 5).toUpperCase()
  return `MP-${ymd}-${rnd}`
}
