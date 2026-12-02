import { geoEqualEarth, geoPath } from 'd3-geo'
import type { Feature, FeatureCollection, Geometry } from 'geojson'
import { feature } from 'topojson-client'
import type { GeometryCollection, Topology } from 'topojson-specification'
import world from 'world-atlas/countries-110m.json'
import { COUNTRIES } from './content/taxonomy'

/** ISO 3166-1 numeric codes (as used by world-atlas) for the taxonomy countries. */
export const ISO_NUMERIC: Record<string, string> = {
  ZA: '710', ZM: '894', CD: '180', GH: '288', TZ: '834', NG: '566', KE: '404', EG: '818', MA: '504', AO: '024',
  MZ: '508', AE: '784', SA: '682', QA: '634', OM: '512', IQ: '368', TR: '792', ID: '360', IN: '356', PH: '608',
  KZ: '398', MN: '496', CL: '152', PE: '604', BR: '076', CO: '170', MX: '484', US: '840', CA: '124', AU: '036',
  PG: '598', DE: '276', GB: '826', NL: '528', ES: '724', PL: '616',
  NA: '516', BW: '072', GN: '324', ML: '466', BF: '854', CI: '384', SN: '686', ET: '231', ZW: '716', DZ: '012',
  KW: '414', BH: '048', JO: '400', UZ: '860', PK: '586', BD: '050', VN: '704', MY: '458', TH: '764', AR: '032',
  BO: '068', EC: '218', GY: '328', SR: '740', PA: '591', DO: '214', NZ: '554', NC: '540', PT: '620', IT: '380',
  SE: '752', FI: '246', NO: '578', RO: '642', GR: '300', RS: '688',
  MR: '478', SL: '694', UG: '800', GA: '266', LR: '430', MG: '450', CM: '120', LY: '434', TN: '788',
  SD: '729', AZ: '031', IL: '376', GE: '268', KG: '417', AM: '051', TJ: '762', TM: '795', SY: '760',
  CN: '156', JP: '392', KR: '410', LA: '418', MM: '104', KH: '116', NP: '524', LK: '144', VE: '862',
  JM: '388',
  BJ: '204', BI: '108', CV: '132', CF: '140', TD: '148', KM: '174', CG: '178', DJ: '262', GQ: '226', ER: '232',
  SZ: '748', GM: '270', GW: '624', LS: '426', MW: '454', MU: '480', NE: '562', RW: '646', ST: '678', SC: '690',
  SO: '706', SS: '728', TG: '768', LB: '422', YE: '887', AF: '004', BT: '064', BN: '096', MV: '462', SG: '702',
  TW: '158', TL: '626', FJ: '242', SB: '090', VU: '548', AT: '040', BE: '056', DK: '208', FR: '250', IS: '352',
  IE: '372', LU: '442', MT: '470', CH: '756', CY: '196', EE: '233', LV: '428', LT: '440', AL: '008', BA: '070',
  BG: '100', HR: '191', CZ: '203', HU: '348', MD: '498', ME: '499', MK: '807', SK: '703', SI: '705', UA: '804',
  GL: '304', BZ: '084', CR: '188', CU: '192', SV: '222', GT: '320', HT: '332', HN: '340', NI: '558', PY: '600',
  UY: '858', TT: '780', BS: '044',
}

type Props = { name: string }
let cached: Feature<Geometry, Props>[] | null = null
function features() {
  if (cached) return cached
  const topo = world as unknown as Topology<{ countries: GeometryCollection<Props> }>
  const fc = feature(topo, topo.objects.countries) as FeatureCollection<Geometry, Props>
  cached = fc.features.filter((f) => String(f.id) !== '010') // drop Antarctica
  return cached
}

export const numericFor = (slug: string) => {
  const iso2 = COUNTRIES.find((c) => c.slug === slug)?.iso2
  return iso2 ? ISO_NUMERIC[iso2] : undefined
}

export type MapPath = { key: string; numeric: string | null; d: string }

/** Projected country paths for the world view, or zoomed to a set of taxonomy countries. */
export function mapGeometry(focus?: string[]): { W: number; H: number; paths: MapPath[] } {
  const W = 960
  const H = focus?.length ? 600 : 470
  const all = features()
  const projection = geoEqualEarth()
  if (focus?.length) {
    const byId = new Map(all.map((f) => [String(f.id), f]))
    const fc: FeatureCollection<Geometry, Props> = {
      type: 'FeatureCollection',
      features: focus.map(numericFor).map((n) => (n ? byId.get(n) : undefined)).filter((f): f is Feature<Geometry, Props> => Boolean(f)),
    }
    projection.fitExtent(
      [
        [60, 50],
        [W - 60, H - 50],
      ],
      fc,
    )
    // clip to a margin around the viewport: off-canvas countries produce no path, focus countries are never dropped
    projection.clipExtent([
      [-40, -40],
      [W + 40, H + 40],
    ])
  } else {
    projection.fitExtent(
      [
        [4, 4],
        [W - 4, H - 4],
      ],
      { type: 'FeatureCollection', features: all } as FeatureCollection,
    )
  }
  const path = geoPath(projection).digits(1)
  const paths: MapPath[] = []
  all.forEach((f, i) => {
    const d = path(f)
    if (d) paths.push({ key: f.id != null ? String(f.id) : `n-${i}`, numeric: f.id != null ? String(f.id) : null, d })
  })
  return { W, H, paths }
}
