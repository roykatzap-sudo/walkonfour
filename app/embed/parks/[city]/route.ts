import { embedCities, embedHtml } from '@/lib/embedParks'
import { SITE_URL } from '@/lib/seo'

export const dynamic = 'force-static'
export const dynamicParams = false

export function generateStaticParams() {
  return embedCities.map((c) => ({ city: c.slug }))
}

export async function GET(_req: Request, props: { params: Promise<{ city: string }> }) {
  const params = await props.params;
  const c = embedCities.find((x) => x.slug === params.city)
  if (!c) return new Response('Not found', { status: 404 })
  return new Response(embedHtml(c, SITE_URL), {
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=3600' },
  })
}
