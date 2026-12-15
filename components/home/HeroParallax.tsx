'use client'

import { useEffect, useRef, type ReactNode } from 'react'

/**
 * שכבה בראש עמוד הבית שזזה בקצב שונה מהעמוד בזמן גלילה. transform בלבד, פעם אחת לפריים.
 * y = כמה פיקסלים היא זזה עד שהפתיח יוצא מהמסך, grow = כמה היא גדלה. מכבד הפחתת תנועה.
 */
export function HeroParallax({ className, y, grow = 0, children }: { className: string; y: number; grow?: number; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = document.documentElement
    if (
      root.dataset.reduceMotion === '1' ||
      root.classList.contains('kv-a11y-reduce-motion') ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) return

    let raf = 0
    const onScroll = () => {
      if (raf) return
      raf = requestAnimationFrame(() => {
        raf = 0
        const p = Math.min(Math.max(window.scrollY / window.innerHeight, 0), 1.2)
        if (ref.current) ref.current.style.transform = `translate3d(0, ${(y * p).toFixed(2)}px, 0) scale(${(1 + grow * p).toFixed(4)})`
      })
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [y, grow])

  return <div ref={ref} className={className}>{children}</div>
}
