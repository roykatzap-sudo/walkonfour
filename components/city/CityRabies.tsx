import { QuietLink as Link } from '@/components/shared/QuietLink'
import { eventsNear, getRabiesEvents, isInCity, yearAgo } from '@/lib/rabies'

const KM = 20
const heDate = (iso: string) => iso.split('-').reverse().map((x) => String(Number(x))).join('.')

/** אירועי כלבת סביב העיר ב-12 החודשים האחרונים, לפי מאגר משרד החקלאות. */
export async function CityRabies({ city, lat, lng }: { city: string; lat: number; lng: number }) {
  const since = yearAgo()
  const near = eventsNear(await getRabiesEvents(), lat, lng, KM).filter((e) => e.date && e.date >= since)
  const inside = near.filter((e) => isInCity(e, city)).length
  const last = near[0]
  return (
    <section id="rabies" style={{ marginTop: 48, scrollMarginTop: 96, background: '#fff', border: '1px solid rgba(201,154,91,.35)', borderRadius: 18, padding: '20px 22px' }}>
      <h2 style={{ fontSize: 22, fontWeight: 900, color: 'var(--ink)', margin: '0 0 8px', lineHeight: 1.35 }}>אירועי כלבת ליד {city}</h2>
      <p style={{ margin: '0 0 8px', fontSize: 17, lineHeight: 1.8, color: '#3d342a' }}>
        {near.length === 0 ? (
          <>ב-12 החודשים האחרונים לא נרשמו אירועי כלבת עד {KM} ק&quot;מ ממרכז {city}. זה לא אומר שאין סיכון: לא כל בעל חיים חולה מתגלה.</>
        ) : (
          <>
            ב-12 החודשים האחרונים {near.length === 1 ? 'נרשם אירוע כלבת אחד' : `נרשמו ${near.length} אירועי כלבת`} עד {KM} ק&quot;מ ממרכז {city}
            {near.length > 1 && inside > 0 ? (inside === 1 ? ', אחד מהם בעיר עצמה' : `, ${inside} מהם בעיר עצמה`) : ''}.
            {' '}{near.length === 1 ? 'זה היה' : 'האחרון'}: {last.animal}{last.place ? ` ב${last.place}` : ''}, {heDate(last.date)}.
          </>
        )}
        {' '}ודאו שחיסון הכלבת של הכלב בתוקף.
      </p>
      <p style={{ margin: 0, fontSize: 15.5, lineHeight: 1.7, color: '#5b4d3c' }}>
        <Link href={`/rabies-map#place=${encodeURIComponent(city)}`} className="link" style={{ fontWeight: 800 }}>מפת הכלבת והסביבה של {city}</Link>. מקור: מאגר משרד החקלאות וביטחון המזון.
      </p>
    </section>
  )
}
