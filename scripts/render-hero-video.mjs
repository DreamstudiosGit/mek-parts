/**
 * Renders the hero motion video (seamless 12 s loop) from code: world map, UAE hub,
 * Europe→UAE air-freight lane (MEK Global runs weekly air freight Europe→UAE) and animated
 * routes to every country page. Output (public/media/):
 *   hero-routes.webm (VP9), hero-routes.mp4 (H.264), hero-routes-poster.webp
 * The video is rendered on pure black and composited with `mix-blend-mode: screen` on the page,
 * so the CSS blueprint grid shows through.
 *
 *   node scripts/render-hero-video.mjs [--preview]   (--preview writes 4 still frames only)
 */
import { spawn } from 'node:child_process'
import { mkdirSync, readFileSync, readdirSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join, resolve } from 'node:path'
import { geoCentroid, geoEqualEarth, geoPath } from 'd3-geo'
import sharp from 'sharp'
import { feature } from 'topojson-client'

const require = createRequire(import.meta.url)
const ROOT = resolve(import.meta.dirname, '..')
const OUT = join(ROOT, 'public', 'media')
mkdirSync(OUT, { recursive: true })
const PREVIEW = process.argv.includes('--preview')

const W = 1600
const H = 900
const FPS = 30
const SECONDS = 12
const FRAMES = FPS * SECONDS
const ACCENT = '250,169,33' // MEK amber

/* ------------------------------------------------------------ geography */
const world = JSON.parse(readFileSync(require.resolve('world-atlas/countries-110m.json'), 'utf8'))
const countries = feature(world, world.objects.countries).features.filter((f) => String(f.id) !== '010')

// taxonomy countries (ISO numeric) that have a page: read the content folder
const geoSrc = readFileSync(join(ROOT, 'src/lib/world-geo.ts'), 'utf8')
const ISO = Object.fromEntries([...geoSrc.matchAll(/([A-Z]{2}): '(\d{3})'/g)].map((m) => [m[1], m[2]]))
const taxonomy = readFileSync(join(ROOT, 'src/lib/content/taxonomy.ts'), 'utf8')
const slugToIso = Object.fromEntries([...taxonomy.matchAll(/slug: '([a-z-]+)', name: '[^']+', iso2: '([A-Z]{2})'/g)].map((m) => [m[1], m[2]]))
const pageSlugs = readdirSync(join(ROOT, 'content/countries')).map((f) => f.replace(/\.json$/, ''))
const targetIds = new Set((pageSlugs.length ? pageSlugs : Object.keys(slugToIso)).map((s) => ISO[slugToIso[s]]).filter(Boolean))
targetIds.add(ISO.PT)

const projection = geoEqualEarth().rotate([-12, 0])
projection.fitExtent(
  [
    [-60, 40],
    [W + 60, H - 20],
  ],
  { type: 'FeatureCollection', features: countries },
)
const path = geoPath(projection).digits(1)

const land = countries
  .filter((f) => !targetIds.has(String(f.id)))
  .map((f) => path(f))
  .join('')
const lit = countries
  .filter((f) => targetIds.has(String(f.id)))
  .map((f) => path(f))
  .join('')

// manual centroid tweaks for countries whose geometric centroid is misleading
const CENTROID_OVERRIDE = { 840: [-98, 39], 124: [-106, 56], 360: [117, -1], 608: [122, 12], 36: [134, -25], 250: [2, 46] }
const centroidOf = (f) => CENTROID_OVERRIDE[Number(f.id)] ?? geoCentroid(f)

const HUB = projection([-16.95, 32.75]) // MEK Parts, Madeira, Portugal
const PARTNER = projection([55.3, 25.2]) // MEK Global, UAE
const EUROPE = projection([8.7, 50.1]) // central Europe (air-freight origin region)

const targets = countries
  .filter((f) => targetIds.has(String(f.id)) && String(f.id) !== ISO.PT)
  .map((f) => projection(centroidOf(f)))
  .filter(Boolean)
  // stable but scattered order so neighbouring routes don't fire together
  .map((p, i) => ({ p, k: (i * 7919) % 97 }))
  .sort((a, b) => a.k - b.k)
  .map((x) => x.p)

/* --------------------------------------------------------------- curves */
function arc(a, b, lift = 0.28, n = 90) {
  const [x0, y0] = a
  const [x1, y1] = b
  const mx = (x0 + x1) / 2
  const my = (y0 + y1) / 2
  const dx = x1 - x0
  const dy = y1 - y0
  const d = Math.hypot(dx, dy)
  // control point lifted perpendicular to the chord, always upwards on screen
  let nx = -dy / d
  let ny = dx / d
  if (ny > 0) {
    nx = -nx
    ny = -ny
  }
  const cx = mx + nx * d * lift
  const cy = my + ny * d * lift
  const pts = []
  for (let i = 0; i <= n; i++) {
    const t = i / n
    const u = 1 - t
    pts.push([u * u * x0 + 2 * u * t * cx + t * t * x1, u * u * y0 + 2 * u * t * cy + t * t * y1])
  }
  let len = 0
  const cum = [0]
  for (let i = 1; i < pts.length; i++) {
    len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])
    cum.push(len)
  }
  const dStr = `M${pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('L')}`
  const at = (t) => {
    const target = t * len
    let i = cum.findIndex((c) => c >= target)
    if (i <= 0) return pts[0]
    const f = (target - cum[i - 1]) / (cum[i] - cum[i - 1] || 1)
    return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f]
  }
  return { d: dStr, len, at }
}

const routes = targets.map((p) => arc(HUB, p))
const lane = arc(EUROPE, PARTNER, 0.22) // MEK Global weekly air freight Europe → UAE

/* ------------------------------------------------------------ animation */
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v))
const T = SECONDS

function routeLayer(time) {
  const parts = []
  routes.forEach((r, i) => {
    const phase = (i / routes.length) * T
    const t = (((time - phase) % T) + T) % T // local time within the loop
    const DRAW = 2.4
    const HOLD = 1.0
    const FADE = 1.4
    if (t > DRAW + HOLD + FADE) return
    const p = ease(clamp(t / DRAW))
    const fade = t > DRAW + HOLD ? 1 - clamp((t - DRAW - HOLD) / FADE) : 1
    const off = (r.len * (1 - p)).toFixed(1)
    parts.push(
      `<path d="${r.d}" stroke="rgba(${ACCENT},${(0.55 * fade).toFixed(3)})" stroke-width="1.6" fill="none" stroke-dasharray="${r.len.toFixed(1)} ${r.len.toFixed(1)}" stroke-dashoffset="${off}"/>`,
    )
    if (t < DRAW) {
      const [x, y] = r.at(p)
      parts.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="9" fill="rgba(${ACCENT},0.35)" filter="url(#glow)"/>`)
      parts.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.6" fill="#fff"/>`)
    }
    // arrival pulse
    const at = t - DRAW
    if (at >= 0 && at < 1.4) {
      const [x, y] = r.at(1)
      const k = at / 1.4
      parts.push(
        `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(4 + k * 26).toFixed(1)}" fill="none" stroke="rgba(${ACCENT},${(0.9 * (1 - k)).toFixed(3)})" stroke-width="1.4"/>`,
      )
    }
    if (at >= 0) {
      const [x, y] = r.at(1)
      parts.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.2" fill="rgba(255,255,255,${(0.95 * fade).toFixed(3)})"/>`)
    }
  })
  return parts.join('')
}

function laneLayer(time) {
  // persistent Europe→UAE lane with a packet every 3 s (4 per loop → seamless)
  const parts = [`<path d="${lane.d}" stroke="rgba(255,255,255,0.28)" stroke-width="1.2" fill="none" stroke-dasharray="2 6"/>`]
  for (let k = 0; k < 2; k++) {
    const t = ((time / 3 + k * 0.5) % 1 + 1) % 1
    const [x, y] = lane.at(ease(t))
    parts.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="7" fill="rgba(255,255,255,0.25)" filter="url(#glow)"/>`)
    parts.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.2" fill="#fff"/>`)
  }
  parts.push(`<circle cx="${EUROPE[0].toFixed(1)}" cy="${EUROPE[1].toFixed(1)}" r="3.5" fill="rgba(255,255,255,0.9)"/>`)
  parts.push(`<circle cx="${PARTNER[0].toFixed(1)}" cy="${PARTNER[1].toFixed(1)}" r="9" fill="none" stroke="rgba(255,255,255,0.75)" stroke-width="1.4"/>`)
  return parts.join('')
}

function hubLayer(time) {
  const [x, y] = HUB
  const parts = []
  for (let k = 0; k < 3; k++) {
    const t = ((time / 2 + k / 3) % 1 + 1) % 1 // period 2 s → 6 cycles per loop
    parts.push(
      `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(8 + t * 46).toFixed(1)}" fill="none" stroke="rgba(${ACCENT},${(0.7 * (1 - t)).toFixed(3)})" stroke-width="1.5"/>`,
    )
  }
  parts.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="16" fill="rgba(${ACCENT},0.45)" filter="url(#glow)"/>`)
  parts.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5.5" fill="#fff"/>`)
  return parts.join('')
}

const staticDots = targets.map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2" fill="rgba(255,255,255,0.35)"/>`).join('')

function frameSvg(i) {
  const time = (i / FRAMES) * T
  // seamless camera drift (period = loop)
  const a = (2 * Math.PI * time) / T
  const s = 1.035 + 0.015 * Math.sin(a)
  const tx = W / 2 + 14 * Math.cos(a)
  const ty = H / 2 + 8 * Math.sin(a)
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs><filter id="glow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="6"/></filter></defs>
<rect width="${W}" height="${H}" fill="#000"/>
<g transform="translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${s.toFixed(4)}) translate(${-W / 2} ${-H / 2})">
<path d="${land}" fill="rgba(255,255,255,0.07)" stroke="rgba(255,255,255,0.16)" stroke-width="0.7"/>
<path d="${lit}" fill="rgba(${ACCENT},0.22)" stroke="rgba(${ACCENT},0.55)" stroke-width="0.8"/>
${staticDots}
${laneLayer(time)}
${routeLayer(time)}
${hubLayer(time)}
</g></svg>`
}

async function rgba(i) {
  return sharp(Buffer.from(frameSvg(i))).ensureAlpha().raw().toBuffer()
}

if (PREVIEW) {
  const dir = join(ROOT, '.research', 'previews')
  mkdirSync(dir, { recursive: true })
  for (const i of [0, 90, 180, 300]) {
    await sharp(Buffer.from(frameSvg(i))).png().toFile(join(dir, `hero-frame-${i}.png`))
  }
  console.log(`preview frames written to ${dir}`)
  process.exit(0)
}

const ffmpeg = require('@ffmpeg-installer/ffmpeg').path
const args = [
  '-y', '-hide_banner', '-loglevel', 'error',
  '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', String(FPS), '-i', '-',
  // WebM / VP9
  '-map', '0', '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', '38', '-row-mt', '1', '-deadline', 'good', '-cpu-used', '2',
  '-pix_fmt', 'yuv420p', '-an', join(OUT, 'hero-routes.webm'),
  // MP4 / H.264 (Safari & fallback)
  '-map', '0', '-c:v', 'libx264', '-preset', 'slow', '-crf', '27', '-profile:v', 'high', '-pix_fmt', 'yuv420p',
  '-movflags', '+faststart', '-an', join(OUT, 'hero-routes.mp4'),
]
const proc = spawn(ffmpeg, args, { stdio: ['pipe', 'inherit', 'inherit'] })
const started = Date.now()
for (let i = 0; i < FRAMES; i++) {
  const buf = await rgba(i)
  if (!proc.stdin.write(buf)) await new Promise((r) => proc.stdin.once('drain', r))
  if (i % 60 === 0) console.log(`frame ${i}/${FRAMES} (${((Date.now() - started) / 1000).toFixed(0)} s)`)
}
proc.stdin.end()
await new Promise((r, j) => proc.on('close', (c) => (c === 0 ? r() : j(new Error(`ffmpeg exited ${c}`)))))

// poster: a representative frame, also used as the reduced-motion still
await sharp(Buffer.from(frameSvg(Math.round(FRAMES * 0.45)))).webp({ quality: 72 }).toFile(join(OUT, 'hero-routes-poster.webp'))
console.log(`done in ${((Date.now() - started) / 1000).toFixed(0)} s → ${OUT}`)
