'use client'

import 'leaflet/dist/leaflet.css'
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'

/* חיפוש אירועי כלבת סביב יישוב, ומפה של כל האירועים.
   החישוב כולו בדפדפן: היישוב או המיקום שהמשתמש בוחר לא נשלחים לאתר. */

/** [תאריך או '', שנה, בעל חיים, מקום, קו רוחב, קו אורך] */
export type RabiesPoint = [string, number, string, string, number, number]
type Place = [string, number, number]

const KM = 20
const COLORS = { dog: '#b8431f', jackal: '#2a78d6', other: '#1b8f6b' }
const colorOf = (animal: string) => (animal === 'כלב' ? COLORS.dog : animal === 'תן' ? COLORS.jackal : COLORS.other)

const heDate = (iso: string) => iso.split('-').reverse().map((p) => String(Number(p))).join('.')
const distKm = (aLat: number, aLng: number, bLat: number, bLng: number) => Math.hypot((aLat - bLat) * 111, (aLng - bLng) * 94)
/** קרית/קריית, מקפים וגרשיים לא צריכים להפיל חיפוש. */
const norm = (s: string) => s.replace(/קריית/g, 'קרית').replace(/["'׳״`]/g, '').replace(/[-־–]/g, ' ').replace(/\s+/g, ' ').trim()

type Period = 'year' | 'current' | 'all'

export function RabiesExplorer({ points, since, year, firstYear, siteUrl, children }: { points: RabiesPoint[]; since: string; year: number; firstYear: number; siteUrl: string; children?: ReactNode }) {
  const [places, setPlaces] = useState<Place[]>([])
  const [query, setQuery] = useState('')
  const [spot, setSpot] = useState<{ name: string; lat: number; lng: number; mine?: boolean } | null>(null)
  const [msg, setMsg] = useState('')
  const [locating, setLocating] = useState(false)
  const [period, setPeriod] = useState<Period>('year')
  const [mapFailed, setMapFailed] = useState(false)
  const boxRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<import('leaflet').Map | null>(null)
  const LRef = useRef<typeof import('leaflet') | null>(null)
  const layerRef = useRef<import('leaflet').LayerGroup | null>(null)
  const ringRef = useRef<import('leaflet').LayerGroup | null>(null)
  const [mapReady, setMapReady] = useState(false)
  const loading = useRef<Promise<Place[]> | null>(null)

  const loadPlaces = useCallback(() => {
    if (!loading.current) {
      loading.current = fetch('/data/israel-places.json')
        .then((r) => (r.ok ? r.json() : []))
        .then((d: Place[]) => {
          setPlaces(d)
          return d
        })
        .catch(() => {
          loading.current = null
          return []
        })
    }
    return loading.current
  }, [])

  const search = useCallback(
    async (text: string) => {
      const q = norm(text)
      if (!q) {
        setMsg('כתבו שם של יישוב.')
        return
      }
      const list = await loadPlaces()
      if (!list.length) {
        setMsg('רשימת היישובים לא נטענה. נסו שוב בעוד רגע, או חפשו במפה ובטבלה.')
        return
      }
      const hit = list.find((p) => norm(p[0]) === q) ?? list.find((p) => norm(p[0]).startsWith(q)) ?? list.find((p) => norm(p[0]).includes(q))
      if (!hit) {
        setSpot(null)
        setMsg(`לא מצאנו יישוב בשם "${text.trim()}". נסו שם של יישוב סמוך.`)
        return
      }
      setMsg('')
      setQuery(hit[0])
      setSpot({ name: hit[0], lat: hit[1], lng: hit[2] })
    },
    [loadPlaces],
  )

  // קישור ששותף (?place=רעננה) או קישור מדף עיר (#place=רעננה)
  useEffect(() => {
    const open = (p: string | null) => {
      if (!p) return
      setQuery(p.slice(0, 40))
      void search(p.slice(0, 40)).then(() =>
        // אחרי שהדפדפן סיים את הגלילה שלו לראש הדף
        setTimeout(() => document.getElementById('near')?.scrollIntoView({ block: 'start', behavior: 'instant' }), 350),
      )
    }
    const fromHash = () => new URLSearchParams(window.location.hash.slice(1)).get('place')
    open(new URLSearchParams(window.location.search).get('place') ?? fromHash())
    const onHash = () => open(fromHash())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [search])

  function locate() {
    if (!navigator.geolocation) {
      setMsg('הדפדפן לא מאפשר לזהות מיקום. כתבו שם של יישוב.')
      return
    }
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false)
        setMsg('')
        setQuery('')
        setSpot({ name: 'המיקום שלכם', lat: pos.coords.latitude, lng: pos.coords.longitude, mine: true })
      },
      () => {
        setLocating(false)
        setMsg('לא קיבלנו את המיקום. אפשר לכתוב שם של יישוב.')
      },
      { timeout: 10000, maximumAge: 300000 },
    )
  }

  const near = useMemo(() => {
    if (!spot) return null
    const all = points.map((p) => ({ p, km: distKm(spot.lat, spot.lng, p[4], p[5]) })).filter((x) => x.km <= KM)
    return { recent: all.filter((x) => x.p[0] && x.p[0] >= since), total: all.length }
  }, [spot, points, since])

  // המפה נטענת רק כשמתקרבים אליה בגלילה
  useEffect(() => {
    const el = boxRef.current
    if (!el || mapRef.current) return
    let cancelled = false
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return
        io.disconnect()
        import('leaflet')
          .then((mod) => {
            if (cancelled || mapRef.current || !boxRef.current) return
            const L = (mod.default ?? mod) as typeof import('leaflet')
            LRef.current = L
            const map = L.map(boxRef.current, { scrollWheelZoom: false, preferCanvas: true }).setView([32.2, 35.1], 8)
            L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
              maxZoom: 16,
              attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">תורמי OpenStreetMap</a>',
            }).addTo(map)
            layerRef.current = L.layerGroup().addTo(map)
            ringRef.current = L.layerGroup().addTo(map)
            mapRef.current = map
            setMapReady(true)
          })
          .catch(() => setMapFailed(true))
      },
      { rootMargin: '300px' },
    )
    io.observe(el)
    return () => {
      cancelled = true
      io.disconnect()
      mapRef.current?.remove()
      mapRef.current = null
    }
  }, [])

  const shown = useMemo(
    () => points.filter((p) => (period === 'all' ? true : period === 'current' ? p[1] === year : p[0] && p[0] >= since)),
    [points, period, year, since],
  )

  useEffect(() => {
    const L = LRef.current
    const layer = layerRef.current
    if (!mapReady || !L || !layer) return
    layer.clearLayers()
    // מהישן לחדש, כדי שהחדשים יהיו למעלה
    for (let i = shown.length - 1; i >= 0; i--) {
      const [date, y, animal, place, lat, lng] = shown[i]
      const m = L.circleMarker([lat, lng], { radius: 7, color: '#fff', weight: 1.5, fillColor: colorOf(animal), fillOpacity: 0.92 })
      const wrap = document.createElement('div')
      wrap.dir = 'rtl'
      const t = document.createElement('strong')
      t.textContent = place || 'מקום לא צוין'
      t.style.cssText = 'display:block;font-size:16px;margin-bottom:2px'
      const s = document.createElement('span')
      s.textContent = `${animal || 'בעל חיים לא צוין'}, ${date ? heDate(date) : y}`
      s.style.cssText = 'font-size:15px'
      wrap.append(t, s)
      m.bindPopup(wrap)
      m.bindTooltip(`${place}: ${animal}, ${date ? heDate(date) : y}`, { direction: 'top' })
      layer.addLayer(m)
    }
  }, [shown, mapReady])

  useEffect(() => {
    const L = LRef.current
    const ring = ringRef.current
    const map = mapRef.current
    if (!mapReady || !L || !ring || !map) return
    ring.clearLayers()
    if (!spot) return
    const c = L.circle([spot.lat, spot.lng], { radius: KM * 1000, color: '#241a12', weight: 2, dashArray: '6 6', fill: false, interactive: false })
    ring.addLayer(c)
    map.fitBounds(c.getBounds(), { padding: [12, 12] })
  }, [spot, mapReady])

  const shareText = spot && near && !spot.mine
    ? `אירועי כלבת עד ${KM} ק"מ מ${spot.name}: ${near.recent.length === 0 ? 'לא נרשמו' : near.recent.length} ב-12 החודשים האחרונים. אפשר לבדוק כל יישוב: ${siteUrl}/rabies-map?place=${encodeURIComponent(spot.name)}&utm_source=whatsapp&utm_medium=share&utm_campaign=rabies-map`
    : ''

  return (
    <>
      <section id="near" aria-labelledby="near-h" className="rb-card">
        <h2 id="near-h" className="rb-h">יש אירועי כלבת ליד הבית שלכם?</h2>
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault()
            void search(query)
          }}
          className="rb-form"
        >
          <label htmlFor="rb-place" className="rb-label">שם היישוב</label>
          <div className="rb-row">
            <input
              id="rb-place"
              list="rb-places"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => void loadPlaces()}
              placeholder="למשל: רעננה"
              autoComplete="off"
              maxLength={40}
              className="rb-input"
            />
            <datalist id="rb-places">{places.map((p) => <option key={p[0]} value={p[0]} />)}</datalist>
            <button type="submit" className="btn btn-primary kv-press rb-btn">בדיקה</button>
          </div>
          <button type="button" onClick={locate} disabled={locating} className="rb-locate kv-press">
            {locating ? 'מחפשים את המיקום...' : 'או לפי המיקום שלי'}
          </button>
        </form>

        <div aria-live="polite">
          {msg && <p className="rb-msg">{msg}</p>}
          {spot && near && (
            <div className="rb-result">
              <p className="rb-big">
                {near.recent.length === 0
                  ? `לא נרשמו אירועי כלבת עד ${KM} ק"מ מ${spot.name} ב-12 החודשים האחרונים.`
                  : near.recent.length === 1
                    ? `אירוע כלבת אחד נרשם עד ${KM} ק"מ מ${spot.name} ב-12 החודשים האחרונים.`
                    : `${near.recent.length} אירועי כלבת נרשמו עד ${KM} ק"מ מ${spot.name} ב-12 החודשים האחרונים.`}
              </p>
              {near.recent.length > 0 && (
                <ul className="rb-list">
                  {near.recent.slice(0, 8).map(({ p, km }, i) => (
                    <li key={i}>
                      <span className="rb-dot" style={{ background: colorOf(p[2]) }} aria-hidden="true" />
                      <span><strong>{p[3] || 'מקום לא צוין'}</strong>, {p[2]}, {heDate(p[0])}</span>
                      <span className="rb-km">{km < 1 ? 'פחות מק"מ' : `${Math.round(km)} ק"מ`}</span>
                    </li>
                  ))}
                </ul>
              )}
              {near.recent.length > 8 && <p className="rb-note">ועוד {near.recent.length - 8}. כולם מסומנים על המפה.</p>}
              <p className="rb-note">
                {near.recent.length === 0
                  ? 'זה לא אומר שאין סיכון: לא כל בעל חיים חולה מתגלה, ומשרד הבריאות מתייחס לכל הארץ כאזור שיש בו כלבת. '
                  : ''}
                {near.total > near.recent.length ? `מאז ${firstYear} נרשמו באזור הזה ${near.total} אירועים. ` : ''}
                המרחק הוא בקו אווירי.
              </p>
              <div className="rb-actions">
                {shareText && (
                  <a className="btn btn-ghost kv-press" href={`https://wa.me/?text=${encodeURIComponent(shareText)}`} target="_blank" rel="noopener noreferrer">
                    שליחה בוואטסאפ<span className="kv-sr-only"> (נפתח בחלון חדש)</span>
                  </a>
                )}
                <a className="btn btn-ghost kv-press" href="/tools/vaccine-reminder">מתי החיסון הבא? תזכורת ליומן</a>
              </div>
            </div>
          )}
        </div>
      </section>

      {children}

      <section id="map" aria-labelledby="map-h" style={{ marginBottom: 32, scrollMarginTop: 80 }}>
        <h2 id="map-h" className="rb-h">מפת האירועים</h2>
        <div role="group" aria-label="תקופה" className="rb-chips">
          {([['year', '12 החודשים האחרונים'], ['current', `שנת ${year}`], ['all', `הכול מאז ${firstYear}`]] as [Period, string][]).map(([k, label]) => (
            <button key={k} type="button" aria-pressed={period === k} onClick={() => setPeriod(k)} className="rb-chip kv-press">{label}</button>
          ))}
        </div>
        <p className="rb-legend">
          <span><i style={{ background: COLORS.dog }} /> כלב</span>
          <span><i style={{ background: COLORS.jackal }} /> תן</span>
          <span><i style={{ background: COLORS.other }} /> בעל חיים אחר</span>
          <span className="rb-count" aria-live="polite">{shown.length} אירועים על המפה</span>
        </p>
        {mapFailed && <p className="rb-msg">המפה לא נטענה. כל האירועים של השנה מופיעים בטבלה שבהמשך.</p>}
        <div
          ref={boxRef}
          role="application"
          aria-label="מפת אירועי הכלבת. אירועי השנה מופיעים גם בטבלה שבהמשך העמוד."
          className="rb-map"
          style={{ display: mapFailed ? 'none' : 'block' }}
        />
        <p className="rb-note">לחיצה על נקודה מציגה את שם המקום, בעל החיים והתאריך.</p>
      </section>
    </>
  )
}
