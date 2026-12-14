'use client'

import { useEffect, useState, type CSSProperties } from 'react'
import Link from 'next/link'
import { Reveal3D } from '@/components/fx/Reveal3D'
import { POLL_TONE, PollScene } from '@/components/polls/PollScene'
import { pollOfTheDay, polls } from '@/lib/polls'
import '@/app/polls/polls.css'

/** השאלה של היום בעמוד הבית. עמוד הבית נבנה מראש, לכן היום נקבע בדפדפן. */
export function PollTeaser() {
  const [poll, setPoll] = useState(polls[0]!)
  useEffect(() => setPoll(pollOfTheDay()), [])
  const tone = POLL_TONE[poll.slug] ?? POLL_TONE.beach!
  return (
    <section className="kv-section" aria-labelledby="polls-home-heading" style={{ paddingBottom: 0 }}>
      <Reveal3D className="ev-head">
        <div>
          <span className="section-tag">תוצאות בזמן אמת</span>
          <h2 id="polls-home-heading" className="section-title display">השאלה <em>של היום</em></h2>
          <span className="kv-shimmer-line" data-kv-stagger aria-hidden="true" />
        </div>
      </Reveal3D>
      <Link href={`/polls/${poll.slug}`} className="plh" style={{ '--tone': tone.bg, '--deep': tone.deep } as CSSProperties}>
        <PollScene slug={poll.slug} />
        <span className="pl-card">
          <span className="pl-q">{poll.q}</span>
          <span className="pl-go">להצביע ולראות מה ענו כולם</span>
        </span>
      </Link>
    </section>
  )
}
