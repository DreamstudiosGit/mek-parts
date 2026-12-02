import { allGroupIds, routesForGroup, urlsetXml, XML_HEADERS } from '@/lib/sitemaps'

export const dynamic = 'force-static'
export const dynamicParams = false

export function generateStaticParams() {
  return allGroupIds().map((id) => ({ file: `${id}.xml` }))
}

export async function GET(_req: Request, ctx: { params: Promise<{ file: string }> }) {
  const { file } = await ctx.params
  const id = file.replace(/\.xml$/, '')
  return new Response(urlsetXml(routesForGroup(id)), { headers: XML_HEADERS })
}
