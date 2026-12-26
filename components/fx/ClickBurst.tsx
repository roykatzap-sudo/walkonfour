'use client'

import { useEffect } from 'react'
import { pageZoom } from '@/lib/pageZoom'

/**
 * האם יש להפחית תנועה. מכבד גם את הגדרת מערכת ההפעלה (prefers-reduced-motion)
 * וגם את מתג "הפחתת תנועה" שבתפריט הנגישות באתר (data-reduce-motion / class על <html>).
 */
function reduceMotionActive(): boolean {
  if (typeof window === 'undefined') return false
  const root = document.documentElement
  if (root.dataset.reduceMotion === '1' || root.classList.contains('kv-a11y-reduce-motion')) return true
  return !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/** הכף מסט האייקונים (components/shared/Icon.tsx), מלאה בצבע המותג. */
const PAW_SVG =
  '<svg viewBox="0 0 24 24" width="100%" height="100%" fill="#b07f3f" aria-hidden="true">' +
  [
    'M12 12.500c-2.500 0-5 2.700-5 5 0 1.600 1.200 2.500 2.500 2.500 1 0 1.600-.400 2.500-.400s1.500.400 2.500.400c1.300 0 2.500-.900 2.500-2.500 0-2.300-2.500-5-5-5z',
    'M5 12.500a1.500 2 0 1 0 0-4 1.500 2 0 0 0 0 4z',
    'M9.500 8.500a1.500 2.200 0 1 0 0-4.400 1.500 2.200 0 0 0 0 4.400z',
    'M14.500 8.500a1.500 2.200 0 1 0 0-4.400 1.500 2.200 0 0 0 0 4.400z',
    'M19 12.500a1.500 2 0 1 0 0-4 1.500 2 0 0 0 0 4z',
  ].map((d) => `<path d="${d}"/>`).join('') +
  '</svg>'

/**
 * פיצוץ כפות קטן בכל לחיצה על כפתור ראשי / CTA - אפקט "פופ" משמח.
 * גלובלי: מאזין ל-pointerdown, לא דורש לגעת בכפתורים.
 * מכבד הפחתת-תנועה (הגדרת מערכת + מתג נגישות) ונבדק בכל לחיצה כדי שמתג
 * הנגישות ישפיע מיד, בלי צורך ברענון העמוד.
 */
export function ClickBurst() {
  useEffect(() => {

    function onDown(e: PointerEvent) {
      if (reduceMotionActive()) return
      const t = e.target as HTMLElement
      // רק על כפתורי פעולה - לא על כל קליק בעמוד
      if (!t.closest('.btn-primary, .hbm, .pc-fill, .kv-nav-btn, .gc-btn, .ev-btn, .live-pop, .magnetic')) return

      const n = 6
      for (let i = 0; i < n; i++) {
        const span = document.createElement('span')
        span.className = 'paw-burst'
        span.innerHTML = PAW_SVG
        const angle = (Math.PI * 2 * i) / n + Math.random() * 0.6
        const dist = 34 + Math.random() * 30
        span.style.left = e.clientX / pageZoom() + 'px'
        span.style.top = e.clientY / pageZoom() + 'px'
        span.style.setProperty('--dx', Math.cos(angle) * dist + 'px')
        span.style.setProperty('--dy', (Math.sin(angle) * dist - 18) + 'px')
        span.style.setProperty('--rot', (Math.random() * 120 - 60) + 'deg')
        const size = 13 + Math.random() * 9 + 'px'
        span.style.width = size
        span.style.height = size
        document.body.appendChild(span)
        span.addEventListener('animationend', () => span.remove(), { once: true })
      }
    }

    document.addEventListener('pointerdown', onDown)
    return () => document.removeEventListener('pointerdown', onDown)
  }, [])

  return null
}
