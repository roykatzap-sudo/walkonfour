'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import type { ComponentProps } from 'react'

/**
 * קישור פנימי שלא מוריד את העמוד הבא מראש.
 *
 * Link הרגיל מוריד כל עמוד שהקישור אליו נכנס למסך. בתפריט ובפוטר יש עשרות קישורים,
 * וכך כל כניסה לאתר בטלפון הורידה כ-350 ק"ב של עמודים שאיש לא ביקש. כאן ההורדה
 * מתחילה רק כשנוגעים בקישור, מרחפים מעליו או מגיעים אליו במקלדת, ולכן המעבר נשאר מהיר.
 */
export function QuietLink({ href, onPointerDown, onPointerEnter, onFocus, ...rest }: ComponentProps<typeof Link>) {
  const router = useRouter()
  const warm = () => {
    if (typeof href === 'string' && href.startsWith('/')) router.prefetch(href)
  }
  return (
    <Link
      {...rest}
      href={href}
      prefetch={false}
      onPointerDown={(e) => { warm(); onPointerDown?.(e) }}
      onPointerEnter={(e) => { if (e.pointerType === 'mouse') warm(); onPointerEnter?.(e) }}
      onFocus={(e) => { if (e.currentTarget.matches(':focus-visible')) warm(); onFocus?.(e) }}
    />
  )
}
