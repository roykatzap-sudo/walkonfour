'use client'

import { useEffect, useState } from 'react'
import { QuietLink as Link } from '@/components/shared/QuietLink'
import { votesLabel } from '@/lib/polls'
import { hasVoted } from './pollStore'

/** רשימת סקרים עם מספר ההצבעות בזמן אמת. בלי חיבור פשוט לא מוצג מספר. */
export function PollList({ items }: { items: { slug: string; q: string }[] }) {
  const [totals, setTotals] = useState<Record<string, number> | null>(null)
  const [mine, setMine] = useState<string[]>([])

  useEffect(() => {
    setMine(items.filter((p) => hasVoted(p.slug)).map((p) => p.slug))
    const load = () => {
      if (document.visibilityState !== 'visible') return
      fetch('/api/polls').then((r) => r.json()).then((d) => { if (d.ok) setTotals(d.totals) }).catch(() => {})
    }
    load()
    const timer = window.setInterval(load, 15_000)
    return () => window.clearInterval(timer)
  }, [items])

  return (
    <ul className="pl-list">
      {items.map((p) => (
        <li key={p.slug}>
          <Link href={`/polls/${p.slug}`}>
            <span className="pl-lq">{p.q}</span>
            <span className="pl-lm">
              {mine.includes(p.slug) && <span className="pl-tag">הצבעתם</span>}
              {totals && <span>{votesLabel(totals[p.slug] ?? 0)}</span>}
              {!totals && !mine.includes(p.slug) && <span>להצבעה</span>}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
