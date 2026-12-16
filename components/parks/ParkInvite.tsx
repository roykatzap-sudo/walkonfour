'use client'

import { useState } from 'react'
import { GroupLink } from '@/components/shared/GroupLink'
import { PageArt } from '@/components/shared/PageArt'

/* הזמנה לקבוצה ליד רשימת גינות. אפשר להעתיק שאלה מוכנה ולהדביק אותה בקבוצה. */
export function ParkInvite({ title, question, src }: { title: string; question: string; src: string }) {
  const [note, setNote] = useState('')

  async function copy() {
    try {
      // יש דפדפנים שבהם הבקשה נתקעת בלי תשובה, ואז הכפתור נראה שבור.
      await Promise.race([
        navigator.clipboard.writeText(question),
        new Promise((_, no) => window.setTimeout(() => no(new Error('timeout')), 1200)),
      ])
      setNote('השאלה הועתקה. עכשיו אפשר להדביק אותה בקבוצה.')
    } catch {
      setNote(`אפשר להעתיק מכאן: ${question}`)
    }
  }

  return (
    <aside className="park-invite" aria-label="הזמנה לקבוצה, לפי הגינה">
      <div className="park-invite-row">
        <div>
          <p className="park-invite-t">{title}</p>
          <p className="park-invite-s">שאלו בקבוצה על צל, מים וגדר. מתי אתם יוצאים לא צריך לכתוב.</p>
        </div>
        <PageArt name="01-park-pals" size="sm" lazy />
      </div>
      <div className="park-invite-btns">
        <GroupLink src={src} className="park-invite-go">לקבוצה בפייסבוק</GroupLink>
        <button type="button" className="park-invite-copy" onClick={copy}>העתקת שאלה מוכנה</button>
      </div>
      <p className="park-invite-note" role="status" aria-live="polite">{note}</p>
    </aside>
  )
}
