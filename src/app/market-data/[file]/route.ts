import { getMarketSources, getTrade, marketCountries, tradeCsv } from '@/lib/market/load'

export const dynamic = 'force-static'
export const dynamicParams = false

const SUFFIX = '-construction-equipment-trade.csv'

/** One CSV per country with a market analysis, and only if the source allows redistribution. */
export function generateStaticParams() {
  const sources = getMarketSources()
  return marketCountries()
    .filter((slug) => sources[getTrade(slug)!.source]?.redistributable)
    .map((slug) => ({ file: `${slug}${SUFFIX}` }))
}

export async function GET(_req: Request, ctx: { params: Promise<{ file: string }> }) {
  const { file } = await ctx.params
  const trade = file.endsWith(SUFFIX) ? getTrade(file.slice(0, -SUFFIX.length)) : null
  if (!trade || !getMarketSources()[trade.source]?.redistributable) return new Response('Not found', { status: 404 })
  return new Response(tradeCsv(trade), {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${file}"`,
      'Cache-Control': 'public, max-age=3600',
      // the page that explains the figures is the thing to index, not the raw file
      'X-Robots-Tag': 'noindex',
    },
  })
}
