import { JsonLd, breadcrumbSchema } from '@/components/seo/JsonLd'
import { PollList } from '@/components/polls/PollList'
import { PollNote } from '@/components/polls/PollNote'
import { PollVote } from '@/components/polls/PollVote'
import { CityBoard } from '@/components/polls/CityBoard'
import { pollOfTheDay, polls } from '@/lib/polls'
import { buildMetadata, ogImageUrl } from '@/lib/seo'
import './polls.css'
import { PageArt } from '@/components/shared/PageArt'

const DESC = 'שאלה אחת ביום שכולם מתווכחים עליה: כלבים בחוף, רצועה, זמם, מעלית. לוחצים על תשובה ורואים מיד מה ענו בכל הארץ ובעיר שלכם.'

export const metadata = buildMetadata({
  title: 'השאלה של היום על כלבים: מה דעתכם?',
  description: DESC,
  path: '/polls',
  image: ogImageUrl({ title: 'השאלה של היום על כלבים: מה דעתכם?', subtitle: 'מצביעים ורואים את התוצאות בזמן אמת', tag: 'סקר' }),
})

// השאלה מתחלפת בחצות, והעמוד נבנה מחדש לכל היותר עשר דקות אחר כך.
export const revalidate = 3600

export default function PollsPage() {
  const today = pollOfTheDay()
  const rest = polls.filter((p) => p.slug !== today.slug).map(({ slug, q }) => ({ slug, q }))
  return (
    <main className="page pl-page">
      <JsonLd data={[breadcrumbSchema([{ name: 'דף הבית', path: '/' }, { name: 'סקרים', path: '/polls' }])]} />
      <h1 className="pl-day">השאלה של היום</h1>
      <PollVote poll={today} key={today.slug} heading="h2" />
      <div className="pl-board"><CityBoard /></div>
      <section className="pl-more">
        <PageArt name="03-poll-vote" size="sm" lazy />
        <h2>שאלות נוספות</h2>
        <PollList items={rest} />
      </section>
      <PollNote />
    </main>
  )
}
