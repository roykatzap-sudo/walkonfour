'use client'

import dynamic from 'next/dynamic'
import { useCallback, useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react'
import { DOG_PARK_COUNT } from '@/lib/siteStats'

export type MapView = 'map' | 'list'
/** מה שעמוד /map והמפה מספרים זה לזה. */
export type MapPageControls = {
  setView: (v: MapView) => void
  /** true כשהמפה מציגה רשימת תוצאות משלה */
  onFiltering: (on: boolean) => void
  /** עיר שנבחרה מהרשימה שבעמוד. אובייקט חדש בכל בחירה. */
  pick: { city: string } | null
}

const DogParksMap = dynamic(
  () => import('@/components/map/DogParksMap').then((m) => m.DogParksMap),
  { ssr: false, loading: () => <div className="map-wrap map-wait">טוען מפה...</div> }
)

/** המפה בדף הבית: נטענת (Leaflet ומאות סמנים) רק כשמתקרבים אליה. */
export function MapSection() {
  const ref = useRef<HTMLDivElement>(null)
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el || inView) return
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setInView(true)
          obs.disconnect()
        }
      },
      { rootMargin: '300px' }
    )
    obs.observe(el)
    return () => obs.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <section className="map-section">
      <div className="map-section-inner">
        <div className="map-header r on">
          <div>
            <span className="section-tag">גינות כלבים</span>
            <h2 className="map-title">
              מצא גינה <em>קרובה אליך</em>
            </h2>
          </div>
          <p className="map-sub">
            {DOG_PARK_COUNT} גינות כלבים בכל הארץ - לחצו "גינות קרובות אליי" לראות את הקרובות.
          </p>
        </div>
      </div>
      <div ref={ref} className="map-canvas-wrap">
        {inView ? <DogParksMap /> : <div className="map-wrap map-wait">גוללו לכאן כדי לטעון את מפת הגינות</div>}
      </div>
    </section>
  )
}

/**
 * המפה בעמוד /map: חיפוש למעלה, מפה ורשימה זו לצד זו, ובטלפון כפתור שעובר ביניהן.
 * children היא רשימת הערים מהשרת. היא ב-HTML גם בלי JavaScript וגם כשהמפה לא נטענת,
 * ומפנה את מקומה לתוצאות כשמחפשים.
 */
export function MapExplorer({ children }: { children: ReactNode }) {
  const [on, setOn] = useState(false)
  const [view, setView] = useState<MapView>('map')
  const [filtering, setFiltering] = useState(false)
  const [pick, setPick] = useState<MapPageControls['pick']>(null)
  const onFiltering = useCallback((v: boolean) => setFiltering(v), [])
  // עד שהסקריפט עולה מציגים גם את המפה וגם את הרשימה
  useEffect(() => {
    setOn(true)
    // הספרייה יורדת במקביל לקוד המפה, ולא רק אחריו
    void import('leaflet').catch(() => {})
  }, [])

  function pickCity(e: MouseEvent) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
    const city = (e.target as HTMLElement).closest<HTMLElement>('a[data-city]')?.dataset.city
    if (!city) return
    e.preventDefault()
    setPick({ city })
  }

  return (
    <section className="map-section map-page" aria-label="מפת הגינות">
      <div className={`map-shell${on ? ' on' : ''}`} data-view={view}>
        <DogParksMap page={{ setView, onFiltering, pick }} />
        <div className="map-toggle" role="group" aria-label="תצוגה">
          <button type="button" aria-pressed={view === 'map'} onClick={() => setView('map')}>מפה</button>
          <button type="button" aria-pressed={view === 'list'} onClick={() => setView('list')}>רשימה</button>
        </div>
        <div className="map-side" hidden={filtering} onClick={pickCity}>{children}</div>
      </div>
    </section>
  )
}
