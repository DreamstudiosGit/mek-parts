/**
 * Builds the home hero media from one source clip (or, without a clip, from a still):
 *   node scripts/build-hero-video.mjs <video-or-image path/URL>
 * Writes
 *   public/media/hero-mine.webp       poster = first video frame, 1920 px, served through next/image (LCP)
 *   public/media/hero-mine-1080.mp4   H.264, no audio, faststart (≥ 768 px screens)
 *   public/media/hero-mine-720.mp4    H.264, no audio, faststart (small screens)
 *   src/lib/hero-media.json           paths + tiny blurred placeholder (inlined in the HTML)
 */
import { execFileSync } from 'node:child_process'
import { mkdirSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import ffmpeg from '@ffmpeg-installer/ffmpeg'
import sharp from 'sharp'

const ROOT = resolve(import.meta.dirname, '..')
const MEDIA = join(ROOT, 'public', 'media')
mkdirSync(MEDIA, { recursive: true })
const input = process.argv[2]
if (!input) throw new Error('usage: node scripts/build-hero-video.mjs <clip>')

let src = input
if (/^https?:/.test(input)) {
  src = join(tmpdir(), `hero-src${input.match(/\.\w+(?=$|\?)/)?.[0] ?? '.mp4'}`)
  writeFileSync(src, Buffer.from(await (await fetch(input)).arrayBuffer()))
}
const isVideo = /\.(mp4|mov|webm)$/i.test(src)
const ff = (...args) => execFileSync(ffmpeg.path, ['-y', '-loglevel', 'error', ...args], { stdio: 'inherit' })

// poster: first frame (identical to the video start, so the fade-in is seamless)
const frame = join(tmpdir(), 'hero-frame.png')
if (isVideo) ff('-i', src, '-frames:v', '1', frame)
const still = isVideo ? frame : src
await sharp(still).resize(1920, 1080, { fit: 'cover' }).webp({ quality: 72 }).toFile(join(MEDIA, 'hero-mine.webp'))
const tiny = await sharp(still).resize(24, 14, { fit: 'cover' }).webp({ quality: 40 }).toBuffer()

const json = { poster: '/media/hero-mine.webp', blur: `data:image/webp;base64,${tiny.toString('base64')}`, sm: '', lg: '' }
if (isVideo) {
  const enc = (height, crf, out) =>
    ff('-i', src, '-an', '-vf', `scale=-2:${height}:flags=lanczos,fps=25`, '-c:v', 'libx264', '-profile:v', 'high', '-pix_fmt', 'yuv420p',
      '-preset', 'slow', '-crf', String(crf), '-movflags', '+faststart', join(MEDIA, out))
  enc(1080, 25, 'hero-mine-1080.mp4')
  enc(720, 27, 'hero-mine-720.mp4')
  json.sm = '/media/hero-mine-720.mp4'
  json.lg = '/media/hero-mine-1080.mp4'
}
writeFileSync(join(ROOT, 'src', 'lib', 'hero-media.json'), JSON.stringify(json, null, 2) + '\n')
for (const f of ['hero-mine.webp', 'hero-mine-1080.mp4', 'hero-mine-720.mp4']) {
  try {
    console.log(f, Math.round(statSync(join(MEDIA, f)).size / 1024), 'KB')
  } catch {}
}
