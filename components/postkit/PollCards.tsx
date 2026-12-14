'use client'

import { useEffect, useState } from 'react'
import { CARD_MIN_VOTES, votesLabel } from '@/lib/polls'
import type { KitPost } from '@/lib/postKit'
import { KitCard } from './KitCard'

/* תוצאות הסקרים כתמונה לפוסט. התמונה נטענת פעם אחת, ואותו קובץ הוא גם מה
   שרואים וגם מה שמורידים. התיאור שלה מגיע איתה, ולכן המספרים תמיד זהים. */

const slugOf = (p: KitPost) => p.id.replace(/^poll-/, '')

export function PollCards({ posts }: { posts: KitPost[] }) {
  const [totals, setTotals] = useState<Record<string, number> | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    fetch('/api/polls')
      .then((r) => r.json())
      .then((d) => (d.ok ? setTotals(d.totals) : setFailed(true)))
      .catch(() => setFailed(true))
  }, [])

  if (failed) return <p className="pk-hint" role="alert">התוצאות לא נטענו. רעננו את העמוד ונסו שוב.</p>
  if (!totals) return <p className="pk-hint">טוען תוצאות</p>

  const votes = (p: KitPost) => totals[slugOf(p)] ?? 0
  const ready = posts.filter((p) => votes(p) >= CARD_MIN_VOTES).sort((a, b) => votes(b) - votes(a))
  const waiting = posts.filter((p) => votes(p) < CARD_MIN_VOTES).sort((a, b) => votes(b) - votes(a))

  return (
    <>
      {ready.map((p) => <PollCard key={p.id} p={p} />)}
      {waiting.length > 0 && (
        <section className="pk-wait" aria-labelledby="pk-wait-h">
          <h2 id="pk-wait-h">עוד אין מספיק הצבעות לכרטיס</h2>
          <p>כרטיס תוצאות נפתח מ-{CARD_MIN_VOTES} הצבעות. אחוזים ממעט אנשים מטעים.</p>
          <ul>
            {waiting.map((p) => (
              <li key={p.id}><a href={`/polls/${slugOf(p)}`}>{p.label}</a><span>{votesLabel(votes(p))}</span></li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}

function PollCard({ p }: { p: KitPost }) {
  const [card, setCard] = useState<{ image: string; alt: string } | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let url = ''
    let gone = false
    fetch(p.image)
      .then(async (res) => {
        if (!res.ok) throw new Error(String(res.status))
        const blob = await res.blob()
        if (gone) return
        url = URL.createObjectURL(blob)
        setCard({ image: url, alt: decodeURIComponent(res.headers.get('X-Card-Alt') ?? '') })
      })
      .catch(() => { if (!gone) setFailed(true) })
    return () => {
      gone = true
      if (url) URL.revokeObjectURL(url)
    }
  }, [p.image])

  if (failed) return <p className="pk-hint" role="alert">התמונה של &quot;{p.label}&quot; לא נטענה. רעננו את העמוד ונסו שוב.</p>
  if (!card) return <p className="pk-hint">מכין את התמונה של &quot;{p.label}&quot;</p>
  return <KitCard p={{ ...p, ...card }} />
}
