'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'

/**
 * מסגרת לטבלה רחבה. כשהטבלה באמת נגללת לצדדים אפשר להגיע אליה ב-Tab ולגלול בחצים.
 * כשהכול נכנס למסך היא לא עוצרת את Tab סתם.
 */
export function ScrollRegion({ className, label, children }: { className: string; label: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const [scrolls, setScrolls] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const check = () => setScrolls(el.scrollWidth > el.clientWidth + 1)
    check()
    const ro = new ResizeObserver(check)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  return (
    <div ref={ref} className={className} {...(scrolls ? { tabIndex: 0, role: 'region', 'aria-label': label } : {})}>
      {children}
    </div>
  )
}
