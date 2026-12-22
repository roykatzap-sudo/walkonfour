'use client'

import { useState } from 'react'
import { GroupLink } from '@/components/shared/GroupLink'
import { GROUP_INVITES_ON } from '@/lib/social'
import { PageArt } from '@/components/shared/PageArt'

/* הזמנה לקבוצה ליד רשימת גינות. אפשר להעתיק שאלה מוכנה ולהדביק אותה בקבוצה. */
export function ParkInvite({ title, question, src, href }: { title: string; question: string; src: string; href?: string }) {
  const [note, setNote] = useState('')
  if (!GROUP_INVITES_ON) return null

  async function copy() {
    try {
      // יש דפדפנים שבהם הבקשה נתקעת בלי תשובה, ואז הכפתור נראה שבור.
      await Promise.race([
        navigator.clipboard.writeText(question),
        new Promise((_, no) => window.setTimeout(() => no(new Error('timeout')), 1200)),
      ])
      setNote('השאלה הועתקה. עכשיו אפשר להדביק אותה בקבוצה.')
    } catch {
      setNote('הדפדפן לא נתן להעתיק. אפשר לסמן את השאלה שלמעלה ולהעתיק אותה.')
    }
  }

  return (
    <aside className="park-invite" aria-label="הזמנה לקבוצה, לפי הגינה">
      <div className="park-invite-row">
        <div>
          <p className="park-invite-t">{title}</p>
          <p className="park-invite-s">שאלה מוכנה לקבוצה, בלי לכתוב מתי אתם יוצאים:</p>
        </div>
        <PageArt name="01-park-pals" size="sm" lazy />
      </div>
      <p className="park-invite-q">{question}</p>
      <div className="park-invite-btns">
        <GroupLink src={src} href={href} className="park-invite-go">לקבוצה בפייסבוק</GroupLink>
        <button type="button" className="park-invite-copy" onClick={copy}>העתקת השאלה</button>
      </div>
      <p className="park-invite-note" role="status" aria-live="polite">{note}</p>
    </aside>
  )
}
