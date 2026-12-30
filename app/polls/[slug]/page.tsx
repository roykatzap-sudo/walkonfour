import { QuietLink as Link } from '@/components/shared/QuietLink'
import { notFound } from 'next/navigation'
import { JsonLd, breadcrumbSchema } from '@/components/seo/JsonLd'
import { PollNote } from '@/components/polls/PollNote'
import { PollList } from '@/components/polls/PollList'
import { PollVote } from '@/components/polls/PollVote'
import { getPoll, nextPoll } from '@/lib/polls'
import { getPollCity } from '@/lib/pollCities'
import { SITE_URL, buildMetadata, ogImageUrl } from '@/lib/seo'
import '../polls.css'

// נבנה בכל בקשה: קישור עם ?city= מקבל תמונת שיתוף של העיר (ראו generateMetadata).
// סקר שלא קיים מגיע ל-notFound() למטה.
export const dynamic = 'force-dynamic'

/** קישור עם עיר (?city=, כמו שמגיע מ-/p/<slug>/<עיר>) מקבל תמונת שיתוף של העיר מול כל הארץ,
    ישר ממסד הנתונים. בלי עיר: התמונה הקבועה של הסקר. */
export async function generateMetadata(
  props: { params: Promise<{ slug: string }>; searchParams: Promise<{ city?: string | string[] }> }
) {
  const searchParams = await props.searchParams;
  const params = await props.params;
  const poll = getPoll(params.slug)
  if (!poll) return {}
  const city = getPollCity(searchParams.city)
  const meta = buildMetadata({
    title: city ? `${poll.q} מה עונים ב${city.name}?` : poll.q,
    description: `${poll.options.filter((o) => o !== 'אין לי כלב').join(' / ')}. לוחצים על תשובה, רואים מיד מה ענו כולם בכל הארץ ובעיר שלכם, ואפשר גם להגיב.`,
    path: `/polls/${poll.slug}`,
    image: city ? `/og/duel?s=${poll.slug}&c=${city.slug}` : ogImageUrl({ title: poll.q, subtitle: 'מצביעים ורואים את התוצאות בזמן אמת', tag: 'סקר' }),
  })
  // פייסבוק קורא מחדש את og:url אם הוא שונה מהקישור. בלי העיר בו, התמונה של העיר הולכת לאיבוד.
  // הקישור הקנוני לחיפוש נשאר בלי העיר.
  if (city && meta.openGraph) meta.openGraph = { ...meta.openGraph, url: `${SITE_URL}/polls/${poll.slug}?city=${city.slug}` }
  return meta
}

export default async function PollPage(props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  const poll = getPoll(params.slug)
  if (!poll) notFound()
  const next = nextPoll(poll.slug)
  return (
    <main className="page pl-page">
      <JsonLd data={[breadcrumbSchema([{ name: 'דף הבית', path: '/' }, { name: 'סקרים', path: '/polls' }, { name: poll.q, path: `/polls/${poll.slug}` }])]} />
      <PollVote poll={poll} key={poll.slug} />

      <section className="pl-ctx">
        <h2>כדאי לדעת</h2>
        <p>{poll.context}</p>
        <Link href={poll.link.href}>{poll.link.label}</Link>
      </section>

      <section className="pl-more">
        <h2>עוד שאלה אחת, אם בא לכם</h2>
        <PollList items={[{ slug: next.slug, q: next.q }]} />
        <Link href="/polls" className="pl-crumb">לשאלה של היום ולכל השאלות</Link>
      </section>

      <PollNote />
    </main>
  )
}
