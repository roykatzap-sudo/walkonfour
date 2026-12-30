/* דף הבית: השאלות שבעלי כלבים מגיעים איתן, עם קישור ישר למדריך.
   רכיב שרת, בלי JavaScript בדפדפן. */
import { QuietLink as Link } from '@/components/shared/QuietLink'
import { getGuide, guides } from '@/lib/guides'
import { Icon, type IconName } from '@/components/shared/Icon'

const PICKS: { slug: string; q: string; icon: IconName }[] = [
  { slug: 'rabies-north-december-2026', q: 'כלבת בגליל ובגולן: איפה זה היה', icon: 'alert' },
  { slug: 'dog-diarrhea', q: 'הכלב משלשל', icon: 'health' },
  { slug: 'dog-itching', q: 'הכלב מתגרד בלי הפסקה', icon: 'paw' },
  { slug: 'dog-sirens-safe-room', q: 'אזעקה, ממ"ד וכלב', icon: 'home' },
  { slug: 'leash-reactivity', q: 'מתפרץ על כלבים ברצועה', icon: 'route' },
  { slug: 'puppy-crying-at-night', q: 'הגור בוכה בלילה', icon: 'moon' },
  { slug: 'does-dog-need-coat', q: 'צריך מעיל בחורף?', icon: 'drop' },
  { slug: 'monthly-dog-cost', q: 'כמה עולה כלב בחודש', icon: 'coin' },
]
const items = PICKS.filter((p) => getGuide(p.slug))

export function HomeGuides() {
  return (
    <section className="hg kv-section" aria-labelledby="hg-h">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <div className="hg-in">
        <span className="section-tag">מדריכים</span>
        <h2 id="hg-h" className="section-title display">מה קורה <em>עם הכלב?</em></h2>
        <ul>
          {items.map((p) => (
            <li key={p.slug}>
              <Link href={`/guides/${p.slug}`}><Icon name={p.icon} size={26} /><span>{p.q}</span></Link>
            </li>
          ))}
        </ul>
        <Link href="/guides" className="btn btn-primary hg-all">חיפוש ב-{guides.length} מדריכים</Link>
      </div>
    </section>
  )
}

const CSS = `
.hg-in { max-width: 1180px; margin: 0 auto; padding: 0 24px; }
.hg ul { list-style: none; margin: 22px 0 24px; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(min(262px, 100%), 1fr)); gap: 12px; }
.hg li a { display: flex; align-items: center; gap: 14px; min-height: 72px; padding: 12px 18px; background: #fff; border: 1px solid rgba(201,154,91,.35); border-radius: 16px; font-size: 18px; font-weight: 800; line-height: 1.35; color: #2a2018; text-decoration: none; transition: transform .14s ease-out, border-color .14s ease-out; }
.hg li a svg { flex: none; color: #8a5f2e; }
.hg li a:active { transform: scale(.98); }
.hg li a:focus-visible { outline: 3px solid #5c3d17; outline-offset: 2px; }
.hg-all { min-height: 52px; }
@media (hover: hover) and (pointer: fine) { .hg li a:hover { border-color: #8a5f2e; } }
@media (max-width: 640px) { .hg-in { padding: 0 18px; } .hg ul { grid-template-columns: 1fr; gap: 10px; } .hg li a { min-height: 62px; } .hg-all { width: 100%; justify-content: center; } }
@media (prefers-reduced-motion: reduce) { .hg li a { transition: none; } }
`
