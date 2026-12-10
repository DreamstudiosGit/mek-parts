export const dynamic = 'force-dynamic'

export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params
  const key = process.env.INDEXNOW_KEY
  const headers = { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' }

  if (!key || !/^[a-zA-Z0-9-]{32,128}$/.test(key) || file !== `${key}.txt`) {
    return new Response('Not found', { status: 404, headers })
  }
  return new Response(key, { headers: { ...headers, 'Content-Type': 'text/plain; charset=utf-8' } })
}
