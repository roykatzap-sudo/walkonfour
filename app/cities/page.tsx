import { CityFilter } from '@/components/city/CityFilter'
import { QuietLink as Link } from '@/components/shared/QuietLink'
import { buildMetadata, ogImageUrl } from '@/lib/seo'
import { FloatingShapes } from '@/components/fx/FloatingShapes'
import { allCityHubs } from '@/lib/cityHubs'
import { CITY_GUIDE_COUNT } from '@/lib/siteStats'
import { parkCountText } from '@/lib/cityCounts'
import { PageArt } from '@/components/shared/PageArt'
import { GroupAsk } from '@/components/shared/GroupAsk'

export const metadata = buildMetadata({
  title: 'מדריכי ערים לבעלי כלבים',
  description:
    `מדריכים לבעלי כלבים ב-${CITY_GUIDE_COUNT} ערים בישראל: גינות כלבים עם ניווט, וטרינרים ומסלולי טיול. בחרו את העיר שלכם.`,
  path: '/cities',
  image: ogImageUrl({ title: 'מדריכי ערים לבעלי כלבים', subtitle: `גינות, וטרינרים ומסלולים ב-${CITY_GUIDE_COUNT} ערים`, tag: 'ערים' }),
})

export default function CitiesPage() {
  const hubs = allCityHubs()
  return (
    <main className="page" style={{ maxWidth: 1000 }}>
      <div
        style={{
          position: 'relative',
          overflow: 'hidden',
          borderRadius: 28,
          padding: '34px 28px',
          marginBottom: 28,
          background:
            'radial-gradient(560px 280px at 50% 0%, rgba(232,200,135,.22), transparent 70%), linear-gradient(160deg, #fdf6e9, #fbf7ef)',
          border: '1px solid rgba(201,154,91,.14)',
          boxShadow: 'var(--shadow-sm)',
        }}
      >
        <FloatingShapes />
        <div style={{ position: 'relative', zIndex: 2 }}>
          <PageArt name="01-road-trip" />
          <span className="section-tag">מדריכי ערים</span>
          <h1 className="page-title" style={{ fontSize: 44 }}>
            כלבים בעיר שלכם
          </h1>
          <p className="page-sub" style={{ maxWidth: 600, fontSize: 17.5, color: '#5b4d3c', lineHeight: 1.7 }}>
            גינות כלבים עם ניווט, וטרינרים ומסלולי טיול באזור. בחרו עיר, או ראו <Link href="/dog-parks" className="link">טבלה של כל הגינות לפי עיר</Link>.
          </p>
        </div>
      </div>

      {/* dangerouslySetInnerHTML - חובה: string child רגיל ב-<style> עם גרשיים
          נכתב בצד השרת כ-&#x27; ולא מפוענח בתוך style => hydration mismatch */}
      <style dangerouslySetInnerHTML={{ __html: `
        .city-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(230px, 100%), 1fr)); gap: 14px; }
        .city-card {
          position: relative;
          padding: 20px 22px;
          text-decoration: none;
          color: var(--ink);
          overflow: hidden;
          transition: transform .28s cubic-bezier(.2,.8,.2,1), box-shadow .28s cubic-bezier(.2,.8,.2,1), border-color .28s;
        }
        .city-card::before {
          content: '';
          position: absolute;
          inset-block-start: 0;
          inset-inline: 0;
          height: 3px;
          background: linear-gradient(90deg, rgba(201,154,91,.85), rgba(232,200,135,.55));
          transform: scaleX(0);
          transform-origin: inline-end;
          transition: transform .3s cubic-bezier(.2,.8,.2,1);
        }
        .city-card:focus-visible {
          transform: translateY(-4px);
          box-shadow: 0 16px 34px rgba(201,154,91,.22);
          border-color: rgba(201,154,91,.5);
        } @media (hover: hover) and (pointer: fine) { .city-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 16px 34px rgba(201,154,91,.22);
          border-color: rgba(201,154,91,.5);
        } }
        .city-card:focus-visible::before { transform: scaleX(1); } @media (hover: hover) and (pointer: fine) { .city-card:hover::before { transform: scaleX(1); } }
        .city-card .city-name { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
        .city-card .city-go {
          color: var(--brand);
          font-weight: 900;
          opacity: 0;
          transform: translateX(6px);
          transition: opacity .28s, transform .28s;
        }
        .city-card:focus-visible .city-go { opacity: 1; transform: translateX(0); } @media (hover: hover) and (pointer: fine) { .city-card:hover .city-go { opacity: 1; transform: translateX(0); } }
        @media (prefers-reduced-motion: reduce) {
          .city-card, .city-card::before, .city-card .city-go { transition: none; }
          .city-card:focus-visible { transform: none; } @media (hover: hover) and (pointer: fine) { .city-card:hover { transform: none; } }
        }
      ` }} />
      {/* קיצור דרך: מי שרוצה פשוט את הגינה הקרובה */}
      <Link
        href="/near-me"
        className="kv-press"
        style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14, flexWrap: 'wrap', textDecoration: 'none',
          margin: '0 0 22px', padding: '16px 22px', borderRadius: 18, background: '#241a12', color: '#fff',
        }}
      >
        <span>
          <strong style={{ display: 'block', fontSize: 19, fontWeight: 900 }}>הגינה הקרובה אליי</strong>
          <span style={{ fontSize: 15.5, color: 'rgba(255,255,255,.88)' }}>לפי המיקום שלכם, עם מרחק וניווט</span>
        </span>
        <span style={{ fontWeight: 800, fontSize: 16, color: '#f0d49a', whiteSpace: 'nowrap' }}>למציאת גינה ←</span>
      </Link>

      <CityFilter total={hubs.length} />
      <div className="city-grid">
        {hubs.map((h) => (
          <Link
            key={h.community.slug}
            href={`/city/${h.community.slug}`}
            className="card city-card"
            data-name={h.community.name}
          >
            <div className="city-name" style={{ marginBottom: 10 }}>
              <span style={{ fontSize: 22, fontWeight: 900 }}>{h.community.name}</span>
              <span className="city-go" aria-hidden="true">←</span>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, fontSize: 15, color: '#5b4d3c' }}>
              {h.parks.length > 0 && (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, background: 'rgba(201,154,91,.1)', borderRadius: 999, padding: '4px 11px', fontWeight: 700 }}>
                  {parkCountText(h)}
                </span>
              )}
              {h.vets.length > 0 && (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, background: 'rgba(70,130,190,.1)', borderRadius: 999, padding: '4px 11px', fontWeight: 700 }}>
                  {h.vets.length === 1 ? 'וטרינר אחד' : `${h.vets.length} וטרינרים`}
                </span>
              )}
              {h.walks.length > 0 && (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, background: 'rgba(90,140,80,.1)', borderRadius: 999, padding: '4px 11px', fontWeight: 700 }}>
                  {h.walks.length === 1 ? 'מקום אחד לטיול' : `${h.walks.length} מקומות לטיול`}
                </span>
              )}
            </div>
          </Link>
        ))}
      </div>
      <GroupAsk q="מה חסר לכלבים בעיר שלכם? צל, ברזייה, גינה?" src="cities" cta="לכתוב בקבוצת הפייסבוק" />
    </main>
  )
}
