'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'

/** נדלק אחרי הטעינה הראשונה. משתנה של המודול, ולכן שורד בין ניווטים. */
let hasLoaded = false

/**
 * Template - רץ מחדש בכל ניווט (בניגוד ל-layout שנשאר). עוטף כל עמוד
 * באנימציית כניסה עדינה (.route-fade) כדי שהמעבר בין עמודים ירגיש חלק.
 * מכבד prefers-reduced-motion (האנימציה מכובה ב-CSS).
 *
 * בטעינה הראשונה אין אנימציה: מי שמגיע מגוגל או מפייסבוק צריך לראות את
 * התשובה מיד, ועמוד שמתחיל ב-opacity 0 מעכב את הציור הראשון (LCP).
 */
export default function Template({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  useEffect(() => {
    hasLoaded = true
  }, [])
  return (
    <div key={pathname} className={hasLoaded ? 'route-fade' : undefined}>
      {children}
    </div>
  )
}
