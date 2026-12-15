'use client'

import { useEffect, useState } from 'react'
import { PollVote } from '@/components/polls/PollVote'
import { pollOfTheDay, type Poll } from '@/lib/polls'
import '@/app/polls/polls.css'

/** השאלה של היום בראש עמוד הבית, עם הצבעה במקום. השאלה מגיעה מוכנה מהשרת, ולכן רואים אותה מיד.
    אם העמוד השמור הוא מאתמול, מחליפים לשאלה הנכונה אחרי הטעינה. */
export function HomePoll({ initial }: { initial: Poll }) {
  const [poll, setPoll] = useState(initial)
  useEffect(() => {
    const today = pollOfTheDay()
    if (today.slug !== initial.slug) setPoll(today)
  }, [initial.slug])
  return (
    <div className="hp">
      <PollVote poll={poll} key={poll.slug} heading="h2" compact />
    </div>
  )
}
