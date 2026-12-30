import { QuietLink as Link } from '@/components/shared/QuietLink'
import { notFound } from 'next/navigation'
import { buildMetadata } from '@/lib/seo'
import { NO_CITY_SLUG } from '@/lib/parkPaths'
import { PARK_PAGE_CSS } from '@/components/parks/parkPageCss'
import { factWords, hasCityPage, parkCitySlugs, parksInTown } from '@/lib/parkPages'

/* /dog-parks/<יישוב> ליישובים שאין להם דף עיר: רשימה קצרה של הגינות שלהם,
   (עיר עם דף מופנית אליו ב-next.config.mjs, לפי lib/parkRedirects.json.)
   בלי אינדוקס, כדי שלעמודי הגינות יהיה לאן לחזור. */

const isTown = (slug: string) => !hasCityPage(slug) && slug !== NO_CITY_SLUG

export const generateStaticParams = () => parkCitySlugs().filter(isTown).map((city) => ({ city }))

export async function generateMetadata(props: { params: Promise<{ city: string }> }) {
  const params = await props.params;
  const name = parksInTown(params.city)[0]?.city
  const meta = buildMetadata({ title: name ? `גינות כלבים ב${name}` : 'גינות כלבים', path: `/dog-parks/${params.city}` })
  return { ...meta, robots: { index: false, follow: true } }
}

export default async function TownParksPage(props: { params: Promise<{ city: string }> }) {
  const params = await props.params;
  const parks = isTown(params.city) ? parksInTown(params.city) : []
  if (!parks.length) notFound()
  const name = parks[0].city

  return (
    <main className="page pk">
      <style dangerouslySetInnerHTML={{ __html: PARK_PAGE_CSS }} />
      <nav aria-label="פירורי לחם" className="pk-crumbs">
        <ol>
          <li><Link href="/dog-parks">גינות כלבים בישראל</Link></li>
          <li aria-current="page">{name}</li>
        </ol>
      </nav>
      <h1 className="pk-h1">גינות כלבים ב{name}</h1>
      <p className="pk-lead">{parks.length === 1 ? 'גינה אחת ברשימה שלנו.' : `${parks.length} גינות ברשימה שלנו.`} ייתכן שיש ביישוב גינות נוספות שעוד לא מיפינו.</p>
      <section className="pk-sec">
        <ul className="pk-near">
          {parks.map((p) => (
            <li key={p.id}>
              <Link href={p.path} prefetch={false}>
                <b>{p.label}</b>
                <small>{[p.address, p.hood, ...factWords(p)].filter(Boolean).join(', ') || 'מיקום וניווט'}</small>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </main>
  )
}
