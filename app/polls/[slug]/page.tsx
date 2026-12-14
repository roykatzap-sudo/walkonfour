import Link from 'next/link'
import { notFound } from 'next/navigation'
import { JsonLd, breadcrumbSchema } from '@/components/seo/JsonLd'
import { PollNote } from '@/components/polls/PollNote'
import { PollList } from '@/components/polls/PollList'
import { PollVote } from '@/components/polls/PollVote'
import { getPoll, nextPoll, polls } from '@/lib/polls'
import { buildMetadata, ogImageUrl } from '@/lib/seo'
import '../polls.css'

export const dynamicParams = false

export function generateStaticParams() {
  return polls.map((p) => ({ slug: p.slug }))
}

export function generateMetadata({ params }: { params: { slug: string } }) {
  const poll = getPoll(params.slug)
  if (!poll) return {}
  return buildMetadata({
    title: poll.q,
    description: `${poll.options.filter((o) => o !== 'אין לי כלב').join(' / ')}. לוחצים על תשובה, רואים מיד מה ענו כולם בכל הארץ ובעיר שלכם, ואפשר גם להגיב.`,
    path: `/polls/${poll.slug}`,
    image: ogImageUrl({ title: poll.q, subtitle: 'מצביעים ורואים את התוצאות בזמן אמת', tag: 'סקר' }),
  })
}

export default function PollPage({ params }: { params: { slug: string } }) {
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
