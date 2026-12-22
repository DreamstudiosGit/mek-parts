/**
 * Submit changed URLs to IndexNow (Bing, Yandex, Seznam, Naver …; Bing feeds ChatGPT search and Copilot).
 * Run after each deployment, e.g. as Coolify "Post-deployment command":
 *   node scripts/indexnow.mjs          URLs whose sitemap <lastmod> lies within INDEXNOW_DAYS (default 45)
 *   node scripts/indexnow.mjs --all    every URL of the sitemaps (once, on launch day or after a domain move)
 *   --dry-run                          list the selection without submitting it
 * IndexNow is meant for added, changed or deleted URLs; re-submitting the whole site on every deployment is not.
 * Requires INDEXNOW_KEY (runtime env) and NEXT_PUBLIC_SITE_URL.
 */
function fail() {
  process.exitCode = 1
}

async function xmlAt(url) {
  const res = await fetch(url)
  if (!res.ok) {
    console.error(`Could not load ${url}: HTTP ${res.status}`)
    return null
  }
  return res.text()
}

async function main() {
  const site = (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://mek-parts.com').replace(/\/$/, '')
  const key = process.env.INDEXNOW_KEY
  const all = process.argv.includes('--all')
  const dryRun = process.argv.includes('--dry-run')
  const days = Number(process.env.INDEXNOW_DAYS || 45)
  if (!key) {
    console.error('INDEXNOW_KEY is not set — skipping IndexNow submission.')
    return
  }
  if (!/^[a-zA-Z0-9-]{32,128}$/.test(key)) {
    console.error('INDEXNOW_KEY must contain 32–128 letters, digits or hyphens.')
    return fail()
  }

  // A staging or preview deployment is served with "X-Robots-Tag: noindex": never announce its URLs.
  const home = await fetch(`${site}/`, { method: 'HEAD' })
  if (/noindex/i.test(home.headers.get('x-robots-tag') ?? '')) {
    console.error(`${site} is served with X-Robots-Tag "${home.headers.get('x-robots-tag')}" — skipping IndexNow submission.`)
    return
  }

  // /sitemap.xml is a sitemap index: read the page URLs from every sitemap it lists
  const index = await xmlAt(`${site}/sitemap.xml`)
  if (index === null) return fail()
  const sitemapUrls = /<sitemapindex/.test(index) ? [...index.matchAll(/<sitemap><loc>([^<]+)<\/loc>/g)].map((m) => m[1]) : [`${site}/sitemap.xml`]
  const entries = []
  for (const url of sitemapUrls) {
    const xml = url === `${site}/sitemap.xml` ? index : await xmlAt(url)
    if (xml === null) return fail()
    for (const m of xml.matchAll(/<url><loc>([^<]+)<\/loc>(?:<lastmod>([^<]+)<\/lastmod>)?/g)) entries.push({ loc: m[1], lastmod: m[2] })
  }
  const cutoff = new Date(Date.now() - days * 86_400_000).toISOString().slice(0, 10)
  const urls = entries.filter((e) => all || (e.lastmod && e.lastmod >= cutoff)).map((e) => e.loc)
  console.log(`IndexNow: ${entries.length} URLs in ${sitemapUrls.length} sitemaps, ${urls.length} selected${all ? ' (--all)' : ` (lastmod since ${cutoff})`}`)
  const host = new URL(site).host
  if (dryRun) {
    for (const u of urls.slice(0, 20)) console.log(`  ${u}`)
    return
  }

  for (let i = 0; i < urls.length; i += 10000) {
    const batch = urls.slice(i, i + 10000)
    const r = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ host, key, keyLocation: `${site}/${key}.txt`, urlList: batch }),
    })
    console.log(`IndexNow: submitted ${batch.length} URLs → HTTP ${r.status}`)
  }
}

await main()
