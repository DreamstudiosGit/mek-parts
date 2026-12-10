/**
 * Submit all sitemap URLs to IndexNow (Bing, Yandex, Seznam, Naver …; Bing feeds ChatGPT search and Copilot).
 * Run after each deployment, e.g. as Coolify "Post-deployment command":
 *   node scripts/indexnow.mjs
 * Requires INDEXNOW_KEY (runtime env) and NEXT_PUBLIC_SITE_URL.
 */
const site = (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://mek-parts.com').replace(/\/$/, '')
const key = process.env.INDEXNOW_KEY
if (!key) {
  console.error('INDEXNOW_KEY is not set — skipping IndexNow submission.')
  process.exit(0)
}
if (!/^[a-zA-Z0-9-]{32,128}$/.test(key)) {
  console.error('INDEXNOW_KEY must contain 32–128 letters, digits or hyphens.')
  process.exit(1)
}

const res = await fetch(`${site}/sitemap.xml`)
if (!res.ok) {
  console.error(`Could not load sitemap: HTTP ${res.status}`)
  process.exit(1)
}
const xml = await res.text()
const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
const host = new URL(site).host

for (let i = 0; i < urls.length; i += 10000) {
  const batch = urls.slice(i, i + 10000)
  const r = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host, key, keyLocation: `${site}/${key}.txt`, urlList: batch }),
  })
  console.log(`IndexNow: submitted ${batch.length} URLs → HTTP ${r.status}`)
}
