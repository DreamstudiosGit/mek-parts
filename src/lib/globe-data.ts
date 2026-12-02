/**
 * Build-time data for the interactive hero globe.
 * - points: land sampled on an equal-area-ish lat/lon lattice, encoded as Int16 triplets
 *   [lat*100, lon*100, marketIndex+1 | 0]
 * - meta: hub, Europe origin and the markets (country pages) with their marker positions
 */
import { geoBounds, geoCentroid, geoContains } from 'd3-geo'
import type { Feature, FeatureCollection, Geometry } from 'geojson'
import { feature } from 'topojson-client'
import type { GeometryCollection, Topology } from 'topojson-specification'
import world from 'world-atlas/countries-110m.json'
import { continentMeta, countryMeta, getCountries, href, industryMeta } from './content/load'
import { ISO_NUMERIC } from './world-geo'

type Topo = Topology<{ countries: GeometryCollection; land: GeometryCollection }>

/** Geometric centroids that would land in the wrong place (e.g. US → Alaska pull, archipelagos). */
const CENTROID_OVERRIDE: Record<string, [number, number]> = {
  '840': [-98, 39],
  '124': [-106, 56],
  '360': [117, -1],
  '608': [122, 12],
  '036': [134, -25],
  '826': [-2, 53],
  '598': [145, -6.5],
}

/** [lon, lat] for countries that are too small for the 1:110m atlas. */
const POINT_FALLBACK: Record<string, [number, number]> = { BH: [50.55, 26.07] }

/** MEK Parts is based in Madeira, Portugal; MEK Global (UAE) is the partner node of the Europe→UAE air-freight lane. */
export const HUB = { name: 'Madeira, Portugal', lat: 32.75, lon: -16.95 }
export const PARTNER = { name: 'MEK Global, UAE', lat: 25.2, lon: 55.3 }
export const EUROPE = { lat: 50.1, lon: 8.7 }

export type GlobeMarket = { slug: string; name: string; href: string; lat: number; lon: number; industries: string; region: string }

export function globeMeta() {
  const topo = world as unknown as Topo
  const fc = feature(topo, topo.objects.countries) as FeatureCollection<Geometry>
  const byId = new Map(fc.features.map((f) => [String(f.id), f]))
  const markets: GlobeMarket[] = []
  for (const c of getCountries()) {
    const meta = countryMeta(c.slug)
    if (!meta || meta.iso2 === 'PT') continue
    const id = ISO_NUMERIC[meta.iso2]
    const f = id ? byId.get(id) : undefined
    // small states missing from the 1:110m atlas get a fixed marker position
    const fallback = POINT_FALLBACK[meta.iso2]
    if (!f && !fallback) continue
    const [lon, lat] = fallback ?? CENTROID_OVERRIDE[id] ?? geoCentroid(f!)
    markets.push({
      slug: c.slug,
      name: c.name,
      href: href.country(c.slug),
      lat: Math.round(lat * 100) / 100,
      lon: Math.round(lon * 100) / 100,
      industries: c.industries
        .map((i) => industryMeta(i.industry)?.short)
        .filter(Boolean)
        .slice(0, 3)
        .join(' · '),
      region: continentMeta(meta.continent)?.name ?? '',
    })
  }
  const pt = getCountries().find((c) => c.slug === 'portugal')
  return {
    hub: { ...HUB, href: pt ? href.country(pt.slug) : null },
    partner: PARTNER,
    europe: EUROPE,
    markets,
  }
}

export function globePoints(step = 1.0): Int16Array {
  const topo = world as unknown as Topo
  const land = feature(topo, topo.objects.land) as unknown as FeatureCollection<Geometry>
  const countries = feature(topo, topo.objects.countries) as FeatureCollection<Geometry>
  const meta = globeMeta()
  // market polygons with bounding boxes for a fast pre-filter
  const marketFeatures = meta.markets
    .map((m, i) => {
      const iso2 = countryMeta(m.slug)?.iso2
      const f = countries.features.find((x) => String(x.id) === (iso2 ? ISO_NUMERIC[iso2] : ''))
      return f ? { i, f: f as Feature<Geometry>, b: geoBounds(f) } : null
    })
    .filter((x): x is { i: number; f: Feature<Geometry>; b: [[number, number], [number, number]] } => Boolean(x))
  const hubFeature = countries.features.find((x) => String(x.id) === ISO_NUMERIC.PT)

  const out: number[] = []
  for (let lat = -56; lat <= 82; lat += step) {
    const lonStep = step / Math.max(0.2, Math.cos((lat * Math.PI) / 180))
    for (let lon = -180; lon < 180; lon += lonStep) {
      const p: [number, number] = [lon, lat]
      if (!land.features.some((f) => geoContains(f, p))) continue
      let tag = 0
      for (const m of marketFeatures) {
        const [[x0, y0], [x1, y1]] = m.b
        const inBox = (x0 <= x1 ? lon >= x0 && lon <= x1 : lon >= x0 || lon <= x1) && lat >= y0 && lat <= y1
        if (inBox && geoContains(m.f, p)) {
          tag = m.i + 1
          break
        }
      }
      if (!tag && hubFeature && geoContains(hubFeature, p)) tag = -1
      out.push(Math.round(lat * 100), Math.round(lon * 100), tag)
    }
  }
  return Int16Array.from(out)
}
