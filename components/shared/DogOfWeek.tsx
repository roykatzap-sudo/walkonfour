import { GroupLink } from '@/components/shared/GroupLink'
import { Icon } from '@/components/shared/Icon'
import { WEEKLY_DOG } from '@/lib/social'

/** כרטיס "הכלב של השבוע". נותן סיבה ברורה להיכנס לקבוצה, ומוביל ישר לפוסט של המועמדים. */
export function DogOfWeek({ src }: { src: string }) {
  if (!WEEKLY_DOG.on) return null
  return (
    <section className="dow" aria-labelledby={`dow-${src}`}>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <span className="dow-ic" aria-hidden="true"><Icon name="paw" size={34} /></span>
      <div className="dow-tx">
        <h2 id={`dow-${src}`}>מחפשים את הכלב של השבוע</h2>
        <p>מעלים בקבוצה תמונה, שם, ומשפט אחד על הכלב. חברי הקבוצה בוחרים, והנבחר מקבל פוסט משלו.</p>
      </div>
      <GroupLink src={src} href={WEEKLY_DOG.post} className="dow-btn kv-press">להעלות את הכלב שלכם</GroupLink>
    </section>
  )
}

const CSS = `
.dow { display: flex; align-items: center; gap: 20px; flex-wrap: wrap; margin: 0 0 44px; padding: 24px 26px; border-radius: 22px; background: #fdf1d8; border: 1.5px solid #c99a3b; }
.dow-ic { flex: none; width: 64px; height: 64px; border-radius: 50%; display: grid; place-items: center; background: #241a12; color: #e8c887; }
.dow-tx { flex: 1 1 300px; min-width: 0; }
.dow h2 { margin: 0 0 6px; font-size: clamp(22px, 3.4vw, 27px); font-weight: 900; line-height: 1.25; color: #241a12; }
.dow p { margin: 0; font-size: 17.5px; line-height: 1.65; color: #3d2c0c; }
.dow-btn { display: inline-flex; align-items: center; justify-content: center; min-height: 54px; box-sizing: border-box; padding: 12px 26px; border-radius: 999px; background: #1565d8; color: #fff; font-weight: 800; font-size: 18px; text-decoration: none; }
.dow-btn:focus-visible { outline: 3px solid #241a12; outline-offset: 3px; }
@media (max-width: 700px) { .dow { padding: 20px 18px; gap: 14px; } .dow-ic { width: 52px; height: 52px; } .dow-tx { flex-basis: 200px; } .dow-btn { width: 100%; } }
`
