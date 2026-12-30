'use client'

import { PARK_NOTICES } from '@/lib/parkNotes'
import { OSM_TILES, OSM_CREDIT } from '@/lib/mapTiles'
import 'leaflet/dist/leaflet.css'
import 'leaflet.markercluster/dist/MarkerCluster.css'
import 'leaflet.markercluster/dist/MarkerCluster.Default.css'
import { QuietLink as Link } from '@/components/shared/QuietLink'
import { useEffect, useMemo, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import type * as L from 'leaflet'
import type { DogPark } from '@/types'
import { MAP_CITIES, withCities } from '@/lib/dogParks'
import { allDogParks, currentParkId } from '@/lib/dogParksAll'
import { Icon } from '@/components/shared/Icon'
import { wantsStill } from '@/components/shared/ArtMotion'
import { cityKey, countLabel, distKm, distLabel, parkTitle, searchParks } from '@/components/map/parkSearch'
import { GroupLink, trackGroupClick } from '@/components/shared/GroupLink'
import { FB_GROUP_URL, GROUP_INVITES_ON } from '@/lib/social'
import type { MapPageControls } from '@/components/map/MapSection'
import { timeLimit } from '@/lib/timeLimit'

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

const HOME: [number, number] = [32.05, 34.85]
const HOME_ZOOM = 8
const NEAREST = 25
const LIST_STEP = 12

/** ערים בסינון, לפי מזהה אחיד, כדי שאותה עיר לא תופיע פעמיים בכתיבים שונים. */
const BASE_PARKS = withCities(allDogParks)
const COMMON_CITIES = MAP_CITIES.filter((c) => c.value !== 'all').map((c) => ({ key: cityKey(c.value), label: c.value }))
function otherCities(parks: DogPark[]): { key: string; label: string }[] {
  const seen = new Map<string, string>()
  parks.forEach((p) => {
    const key = cityKey(p.city)
    if (key && !seen.has(key)) seen.set(key, p.city!.trim())
  })
  COMMON_CITIES.forEach((c) => seen.delete(c.key))
  return Array.from(seen, ([key, label]) => ({ key, label })).sort((a, b) => a.label.localeCompare(b.label, 'he'))
}

/** תנועת מפה, או קפיצה ישירה למי שביקש להפחית תנועה. */
const motion = () =>
  wantsStill() ? { animate: false } : { duration: 0.7 }

const PAW =
  '<svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true"><ellipse cx="6" cy="10.500" rx="2" ry="2.600"/><ellipse cx="10" cy="6.500" rx="2" ry="2.700"/><ellipse cx="14.500" cy="6.500" rx="2" ry="2.700"/><ellipse cx="18.500" cy="10.500" rx="2" ry="2.600"/><path d="M12.200 11.500c-2.700 0-5.200 3-5.200 5.300 0 1.700 1.300 2.500 2.700 2.500 1 0 1.700-.500 2.500-.500s1.500.500 2.500.500c1.400 0 2.700-.800 2.700-2.500 0-2.300-2.500-5.300-5.200-5.300z"/></svg>'

type Notice = 'denied' | 'unavailable' | 'abroad' | 'badlink'
const NOTICES: Record<Notice, string> = {
  denied: 'לא קיבלנו רשות למיקום. אפשר לבחור עיר מהרשימה, או לחפש לפי שם רחוב.',
  unavailable: 'לא הצלחנו למצוא את המיקום. אפשר לנסות שוב, או לבחור עיר מהרשימה.',
  abroad: 'המיקום שהתקבל אינו בישראל, ולכן מוצגות כל הגינות. אפשר לבחור עיר מהרשימה.',
  badlink: 'הגינה שבקישור כבר לא נמצאת במפה. אפשר לחפש אותה לפי עיר או רחוב.',
}

/** לרוב הגינות במאגר אין שם משלהן, ואז "מי מכיר את גינת כלבים" לא נשמע טבעי. */
function askAbout(park: DogPark): { title: string; question: string } {
  const name = park.name?.trim()
  const generic = !name || /^(גינת|גן|פארק|גינה ל)\s?(ה)?כלבים$/.test(name)
  const inCity = park.city ? ` ב${park.city}` : ''
  const what = generic ? `גינת הכלבים${inCity}` : `${name}${park.city && !name.includes(park.city) ? inCity : ''}`
  return {
    title: generic ? 'מי מכיר את הגינה הזאת?' : `מי מכיר את ${name}?`,
    question: `מי מכיר את ${what}? יש שם צל ומים, והגדר תקינה?`,
  }
}

/** עמוד הגינה, לפי מזהה: השרת מפנה לכתובת המלאה, ואין כאן טבלת כתובות. לגינה מדיווח (מזהה שלילי) אין עמוד. */
const parkPagePath = (id: number): string | null => (id > 0 ? `/dog-parks/go/${id}` : null)

/** page: בעמוד /map החיפוש יושב מעל המפה, והרשימה לצידה (או במקומה, בטלפון). בדף הבית הכול על המפה עצמה. */
export function DogParksMap({ page }: { page?: MapPageControls } = {}) {
  const mapEl = useRef<HTMLDivElement>(null)
  const mapRef = useRef<L.Map | null>(null)
  const LRef = useRef<typeof L | null>(null)
  const clusterRef = useRef<any>(null) // L.MarkerClusterGroup
  const userMarkerRef = useRef<L.Marker | null>(null)
  const openerRef = useRef<HTMLElement | null>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const cityRef = useRef<HTMLSelectElement>(null)
  const listHeadRef = useRef<HTMLHeadingElement>(null)
  const reportBtnRef = useRef<HTMLButtonElement>(null)
  const lastFilter = useRef('|all|false')
  const reportModeRef = useRef(false)
  const openPopupRef = useRef<L.Popup | null>(null)

  const [search, setSearch] = useState('')
  const [city, setCity] = useState('all')
  const [userPos, setUserPos] = useState<{ lat: number; lng: number } | null>(null) // נשאר בדפדפן בלבד
  const nearMe = userPos !== null
  const [locating, setLocating] = useState(false)
  const [notice, setNotice] = useState<Notice | null>(null)
  const [approved, setApproved] = useState<DogPark[]>([])
  const [shown, setShown] = useState(LIST_STEP)
  const [spoken, setSpoken] = useState('')
  const [mapReady, setMapReady] = useState(false)
  // דיווח על גינה חסרה
  const [reportMode, setReportMode] = useState(false)
  const [reportPoint, setReportPoint] = useState<{ lat: number; lng: number } | null>(null)
  const [reportCenter, setReportCenter] = useState(false)
  const [rName, setRName] = useState('')
  const [rNote, setRNote] = useState('')
  const [rState, setRState] = useState<'idle' | 'sending' | 'done' | 'err' | 'rate' | 'noconfig'>('idle')
  const [notif, setNotif] = useState('')
  const [notifShow, setNotifShow] = useState(false)
  const notifTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  // הרשימה הקבועה מהקוד, ועליה גינות שאושרו מדיווחים (מזהה שלילי)
  const parks = useMemo(() => [...BASE_PARKS, ...approved], [approved])
  const cities = useMemo(() => otherCities(parks), [parks])
  const cityLabel = [...COMMON_CITIES, ...cities].find((c) => c.key === city)?.label ?? ''
  const filtering = nearMe || city !== 'all' || search.trim() !== ''

  /** מקור אחד לסמנים, למונה, לרשימה ולהודעה לקורא מסך. */
  const results = useMemo<{ p: DogPark; d: number | null }[]>(() => {
    if (userPos) {
      return parks
        .map((p) => ({ p, d: distKm(userPos.lat, userPos.lng, p.lat, p.lng) }))
        .sort((a, b) => a.d - b.d)
        .slice(0, NEAREST)
    }
    const inCity = city === 'all' ? parks : parks.filter((p) => cityKey(p.city) === city)
    return searchParks(inCity, search).map((p) => ({ p, d: null }))
  }, [parks, userPos, city, search])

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
      html: `<div class="${sel ? 'kv-pin-on' : ''}" style="width:${size}px;height:${size}px;background:${bg};color:${sel ? '#2a2018' : '#f0d199'};border:2px solid #e8c887;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:${sel ? 17 : 14}px;box-shadow:${sh};cursor:pointer;transition:background-color .2s, border-color .2s, color .2s, box-shadow .2s, transform .2s, opacity .2s" aria-hidden="true">${PAW}</div>`,
      iconSize: [size, size],
      iconAnchor: [size / 2, size / 2],
    })
  }

  /** כתובת שאפשר לשלוח: הגינה הפתוחה והעיר. טקסט החיפוש והמיקום לא נכנסים אליה. */
  function syncUrl(change: { park?: number | null; city?: string }) {
    if (window.location.pathname !== '/map') return
    const url = new URL(window.location.href)
    if (change.park !== undefined) {
      if (change.park !== null && change.park > 0) url.searchParams.set('park', String(change.park))
      else url.searchParams.delete('park')
    }
    if (change.city !== undefined) {
      if (change.city) url.searchParams.set('city', change.city)
      else url.searchParams.delete('city')
    }
    if (url.href !== window.location.href) window.history.replaceState(window.history.state, '', url)
  }

  /** פתיחה מסמן, מהרשימה או מקישור. opener מקבל את הפוקוס בחזרה בסגירה. */
  function open(park: DogPark, opener: HTMLElement | null) {
    openerRef.current = opener
    if (park.id < 0) openApproved(park)
    else openPark(park)
  }

  /** מה שמשותף לכל חלון גינה: שם לקורא מסך, פוקוס, סגירה ב-Escape וכתובת לשיתוף. */
  function presentPopup(popup: L.Popup, content: HTMLElement, label: string, parkId: number) {
    const box = popup.getElement()
    const wrap = mapEl.current?.parentElement
    const opener = openerRef.current
    openPopupRef.current = popup
    wrap?.classList.add('map-popup-open')
    syncUrl({ park: parkId })
    if (box) {
      box.setAttribute('role', 'dialog')
      box.setAttribute('aria-label', label)
      box.querySelector('.leaflet-popup-close-button')?.setAttribute('aria-label', 'סגירת החלון')
      box.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape') return
        e.stopPropagation()
        popup.remove()
      })
    }
    content.tabIndex = -1
    content.style.outline = 'none'
    // בלי opener החלון נפתח מקישור בטעינת העמוד, ולא חוטפים את הפוקוס
    if (opener) content.focus({ preventScroll: true })
    popup.on('remove', () => {
      // מעבר ישיר מגינה לגינה: החלון החדש כבר רשום כפתוח, ולא מחזירים את הסרגלים.
      if (openPopupRef.current !== popup) return
      openPopupRef.current = null
      wrap?.classList.remove('map-popup-open')
      syncUrl({ park: null })
      const at = document.activeElement
      if (at && at !== document.body && !box?.contains(at)) return
      const back = opener?.isConnected ? opener : mapEl.current
      back?.focus({ preventScroll: true })
    })
  }

  /** גינה שנוספה מדיווח: שם ומקום בלבד. */
  function openApproved(park: DogPark) {
    const L = LRef.current!
    const map = mapRef.current!
    const content = document.createElement('div')
    content.innerHTML = `<div class="pp"><div class="pp-top"><div><div class="pp-name">${escapeHtml(park.name)}</div><div class="pp-city">${escapeHtml(park.city || 'ישראל')} · נוסף מדיווח</div></div></div></div>`
    openPopupRef.current = null
    const popup = L.popup({ className: 'dp', maxWidth: 280, autoPan: false }).setLatLng([park.lat, park.lng]).setContent(content)
    popup.openOn(map)
    map.flyTo([park.lat, park.lng], 15, motion())
    presentPopup(popup, content, park.name ?? 'גינת כלבים', park.id)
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
      ? `<div class="pp-row"><a href="${escapeHtml(websiteUrl)}" target="_blank" rel="noopener noreferrer" style="color:#e8c887;font-size:15px;display:inline-flex;align-items:center;min-height:44px">למידע נוסף (נפתח בחלון חדש)</a></div>`
      : ''
    const hoursRow = openingHours
      ? `<div class="pp-row"><span>שעות:</span><span>${openingHours}</span></div>`
      : ''
    const surfaceRow = surface
      ? `<div class="pp-row"><span>משטח:</span><span>${surface}</span></div>`
      : ''
    const notice = PARK_NOTICES[String(park.id)]
    const noticeRow = notice ? `<p class="pp-notice" style="margin:8px 0;padding:8px 10px;background:#fdf0e6;color:#3a2e22;border-radius:8px;font-size:14px;line-height:1.5"><strong>שימו לב:</strong> ${escapeHtml(notice.text)}</p>` : ''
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
          ${noticeRow}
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
                <div class="pp-join-p">שאלו בקבוצת הפייסבוק אם יש צל ומים.</div>
              </div>
              <picture><source media="(prefers-reduced-motion: reduce)" srcset="/wof/still/01-park-pals.svg"><img src="${wantsStill() ? '/wof/still/01-park-pals.svg' : '/wof/svg/01-park-pals.svg'}" width="84" height="70" alt=""></picture>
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
    popup.openOn(map)
    // ממרכזים את החלון ולא את הסמן, כדי שכולו ייראה גם במסך של טלפון. סרגלי המפה
    // מוסתרים בטלפון כל עוד החלון פתוח (ראו map-popup-open).
    const box = popup.getElement()
    const center = () => {
      const target = map.project([park.lat, park.lng], 15).subtract([0, (box?.offsetHeight ?? 0) / 2])
      return map.unproject(target, 15)
    }
    // מקישור ישיר לגינה: קפיצה ולא טיסה, כדי לא לטעון מאות אריחים של המפה הפתוחה בדרך
    if (map.getZoom() < 13) map.setView(center(), 15, { animate: false })
    else map.flyTo(center(), 15, motion())
    presentPopup(popup, content, parkTitle(park), park.id)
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

  function render(list: DogPark[]) {
    const L = LRef.current!
    const cluster = clusterRef.current
    if (!cluster) return
    cluster.clearLayers()
    const batch: L.Marker[] = []
    list.forEach((p) => {
      const where = parkTitle(p)
      const m = L.marker([p.lat, p.lng], { icon: icon(L, false), title: p.city && !where.includes(p.city) ? `${where}, ${p.city}` : where })
      ;(m as any).pid = p.id
      m.on('click', () => open(p, m.getElement() ?? null))
      // Leaflet לא הופך Enter על סמן ללחיצה
      m.on('keypress', (e: any) => {
        if (e.originalEvent?.key === 'Enter') open(p, m.getElement() ?? null)
      })
      batch.push(m)
    })
    cluster.addLayers(batch)
  }

  // init map once
  useEffect(() => {
    let cancelled = false
    import('leaflet')
      .then(async (mod) => {
        const L = (mod.default ?? mod) as typeof import('leaflet')
        if (cancelled || mapRef.current || !mapEl.current) return
        LRef.current = L
        const map = L.map(mapEl.current, { center: HOME, zoom: HOME_ZOOM, zoomControl: false })
        mapRef.current = map
        L.tileLayer(OSM_TILES, { attribution: OSM_CREDIT, maxZoom: 19 }).addTo(map)
        // הקרדיט לנתונים נשאר קצר, כדי שייראה שלם גם במסך צר
        map.attributionControl.setPrefix(false)
        L.control.zoom({ position: 'bottomright', zoomInTitle: 'הגדלה', zoomOutTitle: 'הקטנה' }).addTo(map)

        // קלאסטרינג: גינות מתקבצות לעיגולים זהובים עם מספרים ב-zoom רחב,
        // נפרסות לסמלים בודדים ב-zoom קרוב. פותר את "המפה מפוצצת" עם מאות גינות.
        await import('leaflet.markercluster')
        clusterRef.current = (L as any).markerClusterGroup({
          showCoverageOnHover: false,
          spiderfyOnMaxZoom: true,
          disableClusteringAtZoom: 15,
          maxClusterRadius: 80,
          iconCreateFunction: (cluster: any) => {
            const n = cluster.getChildCount()
            const size = n < 50 ? 50 : 60
            return L.divIcon({
              className: '',
              html: `<div style="width:${size}px;height:${size}px;background:radial-gradient(circle at 30% 30%,#f0d199,#c99a5b);border:3px solid #fff;border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#2a2018;font-weight:900;font-size:${n<100?16:15}px;line-height:1.05;box-shadow:0 6px 18px rgba(201,154,91,.55);cursor:pointer">${n}<span style="font-size:11px;font-weight:600;opacity:.75;line-height:1">גינות</span></div>`,
              iconSize: [size, size],
              iconAnchor: [size / 2, size / 2],
            })
          },
        })
        map.addLayer(clusterRef.current)
        // קבוצה שנפתחה במקלדת נעלמת מהמפה. הפוקוס עובר למפה ולא הולך לאיבוד.
        clusterRef.current.on('clusterkeypress', () => {
          window.setTimeout(() => {
            if (document.activeElement === document.body) mapEl.current?.focus({ preventScroll: true })
          }, 600)
        })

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

      })
      .catch((error) => {
        if (cancelled) return
        console.error('Leaflet import failed:', error)
        showNotif('שגיאה בטעינת המפה - אנא רעננו את העמוד')
      })
    return () => {
      cancelled = true
      openPopupRef.current = null
      mapRef.current?.remove()
      mapRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // סמנים ותנועת מפה לפי התוצאות
  useEffect(() => {
    const L = LRef.current
    const map = mapRef.current
    if (!mapReady || !L || !map) return
    render(results.map((r) => r.p))
    const key = `${search.trim()}|${city}|${nearMe}`
    if (lastFilter.current === key) return
    lastFilter.current = key
    setShown(LIST_STEP)
    openPopupRef.current?.remove()
    syncUrl({ city: cityLabel })
    if (!filtering) map.flyTo(HOME, HOME_ZOOM, motion())
    else if (results.length) {
      const b = L.latLngBounds(results.map((r) => [r.p.lat, r.p.lng] as [number, number]))
      map.flyToBounds(b, { padding: [60, 60], maxZoom: 14, ...motion() })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [results, mapReady])

  // הודעה אחת לקורא מסך, אחרי שמפסיקים להקליד, עם אותו מספר שבמונה
  const summary = nearMe
    ? `${countLabel(results.length)}, מהקרובה לרחוקה`
    : `${countLabel(results.length)}${cityLabel ? ` ב${cityLabel}` : filtering ? '' : ' בכל הארץ'}`
  const touched = useRef(false)
  useEffect(() => {
    if (filtering) touched.current = true
    if (!touched.current) return
    const t = setTimeout(() => setSpoken(results.length ? summary : ''), 700)
    return () => clearTimeout(t)
  }, [summary, filtering, results.length, search])

  // קישור ישיר: ‎/map?park=מזהה‎ או ‎/map?city=עיר
  useEffect(() => {
    if (!mapReady || window.location.pathname !== '/map') return
    const params = new URLSearchParams(window.location.search)
    const wanted = cityKey(params.get('city'))
    const known = !!wanted && BASE_PARKS.some((p) => cityKey(p.city) === wanted)
    const parkId = params.get('park')
    const park = parkId ? BASE_PARKS.find((p) => p.id === currentParkId(Number(parkId))) : undefined
    if (known) {
      // גינה מסוימת קודמת לעיר: לא מזיזים את המפה פעמיים
      if (park) lastFilter.current = `|${wanted}|false`
      setCity(wanted)
    }
    if (park) open(park, null)
    else if (parkId) {
      setNotice('badlink')
      syncUrl({ park: null })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mapReady])

  // גינות שאושרו מדיווחי משתמשים
  useEffect(() => {
    let cancelled = false
    fetch('/api/park-reports')
      .then((r) => r.json())
      .then((data) => {
        if (cancelled || !Array.isArray(data.parks)) return
        setApproved(
          data.parks.map((p: { name: string; city: string | null; coord: [number, number] }, i: number): DogPark => ({
            id: -1 - i, name: p.name, city: p.city, lat: p.coord[0], lng: p.coord[1], opening_hours: null, surface: null, website: null,
          })),
        )
      })
      .catch(() => {})
    return () => { cancelled = true }
  }, [])

  // שליחת דיווח על גינה חסרה
  async function submitReport() {
    if (!reportPoint || rName.trim().length < 2 || rState === 'sending') return
    setRState('sending')
    try {
      const res = await fetch('/api/park-reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: rName.trim(), note: rNote.trim() || null, lat: reportPoint.lat, lng: reportPoint.lng }),
        signal: timeLimit(),
      })
      const data = await res.json()
      if (data.ok) setRState('done')
      else if (data.configured === false) setRState('noconfig')
      else if (res.status === 429) setRState('rate')
      else setRState('err')
    } catch {
      setRState('err')
    }
  }

  function startReport(e: React.MouseEvent) {
    // מקלדת (לחיצה בלי עכבר): אי אפשר ללחוץ על נקודה במפה, ולכן מדווחים על מרכז המפה כפי שהיא מוצגת עכשיו
    const map = mapRef.current
    if (e.detail === 0 && map && !reportModeRef.current) {
      const c = map.getCenter()
      setReportCenter(true)
      setReportPoint({ lat: c.lat, lng: c.lng })
      setRName('')
      setRNote('')
      setRState('idle')
      return
    }
    setReportCenter(false)
    const on = !reportModeRef.current
    reportModeRef.current = on
    setReportMode(on)
    setReportPoint(null)
    if (on) showNotif('לחצו על המפה במקום שבו נמצאת הגינה החסרה')
  }

  function closeReport() {
    setReportPoint(null)
    reportBtnRef.current?.focus({ preventScroll: true })
  }

  function leaveNearMe() {
    userMarkerRef.current?.remove()
    userMarkerRef.current = null
    setUserPos(null)
  }

  function changeSearch(v: string) {
    setNotice(null)
    leaveNearMe()
    setSearch(v)
  }

  function changeCity(key: string) {
    setNotice(null)
    leaveNearMe()
    setCity(key)
  }

  function showAll() {
    setNotice(null)
    leaveNearMe()
    setSearch('')
    setCity('all')
    mapEl.current?.focus({ preventScroll: true })
  }

  function locateMe() {
    if (locating) return
    if (nearMe) { showAll(); return }
    if (!navigator.geolocation) { setNotice('unavailable'); return }
    setNotice(null)
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false)
        const L = LRef.current
        const map = mapRef.current
        if (!L || !map) return
        const { latitude: lat, longitude: lng } = pos.coords
        // מחוץ לישראל 25 הקרובות יהיו במרחק אלפי ק"מ
        if (!(lat > 29 && lat < 33.5 && lng > 34 && lng < 36)) { setNotice('abroad'); return }
        userMarkerRef.current?.remove()
        userMarkerRef.current = L.marker([lat, lng], {
          icon: L.divIcon({ className: '', html: '<div class="user-loc"></div>', iconSize: [20, 20], iconAnchor: [10, 10] }),
          keyboard: false,
          interactive: false,
        }).addTo(map)
        setSearch('')
        setCity('all')
        setUserPos({ lat, lng })
      },
      (err) => {
        setLocating(false)
        setNotice(err.code === err.PERMISSION_DENIED ? 'denied' : 'unavailable')
      },
      { timeout: 12000, maximumAge: 60000, enableHighAccuracy: false },
    )
  }

  const noResults = filtering && results.length === 0

  // בחירת עיר מתוך רשימת הערים שבעמוד
  const pick = page?.pick
  useEffect(() => {
    if (!pick) return
    setSearch('')
    changeCity(cityKey(pick.city))
    window.setTimeout(() => {
      const head = listHeadRef.current
      head?.focus({ preventScroll: true })
      // בטלפון בוחרים עיר מאמצע רשימה ארוכה, והתוצאות מתחילות למעלה
      if (head && head.getBoundingClientRect().top < 80) head.scrollIntoView({ block: 'start' })
    }, 60)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pick])

  // רשימת הערים שבעמוד מפנה מקום לתוצאות, והודעה על המפה מחזירה בטלפון לתצוגת המפה
  const onFiltering = page?.onFiltering
  const setView = page?.setView
  useEffect(() => { onFiltering?.(filtering && results.length > 0) }, [onFiltering, filtering, results.length])
  useEffect(() => { if (noResults || notice) setView?.('map') }, [setView, noResults, notice])

  const locateBtn = (
    <button type="button" className={`locate-me-btn${nearMe ? ' on' : ''}`} aria-busy={locating} onClick={locateMe}>
      <Icon name="pin" size={19} />
      {locating ? 'מאתר מיקום...' : nearMe ? 'כל הגינות בארץ' : 'גינות קרובות אליי'}
    </button>
  )

  const controls = (
    <div className={page ? 'map-toolbar' : 'map-controls'}>
      <input
        className="map-search"
        ref={searchRef}
        type="search"
        list="map-city-names"
        autoComplete="off"
        enterKeyHint="search"
        aria-label="חיפוש גינת כלבים לפי עיר, שם או רחוב"
        placeholder="עיר, רחוב או שם גינה"
        value={search}
        onChange={(e) => changeSearch(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter' && window.matchMedia('(pointer: coarse)').matches) e.currentTarget.blur() }}
      />
      <datalist id="map-city-names">
        {[...COMMON_CITIES, ...cities].map((c) => <option key={c.key} value={c.label} />)}
      </datalist>
      <select
        ref={cityRef}
        className="map-city-select"
        aria-label="סינון לפי עיר"
        value={city}
        onChange={(e) => changeCity(e.target.value)}
      >
        <option value="all">כל הערים</option>
        <optgroup label="ערים נפוצות">
          {COMMON_CITIES.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}
        </optgroup>
        <optgroup label="כל היישובים במפה">
          {cities.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}
        </optgroup>
      </select>
      {page && locateBtn}
    </div>
  )

  return (
    <>
      {page && controls}
    <div className="map-wrap">
      <div
        ref={mapEl}
        role="region"
        aria-label="מפת גינות כלבים בישראל"
        style={{ width: '100%', height: '100%' }}
      />

      {!page && controls}

      <div className="map-bottom-bar">
        {!page && locateBtn}
        <button
          type="button"
          ref={reportBtnRef}
          className="report-park-btn"
          onClick={startReport}
          aria-pressed={reportMode}
          style={{ background: reportMode ? '#a97c46' : 'rgba(42,32,24,.82)' }}
        >
          {reportMode ? 'ביטול הדיווח' : 'דיווח על גינה חסרה'}
        </button>
        <div className="map-count-chip">{countLabel(results.length)}{nearMe ? ' לידכם' : ''}</div>
      </div>

      <div className={`map-notif${notifShow ? ' show' : ''}`} role="status" aria-live="polite">
        {notif}
      </div>

      <div className="kv-sr-only" role="status" aria-live="polite">{spoken}</div>

      <div role="status" aria-live="polite">
        {(noResults || notice) && (
          <div className="map-panel">
            <p>
              {noResults
                ? `לא מצאנו גינה שמתאימה ל"${search.trim()}"${cityLabel ? ` ב${cityLabel}` : ''}. אולי היא קיימת ועדיין לא מופתה אצלנו.`
                : NOTICES[notice!]}
            </p>
            <div className="map-panel-btns">
              {noResults ? (
                <>
                  {cityLabel && <button type="button" onClick={() => { setCity('all'); searchRef.current?.focus() }}>חיפוש בכל הארץ</button>}
                  {cityLabel && <button type="button" onClick={() => { setSearch(''); cityRef.current?.focus() }}>כל הגינות ב{cityLabel}</button>}
                  {!cityLabel && <button type="button" onClick={() => { setSearch(''); searchRef.current?.focus() }}>ניקוי החיפוש</button>}
                  <Link href="/dog-parks">רשימה לפי עיר</Link>
                </>
              ) : (
                <>
                  <button type="button" onClick={() => { setNotice(null); cityRef.current?.focus() }}>בחירת עיר</button>
                  {notice === 'unavailable' && <button type="button" onClick={locateMe}>ניסיון נוסף</button>}
                  <button type="button" onClick={() => { setNotice(null); mapEl.current?.focus({ preventScroll: true }) }}>סגירה</button>
                </>
              )}
            </div>
          </div>
        )}
      </div>

      {/* רספונסיביות למובייל: סרגל בקרה ברוחב מלא, מינימלי */}
      {/* dangerouslySetInnerHTML ולא children: מונע hydration mismatch על גרשיים ב-CSS */}
      <style dangerouslySetInnerHTML={{ __html: `
        .map-city-select {
          background: rgba(42,32,24,.92);
          -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px);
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
        .map-city-select:focus {
          border-color: var(--brand-light);
          background-color: rgba(232,200,135,.12);
          outline: none;
        } @media (hover: hover) and (pointer: fine) { .map-city-select:hover {
          border-color: var(--brand-light);
          background-color: rgba(232,200,135,.12);
          outline: none;
        } }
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
        .map-count-chip { font-size: 15px; }
        .map-wrap .map-notif { white-space: normal; width: max-content; max-width: calc(100% - 24px); box-sizing: border-box; border-radius: 18px; font-size: 15px; line-height: 1.45; text-align: center; }
        .map-wrap .leaflet-control-attribution { font-size: 12px; padding: 1px 6px; }
        .map-wrap .leaflet-container:focus-visible { outline: 3px solid var(--brand-light); outline-offset: -3px; }

        .map-panel {
          position: absolute; z-index: 1001; top: 50%; left: 50%; transform: translate(-50%, -50%);
          width: min(400px, calc(100% - 24px)); box-sizing: border-box; padding: 16px 18px;
          background: #fff8e9; color: #2a1d13; border-radius: 18px; box-shadow: 0 18px 48px rgba(0,0,0,.4);
        }
        .map-panel p { margin: 0 0 12px; font-size: 16.5px; line-height: 1.55; font-weight: 700; overflow-wrap: anywhere; }
        .map-panel-btns { display: flex; flex-wrap: wrap; gap: 8px; }
        .map-panel-btns > * {
          display: inline-flex; align-items: center; min-height: 46px; padding: 0 16px; border-radius: 12px;
          border: 1.5px solid #8a6230; background: #fff; color: #5a3d1c; font: inherit; font-size: 16px; font-weight: 800;
          text-decoration: none; cursor: pointer;
        }
        .map-panel-btns > :first-child { background: #2a1d13; border-color: #2a1d13; color: #fff; }
        .map-panel-btns > :focus-visible { outline: 3px solid #c98a1e; outline-offset: 2px; }

        .map-list { padding: 22px 12px 30px; color: #fff3df; }
        .map-list h2 { outline: none; margin: 0 0 12px; font-size: 20px; font-weight: 900; }
        .map-list ul { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 260px), 1fr)); gap: 10px; }
        .map-list button {
          width: 100%; min-height: 60px; padding: 11px 16px; text-align: start; font: inherit; color: inherit; cursor: pointer;
          background: rgba(232,200,135,.08); border: 1px solid rgba(232,200,135,.35); border-radius: 14px;
          transition: background-color .16s, transform .16s;
        }
        .map-list button:active { transform: scale(.97); }
        .map-list button:focus-visible { outline: 3px solid var(--brand-light); outline-offset: 2px; }
        .map-list li { display: flex; align-items: center; gap: 10px; padding: 10px 14px; border-radius: 14px; background: rgba(232,200,135,.08); border: 1px solid rgba(232,200,135,.22); }
        .map-list li > div { flex: 1; min-width: 0; overflow-wrap: anywhere; }
        .map-list li > button { width: auto; flex: none; min-height: 46px; padding: 8px 14px; font-size: 15.5px; font-weight: 800; white-space: nowrap; }
        .map-list a { display: flex; align-items: center; min-height: 44px; color: #f7dca6; text-decoration: underline; text-underline-offset: 4px; }
        .map-list a:focus-visible { outline: 3px solid var(--brand-light); outline-offset: 2px; border-radius: 8px; }
        .map-list b { display: block; font-size: 17px; line-height: 1.35; }
        .map-list span { font-size: 15px; line-height: 1.45; color: #e3cfae; }
        .map-list .map-more { width: auto; min-height: 48px; margin-top: 14px; font-size: 16px; font-weight: 800; }
        @media (hover: hover) { .map-list button:hover { background: rgba(232,200,135,.18); } }

        @media (hover: hover) and (pointer: fine) { .report-park-btn:hover { filter: brightness(1.12); } }
        .report-park-btn:active { transform: scale(.97); }
        .report-park-btn:focus-visible {
          outline: 2px solid var(--brand-light);
          outline-offset: 2px;
        }
        @media (prefers-reduced-motion: reduce) {
          .report-park-btn { transition: none; }
          .report-park-btn:active { transform: none; }
          .map-list button { transition: none; }
          .map-list button:active { transform: none; }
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
            /* משאירים מתחת לסרגל מקום לקרדיט של OpenStreetMap */
            bottom: 32px;
            left: 48px; /* מקום לכפתור הנגישות */
            right: 62px; /* מקום לכפתורי ההגדלה */
            transform: none;
            gap: 6px;
            flex-wrap: wrap;
          }
          /* יעדי מגע גדולים במובייל - נוח לבני 40+ */
          .map-bottom-bar .map-count-chip { padding: 8px 10px; }
          .map-bottom-bar .report-park-btn { padding-inline: 11px; }
          .map-bottom-bar .locate-me-btn,
          .map-bottom-bar .report-park-btn {
            min-height: 48px;
            font-size: 15px;
          }
        }
      ` }} />

      {/* ── מודאל דיווח על גינה חסרה ── */}
      {reportPoint && (
        <div
          onClick={closeReport}
          style={{ position: 'fixed', inset: 0, background: 'rgba(20,14,8,.55)', display: 'grid', placeItems: 'center', zIndex: 1000, padding: 16 }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="דיווח על גינה חסרה"
            onKeyDown={(e) => {
              if (e.key === 'Escape') { closeReport(); return }
              if (e.key !== 'Tab') return
              // הפוקוס נשאר בתוך החלון כל עוד הוא פתוח
              const items = e.currentTarget.querySelectorAll<HTMLElement>('input, textarea, button:not(:disabled)')
              const first = items[0]
              const last = items[items.length - 1]
              if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus() }
              else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus() }
            }}
            style={{ background: '#fff', borderRadius: 20, padding: '24px 22px', width: '100%', maxWidth: 380, boxShadow: '0 24px 60px rgba(0,0,0,.3)' }}
          >
            {rState === 'done' ? (
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 19, fontWeight: 900, color: '#241a12' }}>תודה על הדיווח!</div>
                <p style={{ fontSize: 14.5, color: '#6a6155', marginTop: 6, lineHeight: 1.6 }}>
                  נבדוק את הגינה ונוסיף אותה למפה אחרי אימות.
                </p>
                <button type="button" className="btn btn-primary" style={{ marginTop: 16 }} autoFocus onClick={closeReport}>סגירה</button>
              </div>
            ) : rState === 'noconfig' ? (
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 18, fontWeight: 900, color: '#241a12' }}>הדיווחים ייפתחו בקרוב</div>
                <p style={{ fontSize: 14, color: '#6a6155', marginTop: 6, lineHeight: 1.6 }}>אנחנו מסיימים את ההכנות. תודה על הסבלנות!</p>
                <button type="button" className="btn btn-ghost" style={{ marginTop: 16 }} autoFocus onClick={closeReport}>סגירה</button>
              </div>
            ) : (
              <>
                <div style={{ fontSize: 19, fontWeight: 900, color: '#241a12', marginBottom: 4 }}>דיווח על גינה חסרה</div>
                <p style={{ fontSize: 14.5, color: '#6f6250', marginBottom: 16 }}>
                  {reportCenter
                    ? `המיקום: מרכז המפה כרגע (${reportPoint.lat.toFixed(4)}, ${reportPoint.lng.toFixed(4)}). אפשר לסגור, להזיז את המפה ולפתוח שוב.`
                    : `סימנתם: ${reportPoint.lat.toFixed(4)}, ${reportPoint.lng.toFixed(4)}`}
                </p>
                <input
                  autoFocus
                  value={rName}
                  onChange={(e) => setRName(e.target.value)}
                  placeholder="שם הגינה / מיקום (למשל: גינת כלבים רחוב הרצל)"
                  aria-label="שם הגינה"
                  maxLength={120}
                  style={{ width: '100%', padding: '12px 14px', borderRadius: 12, border: '1.5px solid rgba(201,154,91,.35)', fontSize: 15, marginBottom: 10 }}
                />
                <textarea
                  value={rNote}
                  onChange={(e) => setRNote(e.target.value)}
                  placeholder="פרטים נוספים (לא חובה): שעות, מגודר, כל מה שיעזור לנו לאמת"
                  aria-label="פרטים נוספים, עד 400 תווים"
                  maxLength={400}
                  rows={3}
                  style={{ width: '100%', padding: '12px 14px', borderRadius: 12, border: '1.5px solid rgba(201,154,91,.35)', fontSize: 14.5, resize: 'vertical', fontFamily: 'inherit' }}
                />
                <div role="alert" style={{ color: '#a23c2e', fontSize: 15, fontWeight: 700, lineHeight: 1.5 }}>
                  {rState === 'err' && <p style={{ margin: '8px 0 0' }}>הדיווח לא נשמר. הטקסט עדיין כאן. בדקו את החיבור ונסו שוב.</p>}
                  {rState === 'rate' && <p style={{ margin: '8px 0 0' }}>נשלחו כמה דיווחים ברצף. חכו דקה ונסו שוב. הטקסט עדיין כאן.</p>}
                </div>
                <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
                  <button type="button" className="btn btn-primary" disabled={rName.trim().length < 2 || rState === 'sending'} onClick={submitReport} style={{ flex: 1 }}>
                    {rState === 'sending' ? 'שולח…' : 'שליחת דיווח'}
                  </button>
                  <button type="button" className="btn btn-ghost" onClick={closeReport}>ביטול</button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>

    {filtering && results.length > 0 && (
      <section className="map-list" aria-label="הגינות שנמצאו">
        <h2 ref={listHeadRef} tabIndex={-1}>{summary}</h2>
        {page && !nearMe && <button type="button" className="map-clear" onClick={showAll}>לכל הערים</button>}
        <ul>
          {results.slice(0, shown).map(({ p, d }) => {
            const where = [d !== null ? distLabel(d) : null, p.address, p.hood, p.city].filter((x, i, all) => x && all.indexOf(x) === i).join(' · ')
            const page = parkPagePath(p.id)
            return (
              <li key={p.id}>
                <div>
                  {page ? <a href={page}><b>{parkTitle(p)}</b></a> : <b>{parkTitle(p)}</b>}
                  <span>{where}</span>
                </div>
                <button
                  type="button"
                  aria-label={`הצגה במפה: ${parkTitle(p)}`}
                  onClick={(e) => {
                    // קודם מציגים את המפה, כדי שהחלון שנפתח בה יוכל לקבל פוקוס
                    flushSync(() => setView?.('map'))
                    open(p, e.currentTarget)
                    mapEl.current?.scrollIntoView({ block: 'center', behavior: 'animate' in motion() ? 'auto' : 'smooth' })
                  }}
                >
                  הצגה במפה
                </button>
              </li>
            )
          })}
        </ul>
        {results.length > shown && (
          <button type="button" className="map-more" onClick={() => setShown((n) => n + LIST_STEP)}>
            עוד גינות ({results.length - shown})
          </button>
        )}
        {page && GROUP_INVITES_ON && (
          <p className="map-ask">
            חסר לכם פרט על גינה, כמו צל או מים? <GroupLink src="map-list">שאלו בקבוצת הפייסבוק</GroupLink>
          </p>
        )}
      </section>
    )}
    </>
  )
}
