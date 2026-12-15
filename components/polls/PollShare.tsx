'use client'

import { useState } from 'react'
import { communities } from '@/lib/communities'
import { CITY_MIN_VOTES, type Poll, type PollResults } from '@/lib/polls'

/* אחרי ההצבעה: התמונה של העיר מול כל הארץ (מהנתונים האמיתיים, /og/duel), ושליחה
   בוואטסאפ או בפייסבוק עם הקישור הקצר של העיר. מי שמקבל את הקישור רואה את אותה
   תמונה בתצוגה המקדימה, ונכנס לסקר עם העיר כבר מסומנת. */

const SITE = 'https://walkonfour.org'

export function PollShare({ poll, results, city }: { poll: Poll; results: PollResults | null; city: string }) {
  const [copied, setCopied] = useState(false)
  const name = communities.find((c) => c.slug === city)?.name
  if (!name) return null

  const n = results?.cities[city]?.n ?? 0
  const ready = n >= CITY_MIN_VOTES
  const link = (s: 'wa' | 'fb' | 'link') => `${SITE}/p/${poll.slug}/${city}?s=${s}`
  const text = ready
    ? `${poll.q} ככה עונים ב${name} מול כל הארץ. ומה אתם אומרים?`
    : `${poll.q} חסרות עוד ${CITY_MIN_VOTES - n === 1 ? 'הצבעה אחת' : `${CITY_MIN_VOTES - n} הצבעות`} מ${name} כדי לראות אם אצלנו חושבים אחרת מכל הארץ. לחיצה אחת:`
  // הכתובת משתנה כשהמספרים משתנים, כדי שהתמונה בעמוד תתעדכן אחרי כל הצבעה חדשה.
  const img = `/og/duel?s=${poll.slug}&c=${city}&v=${n}-${results?.total ?? 0}`
  const alt = ready ? `${name} מול כל הארץ: התוצאות של השאלה "${poll.q}"` : `${name} מול כל הארץ: חסרות עוד ${CITY_MIN_VOTES - n} הצבעות מ${name}`

  async function copy() {
    try {
      await navigator.clipboard.writeText(`${text}\n${link('link')}`)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2200)
    } catch {
      /* הדפדפן חסם את ההעתקה. שני הכפתורים האחרים עדיין עובדים */
    }
  }

  return (
    <section className="ps" aria-labelledby="ps-h">
      <h2 id="ps-h">{ready ? `ככה זה נראה כשמשתפים` : `מכירים עוד אנשים מ${name}?`}</h2>
      <p className="ps-p">{ready ? 'זו התמונה שתופיע בהודעה, עם המספרים של עכשיו.' : 'שלחו להם את הקישור. התמונה הזו תופיע בהודעה.'}</p>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="ps-img" src={img} alt={alt} width={1200} height={630} loading="lazy" decoding="async" />
      <div className="ps-btns">
        <a className="ps-b ps-wa" href={`https://wa.me/?text=${encodeURIComponent(`${text}\n${link('wa')}`)}`} target="_blank" rel="noopener noreferrer">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true" focusable="false">
            <path d="M17.47 14.38c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.78-1.47-1.75-1.65-2.05-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.53.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.6-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.75-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35ZM12.04 21.5h-.01a9.4 9.4 0 0 1-4.8-1.32l-.34-.2-3.57.93.96-3.47-.23-.36a9.38 9.38 0 0 1-1.44-5.01c0-5.18 4.23-9.4 9.43-9.4a9.36 9.36 0 0 1 9.42 9.41c0 5.18-4.23 9.4-9.42 9.4Zm8.01-17.42A11.28 11.28 0 0 0 12.03.75C5.8.75.75 5.8.75 12.02c0 1.99.52 3.93 1.51 5.64L.66 23.25l5.72-1.5a11.3 11.3 0 0 0 5.65 1.44h.01c6.22 0 11.28-5.06 11.28-11.27 0-3.01-1.17-5.84-3.3-7.97Z" />
          </svg>
          לשלוח בוואטסאפ
          <span className="kv-sr-only"> (נפתח בחלון חדש)</span>
        </a>
        <a className="ps-b ps-fb" href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(link('fb'))}`} target="_blank" rel="noopener noreferrer">
          לשתף בפייסבוק
          <span className="kv-sr-only"> (נפתח בחלון חדש)</span>
        </a>
        <button type="button" className="ps-b ps-cp" onClick={copy} aria-live="polite">{copied ? 'הקישור הועתק' : 'להעתיק את הקישור'}</button>
      </div>
    </section>
  )
}
