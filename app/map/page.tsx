import { QuietLink as Link } from '@/components/shared/QuietLink'
import { buildMetadata, ogImageUrl } from '@/lib/seo'
import { MapExplorer } from '@/components/map/MapSection'
import { DOG_PARK_COUNT } from '@/lib/siteStats'
import { dogParkTable } from '@/lib/dogParkTable'

export const metadata = buildMetadata({
  title: 'מפת גינות כלבים',
  description:
    `מפה אינטראקטיבית של גינות כלבים בישראל: ${DOG_PARK_COUNT} גינות, סינון לפי עיר, ולחיצה אחת למצוא את הקרובה אליכם.`,
  path: '/map',
  image: ogImageUrl({ title: 'מפת גינות כלבים', subtitle: `${DOG_PARK_COUNT} גינות, עם ניווט`, tag: 'מפה' }),
})

export default function MapPage() {
  const t = dogParkTable()
  const cities = [...t.withPage.map((r) => ({ ...r, href: `/city/${r.slug}#parks` })), ...t.others]
    .sort((a, b) => b.count - a.count || a.city.localeCompare(b.city, 'he'))
  return (
    <main className="map-main">
      {/* האריחים של המפה מגיעים מהשרת הזה. React מעביר את התגית ל-head */}
      <link rel="preconnect" href="https://tile.openstreetmap.org" />
      <header className="map-head">
        <h1>מפת גינות כלבים בישראל</h1>
        <p>{DOG_PARK_COUNT} גינות. בוחרים עיר, או מחפשים לפי רחוב.</p>
      </header>

      <MapExplorer>
        <h2>בחרו עיר</h2>
        <ul>
          {cities.map((c) => (
            <li key={c.city}>
              <a href={c.href} data-city={c.city}>{c.city} <span>{c.count}<span className="kv-sr-only"> {c.count === 1 ? 'גינה' : 'גינות'}</span></span></a>
            </li>
          ))}
        </ul>
      </MapExplorer>

      <p className="map-foot">
        מעדיפים טבלה? <Link href="/dog-parks" prefetch={false} className="link">גינות כלבים לפי עיר</Link>. בכל עיר יש גם <Link href="/cities" prefetch={false} className="link">מדריך עם מרפאות ומקומות לטיול</Link>.
      </p>
    </main>
  )
}
