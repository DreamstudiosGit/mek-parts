/**
 * Shared helpers of the market-data import scripts (scripts/market/*.mjs).
 * The scripts pull public statistics once, write versioned JSON into content/market/ and log every
 * change of a published value in content/market/changelog.json. The website never calls these APIs.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'

export const ROOT = resolve(import.meta.dirname, '..', '..')
export const MARKET = join(ROOT, 'content', 'market')
/** Generic client name: no project or personal details are sent to the statistics offices. */
const UA = 'market-data-client/1.0'

export const today = () => new Date().toISOString().slice(0, 10)

export async function getJson(url, { retries = 3 } = {}) {
  let last
  for (let i = 0; i <= retries; i++) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': UA, Accept: 'application/json' }, signal: AbortSignal.timeout(120_000) })
      if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`)
      const json = await res.json()
      if (json.error) throw new Error(`API error for ${url}: ${JSON.stringify(json.error).slice(0, 300)}`)
      return json
    } catch (e) {
      last = e
      await new Promise((r) => setTimeout(r, 1500 * (i + 1)))
    }
  }
  throw last
}

/** Query string with repeated keys for array values (the form both Eurostat APIs expect). */
export function query(base, params) {
  const q = []
  for (const [k, v] of Object.entries(params)) for (const x of Array.isArray(v) ? v : [v]) q.push(`${encodeURIComponent(k)}=${encodeURIComponent(x)}`)
  return `${base}?${q.join('&')}`
}

/**
 * Reader for a JSON-stat 2.0 response. `get({dim: code, ...})` returns the value or null when the
 * source has no observation for that cell. Null is never turned into 0.
 */
export function jsonStat(d) {
  const ids = d.id
  const size = d.size
  const index = ids.map((k) => d.dimension[k].category.index)
  const cell = (sel) => {
    let i = 0
    for (let n = 0; n < ids.length; n++) {
      const pos = index[n][sel[ids[n]]]
      if (pos === undefined) return -1
      i = i * size[n] + pos
    }
    return i
  }
  return {
    updated: d.updated,
    label: d.label,
    codes: (dim) => Object.keys(d.dimension[dim].category.index),
    labels: (dim) => d.dimension[dim].category.label ?? {},
    get(sel) {
      const i = cell(sel)
      const v = i < 0 ? undefined : d.value[i]
      return v === undefined || v === null ? null : v
    },
    status(sel) {
      const i = cell(sel)
      return i < 0 ? null : (d.status?.[i] ?? null)
    },
  }
}

/** JSON with two-space indentation, but arrays of numbers/strings/nulls stay on one line (readable diffs). */
export function stringify(value, indent = '') {
  const next = `${indent}  `
  if (Array.isArray(value)) {
    if (value.every((v) => v === null || typeof v !== 'object')) return `[${value.map((v) => JSON.stringify(v)).join(', ')}]`
    if (value.every((v) => Array.isArray(v) && v.every((x) => x === null || typeof x !== 'object')))
      return `[\n${value.map((v) => `${next}${stringify(v)}`).join(',\n')}\n${indent}]`
    return `[\n${value.map((v) => `${next}${stringify(v, next)}`).join(',\n')}\n${indent}]`
  }
  if (value && typeof value === 'object') {
    const keys = Object.keys(value)
    if (!keys.length) return '{}'
    return `{\n${keys.map((k) => `${next}${JSON.stringify(k)}: ${stringify(value[k], next)}`).join(',\n')}\n${indent}}`
  }
  return JSON.stringify(value)
}

export const readJson = (file) => (existsSync(file) ? JSON.parse(readFileSync(file, 'utf8').replace(/^﻿/, '')) : null)

export function writeJson(file, data) {
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, `${stringify(data)}\n`, 'utf8')
}

/** Flattens a data file into "path → value" pairs of its numeric leaves, for the change log. */
function leaves(node, path, out) {
  if (node === null || typeof node === 'number') out.set(path, node)
  else if (Array.isArray(node)) node.forEach((v, i) => leaves(v, `${path}[${i}]`, out))
  else if (node && typeof node === 'object') for (const [k, v] of Object.entries(node)) leaves(v, path ? `${path}.${k}` : k, out)
  return out
}

/**
 * Compares the numeric content of the previous and the new version of a data file and appends an
 * entry to content/market/changelog.json when anything differs. `dataKey` names the part of the
 * file that holds the observations (metadata such as the retrieval date is not compared).
 */
export function logChange({ file, dataset, country, previous, current, dataKeys, sourceUpdated }) {
  const pick = (obj) => Object.fromEntries(dataKeys.map((k) => [k, obj?.[k] ?? null]))
  const before = previous ? leaves(pick(previous), '', new Map()) : new Map()
  const after = leaves(pick(current), '', new Map())
  let added = 0
  let removed = 0
  const revised = []
  for (const [k, v] of after) {
    if (!before.has(k) || (before.get(k) === null && v !== null)) {
      if (v !== null) added++
    } else if (before.get(k) !== v) {
      if (v === null) removed++
      else revised.push({ key: k, from: before.get(k), to: v })
    }
  }
  for (const [k, v] of before) if (!after.has(k) && v !== null) removed++
  if (previous && !added && !removed && !revised.length) return null
  const logFile = join(MARKET, 'changelog.json')
  const log = readJson(logFile) ?? []
  const entry = {
    date: today(),
    dataset,
    country,
    file: file.replace(ROOT, '').replace(/\\/g, '/').replace(/^\//, ''),
    sourceUpdated: sourceUpdated ?? null,
    change: previous ? 'update' : 'first import',
    valuesAdded: added,
    valuesRevised: revised.length,
    valuesRemoved: removed,
    largestRevisions: revised
      .sort((a, b) => Math.abs((b.to ?? 0) - (b.from ?? 0)) - Math.abs((a.to ?? 0) - (a.from ?? 0)))
      .slice(0, 10),
  }
  log.push(entry)
  writeJson(logFile, log)
  return entry
}

/** ISO 3166 alpha-2 code of a country slug, read from the site taxonomy. */
export async function iso2Of(slug) {
  const { COUNTRIES } = await import('../../src/lib/content/taxonomy.ts')
  const c = COUNTRIES.find((x) => x.slug === slug)
  if (!c) throw new Error(`Unknown country slug "${slug}" (see src/lib/content/taxonomy.ts)`)
  return c.iso2
}
