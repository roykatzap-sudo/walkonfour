import type { Metadata } from 'next'
import { QuietLink as Link } from '@/components/shared/QuietLink'
import { JsonLd, breadcrumbSchema } from '@/components/seo/JsonLd'
import { ogImageUrl } from '@/lib/seo'
import { foodQuiz } from '@/lib/foodQuiz'
import { LawQuiz } from '@/components/quiz/LawQuiz'

const TITLE = 'חידון: מה מותר לכלב לאכול? 10 שאלות'
const DESC = 'ענב אחד, קלח תירס, ביצה, בצק חלה וחלב. עשר שאלות קצרות על אוכל לכלבים, עם הסבר ומקור אחרי כל תשובה.'
const OG = ogImageUrl({ title: 'מה מותר לכלב לאכול?', subtitle: 'עשר שאלות, שתי דקות', tag: 'חידון' })

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: '/quiz/food' },
  openGraph: { title: TITLE, description: DESC, url: '/quiz/food', type: 'website', locale: 'he_IL', images: [{ url: OG, width: 1200, height: 630 }] },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESC, images: [OG] },
}

export default function FoodQuizPage() {
  return (
    <main className="page page-narrow" style={{ maxWidth: 760 }}>
      <JsonLd data={[breadcrumbSchema([{ name: 'דף הבית', path: '/' }, { name: 'חידון: מה מותר לכלב לאכול', path: '/quiz/food' }])]} />
      <span className="section-tag">חידון</span>
      <h1 className="page-title" style={{ fontSize: 'clamp(28px,4.4vw,42px)' }}>מה מותר לכלב לאכול?</h1>
      <p className="page-sub" style={{ maxWidth: 640 }}>{foodQuiz.length} שאלות, בערך שתי דקות. אחרי כל תשובה יש הסבר קצר ומקור.</p>

      <LawQuiz questions={foodQuiz} kind="food" />

      <p className="muted" style={{ marginTop: 18, fontSize: 15.5, lineHeight: 1.7 }}>
        הכלב אכל משהו עכשיו? אל תחכו לסוף החידון: <Link href="/emergency" className="link">מה עושים במצב חירום</Link>.
        להרחבה: <Link href="/guides/what-dogs-can-eat" className="link">הטבלה של כל המאכלים</Link> ו<Link href="/quiz" className="link">חידון חוקי הכלבים</Link>.
      </p>
    </main>
  )
}
