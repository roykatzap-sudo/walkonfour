'use client'

import { useEffect, useState } from 'react'
import { PollVote } from '@/components/polls/PollVote'
import { pollOfTheDay, type Poll } from '@/lib/polls'
import '@/app/polls/polls.css'

/** השאלה של היום בראש עמוד הבית, עם הצבעה במקום. עמוד הבית נבנה מראש, לכן היום נקבע בדפדפן;
    עד אז נשמר מקום בגובה הכרטיס, כדי שהעמוד לא יקפוץ. */
export function HomePoll() {
  const [poll, setPoll] = useState<Poll | null>(null)
  useEffect(() => setPoll(pollOfTheDay()), [])
  return (
    <div className="hp">
      {poll ? <PollVote poll={poll} key={poll.slug} heading="h2" compact /> : <div className="hp-wait" aria-hidden="true" />}
    </div>
  )
}
