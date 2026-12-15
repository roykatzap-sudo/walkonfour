import Link from 'next/link'
import { notFound, permanentRedirect } from 'next/navigation'
import { buildMetadata } from '@/lib/seo'
import { PARK_PAGE_CSS } from '@/components/parks/parkPageCss'
import { cityPath, factWords, hasCityPage, parkCitySlugs, parksInTown } from '@/lib/parkPages'

/* /dog-parks/<עיר>: מפנה לדף העיר אם יש כזה. ביישוב בלי דף עיר מוצגת רשימה קצרה
   של הגינות שלו, בלי אינדוקס, כדי שלעמודי הגינות יהיה לאן לחזור. */

export const generateStaticParams = () => parkCitySlugs().map((city) => ({ city }))

export function generateMetadata({ params }: { params: { city: string } }) {
  const name = parksInTown(params.city)[0]?.city
  const meta = buildMetadata({ title: name ? `גינות כלבים ב${name}` : 'גינות כלבים', path: `/dog-parks/${params.city}` })
  return { ...meta, robots: { index: false, follow: true } }
}

export default function TownParksPage({ params }: { params: { city: string } }) {
  const path = cityPath(params.city)
  if (hasCityPage(params.city)) permanentRedirect(path as string)
  const parks = parksInTown(params.city)
  if (!parks.length) notFound()
  if (!path) permanentRedirect('/dog-parks')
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
