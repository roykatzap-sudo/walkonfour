'use client'

import { createElement, useEffect, useRef, useState } from 'react'

/** האם המשתמש ביקש להפחית תנועה (prefers-reduced-motion). בטוח ל-SSR. */
function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false
  if (document.documentElement.classList.contains('kv-a11y-reduce-motion')) return true
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

interface Props extends React.HTMLAttributes<HTMLElement> {
  children: React.ReactNode
  delay?: 1 | 2 | 3 | 4
  as?: 'div' | 'section' | 'span' | 'li'
}

/**
 * חשיפה בגלילה. התוכן יוצא מהשרת גלוי, ורק מה שנמצא מתחת למסך מוסתר אחרי הטעינה
 * ונחשף בגלילה. כך תוכן שכבר רואים לא מחכה ל-JavaScript, ובלי JavaScript שום דבר לא נעלם.
 */
export function Reveal3D({ children, delay, className = '', as = 'div', ...rest }: Props) {
  const ref = useRef<HTMLElement>(null)
  const [show, setShow] = useState(true)

  useEffect(() => {
    const el = ref.current
    // הפחתת תנועה, או שהתוכן כבר במסך (או מעליו): נשאר גלוי, בלי אנימציה.
    if (!el || prefersReducedMotion() || el.getBoundingClientRect().top < window.innerHeight) return
    setShow(false)
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setShow(true)
          obs.disconnect()
        }
      },
      // לא אחוז מהגובה: בקטע ארוך (טבלה של 64 שורות) האחוז לא מושג במסך נמוך, והתוכן נשאר מוסתר
      { threshold: 0, rootMargin: '0px 0px -60px 0px' }
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  return createElement(
    as,
    {
      ...rest,
      ref,
      className: `rv3d${delay ? ` d${delay}` : ''}${show ? ' in' : ''} ${className}`.trim(),
    },
    children
  )
}
