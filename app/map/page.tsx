import Link from 'next/link'
import { buildMetadata, ogImageUrl } from '@/lib/seo'
import { MapSection } from '@/components/map/MapSection'
import { DOG_PARK_COUNT } from '@/lib/siteStats'
import { PageArt } from '@/components/shared/PageArt'

export const metadata = buildMetadata({
  title: 'מפת גינות כלבים',
  description:
    `מפה אינטראקטיבית של גינות כלבים בישראל: ${DOG_PARK_COUNT} גינות, סינון לפי עיר, ולחיצה אחת למצוא את הקרובה אליכם.`,
  path: '/map',
  image: ogImageUrl({ title: 'מפת גינות כלבים', subtitle: `${DOG_PARK_COUNT} גינות, עם ניווט`, tag: 'מפה' }),
})

export default function MapPage() {
  return (
    <main style={{ paddingTop: 92 }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px', textAlign: 'center' }}>
        <div className="page-art-center"><PageArt name="02-park-finder" /></div>
        <span className="section-tag">המפה החיה</span>
        <h1 className="page-title" style={{ marginTop: 12 }}>גינות הכלבים על מפה אחת</h1>
        <p className="page-sub" style={{ marginBottom: 20 }}>
          {DOG_PARK_COUNT} גינות כלבים בכל הארץ. סננו לפי עיר או לחצו על "גינות לידי" כדי לראות את הקרובות אליכם.
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center', marginBottom: 28 }}>
          <Link href="/dog-parks" className="btn btn-ghost">רשימה לפי עיר</Link>
          <Link href="/cities" className="btn btn-ghost">למדריכי הערים</Link>
        </div>
      </div>

      <MapSection showHeader={false} />
    </main>
  )
}
