'use client'

import { Icon } from '@/components/shared/Icon'

/**
 * שכבת קישוט: כפות שמרחפות ברקע של סקשן. מצוירות מסט האייקונים של האתר, לא אימוג'י.
 * מציבים בתוך אלמנט עם position:relative.
 */
const ITEMS = [
  { top: '12%', left: '8%', size: 40, dur: 8, rot: -18 },
  { top: '70%', left: '14%', size: 30, dur: 10, rot: 14 },
  { top: '22%', left: '82%', size: 46, dur: 9, rot: 20 },
  { top: '60%', left: '88%', size: 34, dur: 11, rot: -12 },
  { top: '82%', left: '60%', size: 36, dur: 12, rot: 8 },
  { top: '8%', left: '52%', size: 28, dur: 9, rot: -8 },
]

export function FloatingPaws({ className = '' }: { className?: string }) {
  return (
    <div className={`paws-layer ${className}`} aria-hidden="true">
      {ITEMS.map((it, i) => (
        <span
          key={i}
          style={{
            top: it.top,
            left: it.left,
            color: 'var(--brand-dark)',
            animationDuration: `${it.dur}s`,
            animationDelay: `${i * 0.6}s`,
          }}
        >
          <Icon name="paw" size={it.size} style={{ display: 'block', fill: 'currentColor', transform: `rotate(${it.rot}deg)` }} />
        </span>
      ))}
    </div>
  )
}
