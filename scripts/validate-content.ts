/**
 * Validates content JSON files against the zod schemas.
 *   node scripts/validate-content.ts                 -> validate everything in /content
 *   node scripts/validate-content.ts content/countries/zambia.json [...more files]
 * Exit code 1 if any file fails.
 */
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { join, basename, dirname, resolve, relative } from 'node:path'
import {
  ComboSchema,
  ContinentSchema,
  CountrySchema,
  EngineSchema,
  GuideSchema,
  IndustrySchema,
  MachineTypeSchema,
  PartCategorySchema,
} from '../src/lib/content/schema.ts'
import { COMBOS } from '../src/lib/content/taxonomy.ts'

const ROOT = resolve(import.meta.dirname, '..')
const CONTENT = join(ROOT, 'content')

const SCHEMAS = {
  engines: EngineSchema,
  machines: MachineTypeSchema,
  industries: IndustrySchema,
  categories: PartCategorySchema,
  continents: ContinentSchema,
  countries: CountrySchema,
  combos: ComboSchema,
  guides: GuideSchema,
} as const

type Folder = keyof typeof SCHEMAS

function listAll(): string[] {
  const out: string[] = []
  for (const folder of Object.keys(SCHEMAS)) {
    const dir = join(CONTENT, folder)
    if (!existsSync(dir)) continue
    for (const f of readdirSync(dir)) if (f.endsWith('.json')) out.push(join(dir, f))
  }
  return out
}

function validate(file: string): string[] {
  const abs = resolve(file)
  const folder = basename(dirname(abs)) as Folder
  const schema = SCHEMAS[folder]
  if (!schema) return [`unknown content folder "${folder}" (expected one of ${Object.keys(SCHEMAS).join(', ')})`]
  let data: unknown
  try {
    data = JSON.parse(readFileSync(abs, 'utf8').replace(/^﻿/, ''))
  } catch (e) {
    return [`invalid JSON: ${(e as Error).message}`]
  }
  const res = schema.safeParse(data)
  const errors: string[] = []
  if (!res.success) {
    for (const issue of res.error.issues) errors.push(`${issue.path.join('.') || '(root)'}: ${issue.message}`)
    return errors
  }
  const d = res.data as Record<string, unknown>
  const name = basename(abs, '.json')
  if (folder === 'combos') {
    const c = d as { country: string; industry: string }
    if (name !== `${c.country}--${c.industry}`) errors.push(`filename must be "${c.country}--${c.industry}.json"`)
    if (!COMBOS.some((x) => x.country === c.country && x.industry === c.industry))
      errors.push(`combo ${c.country}/${c.industry} is not listed in COMBOS (taxonomy.ts)`)
  } else if (d.slug !== name) {
    errors.push(`filename "${name}.json" must equal slug "${String(d.slug)}"`)
  }
  if (folder === 'countries') {
    const c = d as { slug: string; neighbors: string[] }
    if (c.neighbors.includes(c.slug)) errors.push('neighbors must not include the country itself')
  }
  // duplicate source URLs pointing to obviously generic homepages are a smell, not an error
  const json = JSON.stringify(d)
  if (/wikipedia\.org/i.test(json)) errors.push('Wikipedia is not an accepted source — use primary sources')
  if (/TODO|lorem ipsum|\[citation/i.test(json)) errors.push('placeholder text found (TODO / lorem ipsum / [citation)')
  return errors
}

const args = process.argv.slice(2)
const files = args.length ? args : listAll()
let failed = 0
for (const f of files) {
  const errs = validate(f)
  const rel = relative(ROOT, resolve(f))
  if (errs.length) {
    failed++
    console.log(`✗ ${rel}`)
    for (const e of errs) console.log(`    - ${e}`)
  } else {
    console.log(`✓ ${rel}`)
  }
}
console.log(`\n${files.length - failed}/${files.length} valid`)
process.exit(failed ? 1 : 0)
