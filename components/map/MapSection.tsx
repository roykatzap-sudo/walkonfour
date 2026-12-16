'use client'

import dynamic from 'next/dynamic'
import { useEffect, useRef, useState } from 'react'
import { DOG_PARK_COUNT } from '@/lib/siteStats'

const DogParksMap = dynamic(
  () => import('@/components/map/DogParksMap').then((m) => m.DogParksMap),
  {
    ssr: false,
    loading: () => (
      <div className="map-wrap" style={{ display: 'grid', placeItems: 'center', color: 'rgba(255,255,255,.4)' }}>
        טוען מפה...
      </div>
    ),
  }
)

export function MapSection({ showHeader = true }: { showHeader?: boolean } = {}) {
  const ref = useRef<HTMLDivElement>(null)
  // בעמוד /map המפה היא העמוד עצמו: טוענים מיד, בלי לחכות לגלילה
  const [inView, setInView] = useState(!showHeader)

  // טוענים את המפה (Leaflet ומאות סמנים) רק כשמתקרבים אליה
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
    <section className="map-section" style={showHeader ? undefined : { paddingTop: 0 }}>
      {/* padding רספונסיבי - במובייל המפה כמעט full-width במקום צרה */}
      <style dangerouslySetInnerHTML={{ __html: `
        .map-canvas-wrap { padding: 0 52px; max-width: 1200px; margin: 0 auto; }
        @media (max-width: 720px) { .map-canvas-wrap { padding: 0 10px; } }
      ` }} />
      {/* בדף /map הכותרת כבר מופיעה בעמוד עצמו, ולכן מדלגים כאן כדי לא לשכפל. */}
      {showHeader && (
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
      )}
      <div ref={ref} className="map-canvas-wrap">
        {inView ? (
          <DogParksMap />
        ) : (
          <div className="map-wrap" style={{ display: 'grid', placeItems: 'center', color: 'rgba(255,255,255,.72)' }}>
            גוללו לכאן כדי לטעון את מפת הגינות
          </div>
        )}
      </div>
    </section>
  )
}
