import { GroupLink } from '@/components/shared/GroupLink'

/* הזמנה קצרה לקבוצת הפייסבוק: שאלה אחת שקשורה למה שרואים מעליה, וכפתור.
   לשימוש מתחת לתוצאה של כלי ובתוך עמודי תוכן. הגובה קבוע ולא תלוי בתוצאה,
   והרכיב תמיד נמצא מתחתיה, כך ששום דבר לא זז. */
export function GroupAsk({ q, src, cta = 'לקבוצת הפייסבוק' }: { q: string; src: string; cta?: string }) {
  return (
    <aside className="gask no-print" aria-label="הזמנה לקבוצת הפייסבוק">
      <p className="gask-q">{q}</p>
      <GroupLink src={src} className="gask-b">{cta}</GroupLink>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
    </aside>
  )
}

const CSS = `
.gask { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 18px; margin: 20px 0; padding: 16px 18px; border-radius: 18px; background: #eef4ff; border: 1px solid rgba(24,119,242,.28); }
.gask-q { flex: 1 1 230px; margin: 0; font-size: 17.5px; line-height: 1.5; font-weight: 800; color: #1b2a44; text-wrap: balance; }
.gask-b { flex: 0 1 auto; display: inline-flex; align-items: center; justify-content: center; min-height: 50px; padding: 8px 22px; border-radius: 14px; background: #1565d8; color: #fff; font-size: 17px; font-weight: 800; text-align: center; text-decoration: none; touch-action: manipulation; transition: transform 160ms cubic-bezier(.23,1,.32,1), filter 160ms ease; }
.gask-b:active { transform: scale(.97); }
.gask-b:focus-visible { outline: 3px solid #241a12; outline-offset: 2px; }
@media (hover: hover) and (pointer: fine) { .gask-b:hover { filter: brightness(1.08); } }
@media (max-width: 520px) { .gask-b { flex: 1 1 100%; } }
@media (prefers-reduced-motion: reduce) { .gask-b { transition: none; } .gask-b:active { transform: none; } }
html.kv-a11y-reduce-motion .gask-b { transition: none; }
`
