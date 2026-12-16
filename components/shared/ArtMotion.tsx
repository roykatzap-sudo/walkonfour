'use client'

import { useEffect, useRef, useState } from 'react'

/** בקשה להפחית תנועה: מהמכשיר, או מהמתג בתפריט הנגישות של האתר. */
export function wantsStill(): boolean {
  const root = document.documentElement
  return root.dataset.reduceMotion === '1'
    || root.classList.contains('kv-a11y-reduce-motion')
    || window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/**
 * איור שזז פעם אחת, רק כשהוא באמת נכנס למסך. עד אז מוצג אותו איור בלי תנועה
 * (זו גם נקודת ההתחלה של האנימציה, ולכן ההחלפה לא נראית).
 * הדלקת "הפחתת תנועה" בתפריט הנגישות עוצרת אותו מיד.
 */
export function ArtMotion({ still, moving, width, height, lazy }: { still: string; moving: string; width: number; height: number; lazy: boolean }) {
  const ref = useRef<HTMLImageElement>(null)
  const [play, setPlay] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return
      io.disconnect()
      if (!wantsStill()) setPlay(true)
    }, { threshold: 0.6 })
    io.observe(el)
    const mo = new MutationObserver(() => { if (wantsStill()) setPlay(false) })
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-reduce-motion'] })
    return () => { io.disconnect(); mo.disconnect() }
  }, [])

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img ref={ref} src={play ? moving : still} alt="" width={width} height={height} loading={lazy ? 'lazy' : 'eager'} decoding="async" />
  )
}
