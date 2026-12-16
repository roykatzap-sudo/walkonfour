'use client'

import { wantsStill } from '@/components/shared/ArtMotion'
import 'leaflet/dist/leaflet.css'
import { useEffect, useRef, useState } from 'react'
import { OSM_TILES, OSM_CREDIT } from '@/lib/mapTiles'

/* מפה קטנה של גינה אחת ושל הגינות הקרובות אליה. נטענת רק כשגוללים אליה.
   כל מה שמופיע בה כתוב גם בעמוד, ולכן אין בה מידע שחסר למי שלא רואה אותה. */

export type ParkPoint = { t: string; lat: number; lng: number; href?: string }

export function ParkMap({ main, others }: { main: ParkPoint; others: ParkPoint[] }) {
  const boxRef = useRef<HTMLDivElement>(null)
  const [state, setState] = useState<'wait' | 'ready' | 'failed'>('wait')

  useEffect(() => {
    const box = boxRef.current
    if (!box) return
    let map: import('leaflet').Map | null = null
    let cancelled = false
    const load = () =>
      import('leaflet')
        .then((mod) => {
          if (cancelled) return
          const L = (mod.default ?? mod) as typeof import('leaflet')
          const touch = window.matchMedia('(pointer: coarse)').matches
          const still = wantsStill()
          // במסך מגע אצבע אחת גוללת את העמוד, ושתי אצבעות מזיזות את המפה
          map = L.map(box, { scrollWheelZoom: false, dragging: !touch, zoomAnimation: !still, fadeAnimation: !still, markerZoomAnimation: !still })
          map.setView([main.lat, main.lng], 16)
          L.tileLayer(OSM_TILES, { maxZoom: 19, attribution: OSM_CREDIT }).addTo(map)
          for (const p of [...others, main]) {
            const isMain = p === main
            const wrap = document.createElement('div')
            wrap.dir = 'rtl'
            const el = document.createElement(p.href ? 'a' : 'strong')
            if (p.href) (el as HTMLAnchorElement).href = p.href
            el.textContent = p.t
            el.style.cssText = 'display:block;font-size:15.5px;font-weight:800'
            wrap.append(el)
            L.circleMarker([p.lat, p.lng], {
              radius: isMain ? 13 : 8, color: isMain ? '#fff' : '#241a12', weight: isMain ? 3 : 2, fillColor: isMain ? '#b3401f' : '#c99a5b', fillOpacity: 1,
            }).addTo(map).bindPopup(wrap)
          }
          setState('ready')
        })
        .catch(() => setState('failed'))
    if (!('IntersectionObserver' in window)) {
      void load()
    }
    const io = 'IntersectionObserver' in window
      ? new IntersectionObserver((en) => {
          if (!en.some((e) => e.isIntersecting)) return
          io?.disconnect()
          void load()
        }, { rootMargin: '250px' })
      : null
    io?.observe(box)
    return () => {
      cancelled = true
      io?.disconnect()
      map?.remove()
    }
    // הנקודות מגיעות מעמוד סטטי ולא משתנות
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="pk-map-wrap">
      <div ref={boxRef} className="pk-map" role="region" aria-label={`מפה: ${main.t}. המיקום והגינות הקרובות כתובים גם בטקסט בעמוד.`} />
      {state === 'wait' && <p className="pk-map-note">המפה נטענת...</p>}
      {state === 'failed' && <p className="pk-map-note">המפה לא נטענה. כפתורי הניווט למעלה עובדים גם בלעדיה.</p>}
    </div>
  )
}
