'use client'

import { OSM_TILES, OSM_CREDIT } from '@/lib/mapTiles'
import 'leaflet/dist/leaflet.css'
import 'leaflet.markercluster/dist/MarkerCluster.css'
import 'leaflet.markercluster/dist/MarkerCluster.Default.css'
import { useEffect, useRef, useState } from 'react'
import type * as L from 'leaflet'
import type { DogPark } from '@/types'
import { fallbackParks, fetchParksFromOSM, MAP_CITIES, withCities } from '@/lib/dogParks'
import { bakedParks } from '@/lib/dogParksBaked'
import { allDogParks, withManual } from '@/lib/dogParksAll'
import { mainId, ownParkPath } from '@/lib/parkPaths'
import { rememberPlace, takePlace } from '@/lib/backPlace'
import { trackGroupClick } from '@/components/shared/GroupLink'
import { FB_GROUP_URL } from '@/lib/social'

/** מקודד תווים מסוכנים כדי למנוע שבירת HTML / XSS בתוכן הפופאפ. */
function escapeHtml(text: string | number | null | undefined): string {
  if (text === null || text === undefined) return ''
  const map: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }
  return String(text).replace(/[&<>"']/g, (char) => map[char])
}

/** מחזיר URL רק אם הוא בפרוטוקול בטוח (http/https), אחרת null. */
function safeUrl(url: string | null | undefined): string | null {
  if (!url) return null
  return /^https?:\/\//i.test(url) ? url : null
}

const cityNames = (parks: DogPark[]): string[] =>
  Array.from(new Set(parks.map((p) => p.city?.trim()).filter((c): c is string => !!c))).sort((a, b) => a.localeCompare(b, 'he'))

/** לרוב הגינות במאגר אין שם משלהן, ואז "מי מכיר את גינת כלבים" לא נשמע טבעי. */
function askAbout(park: DogPark): { title: string; question: string } {
  const name = park.name?.trim()
  const generic = !name || /^(גינת|גן|פארק|גינה ל)\s?(ה)?כלבים$/.test(name)
  const inCity = park.city ? ` ב${park.city}` : ''
  const what = generic ? `גינת הכלבים${inCity}` : `${name}${park.city && !name.includes(park.city) ? inCity : ''}`
  return {
    title: generic ? 'מי עוד מטייל בגינה הזאת?' : `מי עוד מטייל ב${name}?`,
    question: `מי מכיר את ${what}? באיזו שעה הכי נעים להגיע, ויש שם צל ומים?`,
  }
}

/** עמוד הגינה, רק לגינות שבמאגר. גינה חדשה שהגיעה עכשיו מ-Overpass עוד לא קיבלה עמוד. */
function parkPagePath(id: number): string | null {
  const main = allDogParks.find((p) => p.id === mainId(id))
  return main ? ownParkPath(main) : null
}

export function DogParksMap() {
  const mapEl = useRef<HTMLDivElement>(null)
  const mapRef = useRef<L.Map | null>(null)
  const LRef = useRef<typeof L | null>(null)
  const clusterRef = useRef<any>(null) // L.MarkerClusterGroup
  const userMarkerRef = useRef<L.Marker | null>(null)
  const userPosRef = useRef<{ lat: number; lng: number } | null>(null)
  const allParks = useRef<DogPark[]>([])
  const approvedMarkersRef = useRef<L.Marker[]>([])
  const reportModeRef = useRef(false)
  const openPopupRef = useRef<L.Popup | null>(null)

  const [search, setSearch] = useState('')
  const [city, setCity] = useState('all')
  const [nearMe, setNearMe] = useState(false) // האם להציג רק גינות בקרבה
  const [locating, setLocating] = useState(false)
  const [locErr, setLocErr] = useState('')
  const [mapReady, setMapReady] = useState(false)
  const [count, setCount] = useState(0)
  const [allCities, setAllCities] = useState<string[]>([])
  // דיווח על גינה חסרה
  const [reportMode, setReportMode] = useState(false)
  const [reportPoint, setReportPoint] = useState<{ lat: number; lng: number } | null>(null)
  const [rName, setRName] = useState('')
  const [rNote, setRNote] = useState('')
  const [rState, setRState] = useState<'idle' | 'sending' | 'done' | 'err' | 'noconfig'>('idle')
  const [notif, setNotif] = useState('')
  const [notifShow, setNotifShow] = useState(false)
  const notifTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  function showNotif(msg: string) {
    setNotif(msg)
    setNotifShow(true)
    if (notifTimer.current) clearTimeout(notifTimer.current)
    notifTimer.current = setTimeout(() => setNotifShow(false), 3500)
  }

  function icon(L: typeof import('leaflet'), sel: boolean) {
    const bg = sel ? '#e8c887' : 'rgba(42,32,24,0.92)'
    const sh = sel ? '0 0 20px rgba(232,200,135,0.6)' : '0 4px 14px rgba(232,200,135,0.25)'
    const size = sel ? 38 : 32
    return L.divIcon({
      className: '',
      html: `<div style="width:${size}px;height:${size}px;background:${bg};border:2px solid #e8c887;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:${sel ? 17 : 14}px;box-shadow:${sh};cursor:pointer;transition:background-color .2s, border-color .2s, color .2s, box-shadow .2s, transform .2s, opacity .2s" aria-hidden="true">🐕</div>`,
      iconSize: [size, size],
      iconAnchor: [size / 2, size / 2],
    })
  }

  function openPark(park: DogPark) {
    const L = LRef.current!
    const map = mapRef.current!
    const cluster = clusterRef.current
    if (cluster) {
      cluster.eachLayer((m: any) => { if (m.setIcon) m.setIcon(icon(L, m.pid === park.id)) })
    }
    const parkName = escapeHtml(park.name ?? 'גינת כלבים')
    const cityTxt = park.city ? escapeHtml(park.city) : 'ישראל'
    const openingHours = park.opening_hours ? escapeHtml(park.opening_hours) : null
    const surface = park.surface ? escapeHtml(park.surface) : null
    const navUrl = `https://www.google.com/maps/dir/?api=1&destination=${park.lat},${park.lng}`
    const websiteUrl = safeUrl(park.website)
    const websiteRow = websiteUrl
      ? `<div class="pp-row"><a href="${escapeHtml(websiteUrl)}" target="_blank" rel="noopener noreferrer" style="color:#e8c887;font-size:13px">🔗 אתר רשמי</a></div>`
      : ''
    const hoursRow = openingHours
      ? `<div class="pp-row"><span>🕐</span><span>${openingHours}</span></div>`
      : ''
    const surfaceRow = surface
      ? `<div class="pp-row"><span>🌿</span><span>משטח: ${surface}</span></div>`
      : ''
    const detailRows = `${hoursRow}${surfaceRow}${websiteRow}`
    const body = detailRows ? `<hr class="pp-divider">${detailRows}` : ''

    const pagePath = parkPagePath(park.id)
    const ask = askAbout(park)
    // נשאר ריק (ולא תופס מקום) עד שמתברר שיש דירוגים.
    const ratingPlaceholder = `<div class="pp-rating" data-park="${escapeHtml(String(park.id))}"></div>`
    // אלמנט ולא מחרוזת: ב-update() של Leaflet מחרוזת נבנית מחדש, והכפתורים מאבדים את הפעולה שלהם.
    const content = document.createElement('div')
    content.innerHTML = `
        <div class="pp">
          <div class="pp-top">
            <div>
              <div class="pp-name">${parkName}</div>
              <div class="pp-city">${cityTxt}</div>
            </div>
          </div>
          ${ratingPlaceholder}
          ${body}
          <div class="pp-actions">
            <a class="pp-btn pp-btn-ghost pp-nav" href="${escapeHtml(navUrl)}" target="_blank" rel="noopener noreferrer">ניווט לגינה<span class="kv-sr-only"> (נפתח בחלון חדש)</span></a>
            ${pagePath ? `<a class="pp-btn pp-btn-ghost pp-nav pp-page" href="${escapeHtml(pagePath)}">לעמוד הגינה</a>` : ''}
          </div>
          <div class="pp-join">
            <div class="pp-join-top">
              <div>
                <div class="pp-join-h">${escapeHtml(ask.title)}</div>
                <div class="pp-join-p">שאלו בקבוצת הפייסבוק מתי נעים להגיע ואם יש צל.</div>
              </div>
              <picture><source media="(prefers-reduced-motion: reduce)" srcset="/art/park-pals-still.svg"><img src="/art/park-pals.svg" width="84" height="70" alt=""></picture>
            </div>
            <a class="pp-btn pp-fb" data-group-src="map-park" href="${FB_GROUP_URL}" target="_blank" rel="noopener noreferrer">לקבוצת הפייסבוק<span class="kv-sr-only"> (נפתח בחלון חדש)</span></a>
            <button type="button" class="pp-copy">להעתיק שאלה מוכנה</button>
            <div class="pp-copied" role="status"></div>
          </div>
        </div>
      `
    const popup = L.popup({ className: 'dp', closeButton: true, maxWidth: 280, autoPan: false })
      .setLatLng([park.lat, park.lng])
      .setContent(content)
    openPopupRef.current = popup
    popup.openOn(map)
    // ממרכזים את החלון ולא את הסמן, כדי שכולו ייראה גם במסך של טלפון. סרגלי המפה
    // מוסתרים בטלפון כל עוד החלון פתוח (ראו map-popup-open).
    const box = popup.getElement()
    const center = () => {
      const target = map.project([park.lat, park.lng], 15).subtract([0, (box?.offsetHeight ?? 0) / 2])
      return map.unproject(target, 15)
    }
    map.flyTo(center(), 15, { duration: 0.7 })
    const wrap = mapEl.current?.parentElement
    wrap?.classList.add('map-popup-open')
    popup.on('remove', () => {
      // מעבר ישיר מגינה לגינה: החלון החדש כבר רשום כפתוח, ולא מחזירים את הסרגלים.
      if (openPopupRef.current === popup) wrap?.classList.remove('map-popup-open')
    })
    box?.querySelector('.pp-page')?.addEventListener('click', () => rememberPlace(park.id))
    box?.querySelector('.pp-fb')?.addEventListener('click', () => trackGroupClick('map-park'))
    box?.querySelector('.pp-copy')?.addEventListener('click', async () => {
      const out = box.querySelector('.pp-copied')
      if (!out) return
      try {
        // יש דפדפנים שבהם הבקשה נתקעת בלי תשובה, ואז הכפתור נראה שבור.
        await Promise.race([
          navigator.clipboard.writeText(ask.question),
          new Promise((_, no) => window.setTimeout(() => no(new Error('timeout')), 1200)),
        ])
        out.textContent = 'השאלה הועתקה. נשאר להדביק אותה בקבוצה.'
      } catch {
        // הדפדפן חסם העתקה: מציגים את השאלה כדי שאפשר יהיה לסמן אותה ביד.
        out.textContent = ask.question
      }
      // ההודעה באה במקום שורת ההסבר, כדי שהחלון לא יגבה מעבר למפה בטלפון.
      box.querySelector('.pp-join-p')?.remove()
      popup.update()
      if (map.getZoom() === 15) map.panTo(center())
    })
    // טעינת הדירוג async ועדכון ה-placeholder
    void fetchAndFillRating(park.id)
  }

  /** טעינה async של הדירוג ועדכון ה-popup הפתוח. */
  async function fetchAndFillRating(parkId: number) {
    try {
      const res = await fetch(`/api/community/ratings?park_key=${encodeURIComponent(String(parkId))}`)
      const data = await res.json()
      const el = document.querySelector(`.pp-rating[data-park="${parkId}"]`) as HTMLDivElement | null
      if (!el || !data.ok) return
      const s = data.summary as { avg: number; count: number }
      // אין דירוגים: לא מזמינים לדרג, כי הדירוג נמצא באזור שעדיין סגור.
      if (s.count === 0) { el.remove(); return }
      const full = Math.floor(s.avg)
      const half = s.avg - full >= 0.5
      let stars = ''
      for (let i = 0; i < 5; i++) {
        if (i < full) stars += '★'
        else if (i === full && half) stars += '⯨'
        else stars += '☆'
      }
      el.innerHTML = `<span class="pp-rating-stars" style="color:#e8c887;font-size:15px">${stars}</span>
        <span class="pp-rating-text" style="font-size:12px;color:rgba(255,255,255,.75)">${s.avg.toFixed(1)} · ${s.count} ${s.count === 1 ? 'דירוג' : 'דירוגים'}</span>`
    } catch {/* silent */}
  }

  function render(parks: DogPark[]) {
    const L = LRef.current!
    const cluster = clusterRef.current
    if (!cluster) return
    cluster.clearLayers()
    const batch: L.Marker[] = []
    parks.forEach((p) => {
      const m = L.marker([p.lat, p.lng], { icon: icon(L, false), title: [p.name || 'גינת כלבים', p.city].filter(Boolean).join(', ') })
      ;(m as any).pid = p.id
      m.on('click', () => openPark(p))
      batch.push(m)
    })
    cluster.addLayers(batch)
    setCount(parks.length)
  }

  // init map once
  useEffect(() => {
    let cancelled = false
    import('leaflet')
      .then(async (mod) => {
        const L = (mod.default ?? mod) as typeof import('leaflet')
        if (cancelled || mapRef.current || !mapEl.current) return
        LRef.current = L
        const map = L.map(mapEl.current, { center: [32.05, 34.85], zoom: 8, zoomControl: false })
        mapRef.current = map
        L.tileLayer(OSM_TILES, { attribution: OSM_CREDIT, maxZoom: 19 }).addTo(map)
        L.control.zoom({ position: 'bottomright' }).addTo(map)

        // קלאסטרינג: גינות מתקבצות לעיגולים זהובים עם מספרים ב-zoom רחב,
        // נפרסות לסמלים בודדים ב-zoom קרוב. פותר את "המפה מפוצצת" עם מאות גינות.
        await import('leaflet.markercluster')
        clusterRef.current = (L as any).markerClusterGroup({
          showCoverageOnHover: false,
          spiderfyOnMaxZoom: true,
          disableClusteringAtZoom: 15,
          maxClusterRadius: 55,
          iconCreateFunction: (cluster: any) => {
            const n = cluster.getChildCount()
            const size = n < 10 ? 38 : n < 50 ? 46 : 56
            return L.divIcon({
              className: '',
              html: `<div style="width:${size}px;height:${size}px;background:radial-gradient(circle at 30% 30%,#f0d199,#c99a5b);border:3px solid #fff;border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#2a2018;font-weight:900;font-size:${n<10?15:n<100?14:13}px;box-shadow:0 6px 18px rgba(201,154,91,.55);cursor:pointer">${n}<span style="font-size:9px;font-weight:600;opacity:.75;line-height:1">גינות</span></div>`,
              iconSize: [size, size],
              iconAnchor: [size / 2, size / 2],
            })
          },
        })
        map.addLayer(clusterRef.current)

        setMapReady(true)

        // מצב דיווח: לחיצה על המפה לוכדת את המיקום של הגינה החסרה
        map.on('click', (e: { latlng: { lat: number; lng: number } }) => {
          if (!reportModeRef.current) return
          reportModeRef.current = false
          setReportMode(false)
          setReportPoint({ lat: e.latlng.lat, lng: e.latlng.lng })
          setRName('')
          setRNote('')
          setRState('idle')
        })

        // טוענים מיד את הדאטה הסטטי (מאות גינות, אמין תמיד),
        // ואז מנסים לרענן מ-Overpass ברקע. לא מחליפים אם Overpass
        // מחזיר פחות (כדי שכשל/מענה חלקי לא יקטין את המפה).
        allParks.current = withCities(allDogParks)
        setAllCities(cityNames(allParks.current))
        render(allParks.current)
        // חזרה מעמוד גינה בכפתור "אחורה": פותחים את אותה גינה במקום להתחיל מכל הארץ
        const backTo = takePlace()
        const backPark = backTo ? allParks.current.find((p) => p.id === backTo) : undefined
        if (backPark) openPark(backPark)
        showNotif(`${allDogParks.length} גינות כלבים בכל הארץ 🐕`)
        fetchParksFromOSM()
          .then((parks) => {
            if (cancelled || parks.length < bakedParks.length * 0.8) return
            allParks.current = withCities(withManual(parks))
            setAllCities(cityNames(allParks.current))
            render(allParks.current)
            showNotif(`עודכנו ${parks.length} גינות מ-OpenStreetMap 🐕`)
          })
          .catch(() => {
            /* Overpass לא זמין - נשארים עם הדאטה הסטטי */
          })
      })
      .catch((error) => {
        if (cancelled) return
        console.error('Leaflet import failed:', error)
        showNotif('שגיאה בטעינת המפה - אנא רעננו את העמוד')
      })
    return () => {
      cancelled = true
      mapRef.current?.remove()
      mapRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // apply filters
  useEffect(() => {
    if (!mapRef.current || !allParks.current.length) return
    const L = LRef.current!
    // אם במצב "לידי" - חישוב מרחק וקיצוץ ל-25 הקרובות ביותר
    let filtered = allParks.current.filter((p) => {
      const s = !search || p.name?.includes(search) || p.city?.includes(search)
      // התאמת תת-מחרוזת ולא שוויון מדויק: בדאטה יש "תל אביב-יפו" מול ערך
      // הסינון "תל אביב", ושוויון מדויק הפיל 85 מתוך 86 הגינות בעיר.
      const c = city === 'all' || (p.city?.includes(city) ?? false)
      return s && c
    })
    if (nearMe && userPosRef.current) {
      const u = userPosRef.current
      const withDist = filtered.map((p) => {
        const dx = (p.lat - u.lat) * 111
        const dy = (p.lng - u.lng) * 94
        return { p, d: Math.hypot(dx, dy) }
      }).sort((a, b) => a.d - b.d).slice(0, 25)
      filtered = withDist.map((x) => x.p)
    }
    render(filtered)
    if (filtered.length > 0 && filtered.length < allParks.current.length) {
      const b = L.latLngBounds(filtered.map((p) => [p.lat, p.lng] as [number, number]))
      mapRef.current.flyToBounds(b, { padding: [60, 60], duration: 0.7, maxZoom: 14 })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, city, nearMe])

  // "גינות לידי" - מבקש מיקום ומסנן ל-25 הקרובות. במובייל זה הדרך הראשית להשתמש במפה.
  function findNearMe() {
    if (!navigator.geolocation) { setLocErr('הדפדפן לא תומך באיתור מיקום'); return }
    setLocating(true); setLocErr('')
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const L = LRef.current
        const map = mapRef.current
        if (!L || !map) return
        userPosRef.current = { lat: pos.coords.latitude, lng: pos.coords.longitude }
        // סמן מיקום המשתמש
        if (userMarkerRef.current) userMarkerRef.current.remove()
        userMarkerRef.current = L.marker([pos.coords.latitude, pos.coords.longitude], {
          icon: L.divIcon({
            className: '',
            html: `<div style="width:18px;height:18px;background:#4a90e2;border:3px solid #fff;border-radius:50%;box-shadow:0 0 0 6px rgba(74,144,226,.25),0 2px 8px rgba(0,0,0,.3)"></div>`,
            iconSize: [18, 18],
            iconAnchor: [9, 9],
          }),
        }).addTo(map)
        setNearMe(true)
        setLocating(false)
      },
      (err) => {
        setLocErr(err.code === 1 ? 'נא לאשר הרשאת מיקום בדפדפן' : 'לא הצלחתי לאתר אתכם')
        setLocating(false)
      },
      { timeout: 10000, maximumAge: 60000 },
    )
  }


  // שכבת גינות מאושרות מדיווחי משתמשים
  useEffect(() => {
    const L = LRef.current
    const map = mapRef.current
    if (!L || !map || !mapReady) return
    let cancelled = false
    fetch('/api/park-reports')
      .then((r) => r.json())
      .then((data) => {
        if (cancelled || !Array.isArray(data.parks)) return
        approvedMarkersRef.current.forEach((m) => m.remove())
        approvedMarkersRef.current = []
        data.parks.forEach((p: { name: string; city: string | null; note: string | null; coord: [number, number] }) => {
          const m = L.marker(p.coord, {
            icon: L.divIcon({
              className: '',
              html: `<div style="width:32px;height:32px;background:#a97c46;border:2px solid #fff;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:15px;box-shadow:0 3px 10px rgba(0,0,0,.35);cursor:pointer">🐕</div>`,
              iconSize: [32, 32],
              iconAnchor: [16, 16],
            }),
          }).addTo(map)
          m.bindPopup(
            `<div class="pp"><div class="pp-top"><div class="pp-ico">🐕</div><div><div class="pp-name">${escapeHtml(p.name)}</div><div class="pp-city">📍 ${escapeHtml(p.city ?? 'ישראל')} · נוסף ע״י הקהילה</div></div></div></div>`,
            { className: 'dp', maxWidth: 240 }
          )
          approvedMarkersRef.current.push(m)
        })
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [mapReady])

  // שליחת דיווח על גינה חסרה
  async function submitReport() {
    if (!reportPoint || rName.trim().length < 2 || rState === 'sending') return
    setRState('sending')
    try {
      const res = await fetch('/api/park-reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: rName.trim(), note: rNote.trim() || null, lat: reportPoint.lat, lng: reportPoint.lng }),
      })
      const data = await res.json()
      if (data.ok) setRState('done')
      else if (data.configured === false) setRState('noconfig')
      else setRState('err')
    } catch {
      setRState('err')
    }
  }

  function startReport() {
    reportModeRef.current = true
    setReportMode(true)
    setReportPoint(null)
    showNotif('לחצו על המפה במקום שבו נמצאת הגינה החסרה 📍')
  }

  function locateMe() {
    // אם כבר במצב "לידי" - מבטל
    if (nearMe) {
      setNearMe(false)
      userMarkerRef.current?.remove(); userMarkerRef.current = null
      userPosRef.current = null
      mapRef.current?.flyTo([32.05, 34.85], 8, { duration: 0.7 })
      showNotif('מציג את כל הגינות בארץ 🐕')
      return
    }
    if (!navigator.geolocation) {
      showNotif('הדפדפן לא תומך באיתור מיקום')
      return
    }
    // אזהרה אם לא HTTPS (geolocation דורש secure context)
    if (typeof window !== 'undefined' && window.location.protocol !== 'https:' && window.location.hostname !== 'localhost') {
      showNotif('איתור מיקום דורש HTTPS - פתחו את האתר ב-https://')
      return
    }
    showNotif('מאתר מיקום...')
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude: lat, longitude: lng } = pos.coords
        // נשמרים מערך מטורף מ-GPS שגוי: אם המיקום לא בישראל בכלל - מציגים הכל
        const inIsrael = lat > 29 && lat < 33.5 && lng > 34 && lng < 36
        const L = LRef.current!
        const map = mapRef.current!
        userMarkerRef.current?.remove()
        userMarkerRef.current = L.marker([lat, lng], {
          icon: L.divIcon({ className: '', html: '<div class="user-loc"></div>', iconSize: [20, 20], iconAnchor: [10, 10] }),
        }).addTo(map)
        userPosRef.current = { lat, lng }
        if (!inIsrael) {
          // לא בארץ → מקרבים לסמן המשתמש אבל לא מסננים (25 הקרובות יהיו במרחק אלפי ק"מ)
          map.flyTo([lat, lng], 10, { duration: 0.7 })
          showNotif('המיקום שלכם לא בישראל - מציגים את כל הגינות בארץ 🇮🇱')
          return
        }
        // מצב "near me" - הסינון יקרה אוטומטית ב-effect; הוא גם יזיז את ה-bounds
        setNearMe(true)
        const pool = allParks.current.length ? allParks.current : fallbackParks
        const near = pool.reduce((a, b) =>
          Math.hypot(a.lat - lat, a.lng - lng) < Math.hypot(b.lat - lat, b.lng - lng) ? a : b
        )
        const dist = (Math.hypot(near.lat - lat, near.lng - lng) * 111).toFixed(1)
        showNotif(`25 גינות הקרובות אליכם · הכי קרובה: ${near.name} (${dist} ק״מ) 🐕`)
      },
      (err) => {
        // הודעות שגיאה ספציפיות לפי קוד (1=PERMISSION_DENIED, 2=POSITION_UNAVAILABLE, 3=TIMEOUT)
        if (err.code === 1) showNotif('הרשאת מיקום נדחתה. אפשרו בדפדפן: 🔒 ליד הכתובת ← מיקום')
        else if (err.code === 3) showNotif('איתור המיקום ארך יותר מדי. נסו שוב במקום פתוח')
        else showNotif('לא ניתן לאתר מיקום כרגע. בדקו ש-GPS פעיל ונסו שוב')
      },
      { timeout: 12000, maximumAge: 60000, enableHighAccuracy: false },
    )
  }

  return (
    <div className="map-wrap">
      <div
        ref={mapEl}
        role="application"
        aria-label="מפת גינות כלבים בישראל"
        style={{ width: '100%', height: '100%' }}
      />

      <div className="map-controls">
        <input
          className="map-search"
          type="search"
          aria-label="חיפוש גינת כלבים לפי עיר, שם או רחוב"
          placeholder="🔍 חפש עיר, גינה, רחוב..."
          value={search}
          onChange={(e) => setSearch(e.target.value.trim())}
        />
        <select
          className="map-city-select"
          aria-label="סינון לפי עיר"
          value={city}
          onChange={(e) => setCity(e.target.value)}
        >
          <option value="all">כל הערים</option>
          <optgroup label="ערים נפוצות">
            {MAP_CITIES.filter((c) => c.value !== 'all').map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
          </optgroup>
          {allCities.length > 0 && (
            <optgroup label="כל היישובים במפה">
              {allCities.filter((c) => !MAP_CITIES.some((m) => m.value === c)).map((c) => <option key={c} value={c}>{c}</option>)}
            </optgroup>
          )}
        </select>
      </div>

      <div className="map-bottom-bar">
        <button
          type="button"
          className={`locate-me-btn${nearMe ? ' on' : ''}`}
          aria-label={nearMe ? 'הצג שוב את כל הגינות' : 'מצא גינות קרובות אלי'}
          aria-pressed={nearMe}
          onClick={locateMe}
        >
          {nearMe ? '🌍 הראה את כל הארץ' : '📍 גינות קרובות אלי'}
        </button>
        <button
          type="button"
          className="report-park-btn"
          onClick={startReport}
          aria-pressed={reportMode}
          style={{ background: reportMode ? '#a97c46' : 'rgba(42,32,24,.82)' }}
        >
          🚩 {reportMode ? 'לחצו על המפה…' : 'דווח על גינה חסרה'}
        </button>
        <div className="map-count-chip" aria-live="polite">
          {nearMe ? '📍 ' : '🐕 '}{count} גינות{nearMe ? ' לידכם' : ''}
        </div>
      </div>

      <div className={`map-notif${notifShow ? ' show' : ''}`} role="status" aria-live="polite">
        {notif}
      </div>

      {/* רספונסיביות למובייל: סרגל בקרה ברוחב מלא, מינימלי */}
      {/* dangerouslySetInnerHTML ולא children: מונע hydration mismatch על גרשיים ב-CSS */}
      <style dangerouslySetInnerHTML={{ __html: `
        .map-city-select {
          background: rgba(42,32,24,.92);
          backdrop-filter: blur(10px);
          border: 1px solid rgba(232,200,135,.35);
          color: var(--brand-light);
          padding: 12px 16px;
          padding-inline-end: 36px;
          border-radius: 100px;
          font-size: 14.5px;
          font-weight: 700;
          cursor: pointer;
          font-family: inherit;
          appearance: none;
          background-image: linear-gradient(45deg, transparent 50%, var(--brand-light) 50%), linear-gradient(135deg, var(--brand-light) 50%, transparent 50%);
          background-position: calc(16px) center, calc(16px + 5px) center;
          background-size: 5px 5px, 5px 5px;
          background-repeat: no-repeat;
          min-width: 160px;
          transition: background-color .2s, border-color .2s, color .2s, box-shadow .2s, transform .2s, opacity .2s;
        }
        .map-city-select:hover, .map-city-select:focus {
          border-color: var(--brand-light);
          background-color: rgba(232,200,135,.12);
          outline: none;
        }
        .map-city-select:focus-visible {
          outline: 2px solid var(--brand-light);
          outline-offset: 2px;
        }
        .map-city-select option { background: #2a2018; color: var(--brand-light); }

        /* כפתור דיווח - תואם בגובה ובקריאות לכפתור "גינות לידי" */
        .report-park-btn {
          color: #fff;
          border: 1px solid rgba(255,255,255,.25);
          border-radius: 999px;
          padding: 11px 18px;
          font-size: 14.5px;
          font-weight: 800;
          cursor: pointer;
          font-family: inherit;
          transition: filter .2s, transform .12s;
        }
        .report-park-btn:hover { filter: brightness(1.12); }
        .report-park-btn:active { transform: scale(.97); }
        .report-park-btn:focus-visible {
          outline: 2px solid var(--brand-light);
          outline-offset: 2px;
        }
        @media (prefers-reduced-motion: reduce) {
          .report-park-btn { transition: none; }
          .report-park-btn:active { transform: none; }
        }

        @media (max-width: 720px) {
          .map-controls {
            position: absolute;
            top: 10px;
            left: 12px;
            right: 12px;
            inset-inline: 12px;
            max-width: none;
            width: auto;
            gap: 8px;
          }
          .map-controls .map-search {
            width: 100%;
            box-sizing: border-box;
            font-size: 16px;
            min-height: 48px;
          }
          .map-controls .map-city-select {
            width: 100%;
            box-sizing: border-box;
            font-size: 16px;
            min-height: 48px;
          }
          .map-bottom-bar {
            gap: 8px;
            flex-wrap: wrap;
          }
          /* יעדי מגע גדולים במובייל - נוח לבני 40+ */
          .map-bottom-bar .locate-me-btn,
          .map-bottom-bar .report-park-btn {
            min-height: 48px;
            font-size: 15px;
          }
          .map-count-chip { font-size: 14px; }
        }
      ` }} />

      {/* ── מודאל דיווח על גינה חסרה ── */}
      {reportPoint && (
        <div
          onClick={() => setReportPoint(null)}
          style={{ position: 'fixed', inset: 0, background: 'rgba(20,14,8,.55)', display: 'grid', placeItems: 'center', zIndex: 1000, padding: 16 }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="דיווח על גינה חסרה"
            style={{ background: '#fff', borderRadius: 20, padding: '24px 22px', width: '100%', maxWidth: 380, boxShadow: '0 24px 60px rgba(0,0,0,.3)' }}
          >
            {rState === 'done' ? (
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 40, marginBottom: 8 }}>🐾</div>
                <div style={{ fontSize: 19, fontWeight: 900, color: '#241a12' }}>תודה על הדיווח!</div>
                <p style={{ fontSize: 14.5, color: '#6a6155', marginTop: 6, lineHeight: 1.6 }}>
                  נבדוק את הגינה ונוסיף אותה למפה אחרי אימות.
                </p>
                <button type="button" className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => setReportPoint(null)}>סגירה</button>
              </div>
            ) : rState === 'noconfig' ? (
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 36, marginBottom: 8 }}>🛠️</div>
                <div style={{ fontSize: 18, fontWeight: 900, color: '#241a12' }}>הדיווחים ייפתחו בקרוב</div>
                <p style={{ fontSize: 14, color: '#6a6155', marginTop: 6, lineHeight: 1.6 }}>אנחנו מסיימים את ההכנות. תודה על הסבלנות!</p>
                <button type="button" className="btn btn-ghost" style={{ marginTop: 16 }} onClick={() => setReportPoint(null)}>סגירה</button>
              </div>
            ) : (
              <>
                <div style={{ fontSize: 19, fontWeight: 900, color: '#241a12', marginBottom: 4 }}>דיווח על גינה חסרה</div>
                <p style={{ fontSize: 13.5, color: '#8a7c66', marginBottom: 16 }}>
                  📍 סימנתם: {reportPoint.lat.toFixed(4)}, {reportPoint.lng.toFixed(4)}
                </p>
                <input
                  value={rName}
                  onChange={(e) => setRName(e.target.value)}
                  placeholder="שם הגינה / מיקום (למשל: גינת כלבים רחוב הרצל)"
                  aria-label="שם הגינה"
                  style={{ width: '100%', padding: '12px 14px', borderRadius: 12, border: '1.5px solid rgba(201,154,91,.35)', fontSize: 15, marginBottom: 10 }}
                />
                <textarea
                  value={rNote}
                  onChange={(e) => setRNote(e.target.value)}
                  placeholder="פרטים נוספים (לא חובה): שעות, מגודר, כל מה שיעזור לנו לאמת"
                  aria-label="פרטים נוספים"
                  rows={3}
                  style={{ width: '100%', padding: '12px 14px', borderRadius: 12, border: '1.5px solid rgba(201,154,91,.35)', fontSize: 14.5, resize: 'vertical', fontFamily: 'inherit' }}
                />
                {rState === 'err' && <div style={{ color: '#b04a3a', fontSize: 13, marginTop: 8 }}>משהו השתבש. נסו שוב.</div>}
                <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
                  <button type="button" className="btn btn-primary" disabled={rName.trim().length < 2 || rState === 'sending'} onClick={submitReport} style={{ flex: 1 }}>
                    {rState === 'sending' ? 'שולח…' : 'שליחת דיווח'}
                  </button>
                  <button type="button" className="btn btn-ghost" onClick={() => setReportPoint(null)}>ביטול</button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
