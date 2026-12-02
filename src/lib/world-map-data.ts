import { geoEqualEarth, geoGraticule10, geoPath } from 'd3-geo'
import type { Feature, FeatureCollection, MultiPolygon, Polygon, Position } from 'geojson'
import { feature } from 'topojson-client'
import type { GeometryCollection, Topology } from 'topojson-specification'
import world from 'world-atlas/countries-50m.json'
import { continentMeta, countryMeta, getCountries, href, industryMeta } from './content/load'
import { HUB } from './globe-data'
import { ISO_NUMERIC } from './world-geo'

/**
 * Data for the interactive world map (served as /world-map-data.json, loaded lazily by the client).
 * Borders: Natural Earth 1:50m (world-atlas). Paths are projected (Equal Earth), snapped to an integer grid
 * of 4000 units and simplified, so the file stays small while borders remain exact at every zoom level.
 */

/** EU export bans for machinery, engines and parts — MEK Parts does not supply these (see FAQ). ISO numeric. */
export const NOT_SUPPLIED: Record<string, string> = { '643': 'Russia', '112': 'Belarus', '408': 'North Korea', '364': 'Iran' }

export type MapCountry = {
  /** stable key */ k: string
  /** name */ n: string
  /** path data */ d: string
  /** bounding box [x0, y0, x1, y1] */ b: [number, number, number, number]
  /** anchor for the info card: top centre of the largest land mass */ a: [number, number]
  /** bounding box of the largest land mass */ m: [number, number, number, number]
  /** country page */ s?: string
  h?: string
  /** continent slug + name */ r?: string
  rn?: string
  /** industries (short labels) */ i?: string[]
  /** not supplied (EU sanctions) */ x?: 1
}
export type MapData = { w: number; h: number; graticule: string; hub: [number, number]; countries: MapCountry[] }

const W = 4000
/** simplification tolerance in grid units (0.6 units ≈ 0.15 px on a 1000 px wide map) */
const TOLERANCE = 0.6
type Props = { name: string }
type Poly = Position[][]

function polygonsOf(f: Feature<Polygon | MultiPolygon, Props>): Poly[] {
  return f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates
}
const bboxOfRing = (r: Position[]) => {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity
  for (const [x, y] of r) {
    if (x < x0) x0 = x
    if (x > x1) x1 = x
    if (y < y0) y0 = y
    if (y > y1) y1 = y
  }
  return [x0, y0, x1, y1] as [number, number, number, number]
}
const ringArea = (r: number[][]) => {
  let a = 0
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) a += (r[j][0] - r[i][0]) * (r[j][1] + r[i][1])
  return Math.abs(a / 2)
}

/** Ramer–Douglas–Peucker on an open point list. */
function rdp(pts: number[][], tol: number): number[][] {
  if (pts.length < 3) return pts
  const keep = new Uint8Array(pts.length)
  keep[0] = keep[pts.length - 1] = 1
  const stack: Array<[number, number]> = [[0, pts.length - 1]]
  while (stack.length) {
    const [a, b] = stack.pop()!
    const [ax, ay] = pts[a]
    const [bx, by] = pts[b]
    const dx = bx - ax
    const dy = by - ay
    const len = Math.hypot(dx, dy) || 1
    let max = 0
    let idx = -1
    for (let i = a + 1; i < b; i++) {
      const d = Math.abs(dy * pts[i][0] - dx * pts[i][1] + bx * ay - by * ax) / len
      if (d > max) {
        max = d
        idx = i
      }
    }
    if (idx > 0 && max > tol) {
      keep[idx] = 1
      stack.push([a, idx], [idx, b])
    }
  }
  return pts.filter((_, i) => keep[i])
}

/** Collects the rings d3 produces (already cut at the antimeridian and resampled). */
class Collector {
  rings: number[][][] = []
  private cur: number[][] = []
  moveTo(x: number, y: number) {
    this.cur = [[x, y]]
    this.rings.push(this.cur)
  }
  lineTo(x: number, y: number) {
    this.cur.push([x, y])
  }
  closePath() {}
  arc() {}
  beginPath() {}
}

let cache: MapData | null = null

export function worldMapData(): MapData {
  if (cache && process.env.NODE_ENV === 'production') return cache
  const topo = world as unknown as Topology<{ countries: GeometryCollection<Props> }>
  const fc = feature(topo, topo.objects.countries) as FeatureCollection<Polygon | MultiPolygon, Props>

  // ---- regroup polygons by the key they are shown under
  const groups = new Map<string, { name: string; polys: Poly[] }>()
  const add = (key: string, name: string, polys: Poly[]) => {
    const g = groups.get(key) ?? { name, polys: [] }
    g.polys.push(...polys)
    groups.set(key, g)
  }
  fc.features.forEach((f, idx) => {
    const id = f.id != null ? String(f.id) : null
    const name = f.properties.name
    if (id === '010') return // Antarctica
    if (id === '643') {
      // Crimea is drawn with Russia in Natural Earth's de-facto view; under EU and UN positions it is part of Ukraine
      const polys = polygonsOf(f)
      const isCrimea = (p: Poly) => {
        const [x0, y0, x1, y1] = bboxOfRing(p[0])
        return x0 > 31 && x1 < 38 && y0 > 43.5 && y1 < 47
      }
      add('643', name, polys.filter((p) => !isCrimea(p)))
      add('804', 'Ukraine', polys.filter(isCrimea))
      return
    }
    if (name === 'Somaliland') return add('706', 'Somalia', polygonsOf(f))
    if (name === 'N. Cyprus') return add('196', 'Cyprus', polygonsOf(f))
    if (name === 'Kosovo') return add('XK', 'Kosovo', polygonsOf(f))
    if (name === 'Ashmore and Cartier Is.') return
    add(id ?? `n-${idx}`, name, polygonsOf(f))
  })

  const projection = geoEqualEarth()
  const land: FeatureCollection = {
    type: 'FeatureCollection',
    features: [...groups.values()].map((g) => ({ type: 'Feature', properties: {}, geometry: { type: 'MultiPolygon', coordinates: g.polys } })),
  }
  projection.fitWidth(W, land)
  const [[, top], [, bottom]] = geoPath(projection).bounds(land)
  const H = Math.ceil(bottom - top) + 40
  projection.translate([projection.translate()[0], projection.translate()[1] - top + 20])

  // ---- site data by ISO numeric (Kosovo: 'XK')
  const numericToIso2 = new Map(Object.entries(ISO_NUMERIC).map(([iso2, num]) => [num, iso2]))
  numericToIso2.set('XK', 'XK')
  const pages = new Map<string | undefined, ReturnType<typeof getCountries>[number]>(getCountries().map((c) => [countryMeta(c.slug)?.iso2, c] as const))

  const countries: MapCountry[] = []
  for (const [key, g] of groups) {
    const collector = new Collector()
    geoPath(projection, collector as unknown as CanvasRenderingContext2D)({ type: 'MultiPolygon', coordinates: g.polys })
    const rings = collector.rings
      .map((r) => {
        const snapped: number[][] = []
        for (const [x, y] of r) {
          const p = [Math.round(x), Math.round(y)]
          const last = snapped[snapped.length - 1]
          if (!last || last[0] !== p[0] || last[1] !== p[1]) snapped.push(p)
        }
        if (snapped.length > 1 && snapped[0][0] === snapped[snapped.length - 1][0] && snapped[0][1] === snapped[snapped.length - 1][1]) snapped.pop()
        if (snapped.length < 4) return snapped
        // closed ring: simplify the two halves between the start and the point farthest from it
        let far = 1
        let best = -1
        for (let i = 1; i < snapped.length; i++) {
          const dist = (snapped[i][0] - snapped[0][0]) ** 2 + (snapped[i][1] - snapped[0][1]) ** 2
          if (dist > best) {
            best = dist
            far = i
          }
        }
        const first = rdp(snapped.slice(0, far + 1), TOLERANCE)
        const second = rdp([...snapped.slice(far), snapped[0]], TOLERANCE)
        return [...first, ...second.slice(1, -1)]
      })
      .filter((r) => r.length >= 3)
      .map((r) => ({ r, area: ringArea(r) }))
      .sort((a, b) => b.area - a.area)
    if (!rings.length) continue
    // drop specks (< 1 unit²) but always keep the largest land mass
    const kept = rings.filter((x, i) => i === 0 || x.area >= 1)
    let d = ''
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity
    for (const { r } of kept) {
      d += `M${r[0][0]} ${r[0][1]}l`
      for (let i = 1; i < r.length; i++) d += `${i > 1 ? ' ' : ''}${r[i][0] - r[i - 1][0]} ${r[i][1] - r[i - 1][1]}`
      d += 'z'
      const [a, b, c, e] = bboxOfRing(r)
      x0 = Math.min(x0, a)
      y0 = Math.min(y0, b)
      x1 = Math.max(x1, c)
      y1 = Math.max(y1, e)
    }
    const main = bboxOfRing(kept[0].r)
    const entry: MapCountry = {
      k: key,
      n: g.name,
      d,
      b: [x0, y0, x1, y1],
      a: [Math.round((main[0] + main[2]) / 2), main[1]],
      m: main,
    }
    const iso2 = numericToIso2.get(key)
    const page = iso2 ? pages.get(iso2) : undefined
    if (page) {
      const meta = countryMeta(page.slug)!
      entry.n = page.name
      entry.s = page.slug
      entry.h = href.country(page.slug)
      entry.r = meta.continent
      entry.rn = continentMeta(meta.continent)?.name
      entry.i = page.industries.slice(0, 4).map((x) => industryMeta(x.industry)?.short ?? x.industry)
    } else if (NOT_SUPPLIED[key]) {
      entry.n = NOT_SUPPLIED[key]
      entry.x = 1
    }
    countries.push(entry)
  }
  // large shapes first, so small countries are painted (and hit) on top
  countries.sort((a, b) => (b.b[2] - b.b[0]) * (b.b[3] - b.b[1]) - (a.b[2] - a.b[0]) * (a.b[3] - a.b[1]))

  const graticule = (geoPath(projection).digits(0)(geoGraticule10()) ?? '').replace(/\s+/g, ' ')
  const hub = projection([HUB.lon, HUB.lat]) ?? [0, 0]
  cache = { w: W, h: H, graticule, hub: [Math.round(hub[0]), Math.round(hub[1])], countries }
  return cache
}
