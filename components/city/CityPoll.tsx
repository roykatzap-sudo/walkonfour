'use client'

import { useEffect, useState } from 'react'
import { QuietLink as Link } from '@/components/shared/QuietLink'
import { pollOfTheDay, type Poll } from '@/lib/polls'

/* השאלה של היום בעמוד של עיר, עם קישור להצבעה שהעיר כבר מסומנת בו.
   קישור ישיר לעמוד הסקר ולא לכתובת הקצרה /p, כי /p מתייג כל כניסה כ"פוסט בפייסבוק".
   העמוד נבנה מראש, לכן השאלה של היום נקבעת בדפדפן; עד אז הכרטיס שומר את הגובה שלו. */

export function CityPoll({ slug, name }: { slug: string; name: string }) {
  const [poll, setPoll] = useState<Poll | null>(null)
  useEffect(() => setPoll(pollOfTheDay()), [])

  const href = poll
    ? `/polls/${poll.slug}?city=${slug}&utm_source=city_page&utm_campaign=poll-${poll.slug}-${slug}`
    : '/polls'

  return (
    <section className="city-poll" aria-labelledby="city-poll-h">
      <p className="city-poll-tag">השאלה של היום ב{name}</p>
      <h2 id="city-poll-h" className="city-poll-q">{poll ? poll.q : ' '}</h2>
      <div className="city-poll-acts">
        <Link href={href} className="city-poll-go">להצביע מ{name}</Link>
        <Link href="/polls" className="city-poll-all">לכל השאלות</Link>
      </div>
    </section>
  )
}
