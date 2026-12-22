import type { ReactNode } from 'react'
import { GroupLink } from '@/components/shared/GroupLink'
import { GROUP_INVITES_ON } from '@/lib/social'

/* הזמנה קצרה לקבוצת הפייסבוק: שאלה אחת שקשורה למה שרואים מעליה, וכפתור.
   זה הרכיב היחיד להזמנה בתוך תוכן. ליד רשימת גינות משתמשים ב-ParkInvite, ובסוף עמוד ב-JoinCommunityCard.
   לשימוש מתחת לתוצאה של כלי ובתוך עמודי תוכן. הגובה קבוע ולא תלוי בתוצאה,
   והרכיב תמיד נמצא מתחתיה, כך ששום דבר לא זז. */
export function GroupAsk({ q, src, cta = 'לקבוצת הפייסבוק', href, art }: { q: string; src: string; cta?: string; href?: string; art?: ReactNode }) {
  if (!GROUP_INVITES_ON) return null
  return (
    <aside className="gask no-print" aria-label={q}>
      {art}
      <p className={q.length > 80 ? 'gask-q gask-long' : 'gask-q'}>{q}</p>
      <GroupLink src={src} href={href} className="gask-b">{cta}</GroupLink>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
    </aside>
  )
}

const CSS = `
.gask { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 18px; margin: 20px 0; padding: 16px 18px; border-radius: 18px; background: #eef4ff; border: 1px solid rgba(24,119,242,.28); }
.gask-q { flex: 1 1 230px; margin: 0; font-size: 17.5px; line-height: 1.5; font-weight: 800; color: #1b2a44; text-wrap: balance; }
.gask-long { font-weight: 600; font-size: 17px; line-height: 1.6; text-wrap: pretty; }
.gask-b { flex: 0 1 auto; display: inline-flex; align-items: center; justify-content: center; min-height: 50px; padding: 8px 22px; border-radius: 14px; background: #1565d8; color: #fff; font-size: 17px; font-weight: 800; text-align: center; text-decoration: none; touch-action: manipulation; transition: transform 160ms cubic-bezier(.23,1,.32,1), filter 160ms ease; }
.gask-b:active { transform: scale(.97); }
.gask-b:focus-visible { outline: 3px solid #241a12; outline-offset: 2px; }
@media (hover: hover) and (pointer: fine) { .gask-b:hover { filter: brightness(1.08); } }
@media (max-width: 520px) { .gask-b { flex: 1 1 100%; } }
@media (prefers-reduced-motion: reduce) { .gask-b { transition: none; } .gask-b:active { transform: none; } }
html.kv-a11y-reduce-motion .gask-b { transition: none; }
`
