import { GroupLink } from '@/components/shared/GroupLink'
import { GROUP_INVITES_ON } from '@/lib/social'
import { PageArt } from '@/components/shared/PageArt'

/* כרטיס הזמנה inline לקבוצת הפייסבוק - מתאים להטמעה באמצע עמודי תוכן
   (מסלולים, גינות, מדריכים). מציג טון ספציפי לפי context. */

type Tone = 'walks' | 'parks' | 'guides' | 'general'

/* הערה: הקבוצה ציבורית. לא מבקשים כתובת או שעות קבועות של טיולים. אין בקופי הזה שום טענה על מספר חברים, על זמני תגובה או על
   דברים שכבר קורים בה. רק שאלה ומה אפשר לכתוב שם. אין להוסיף מספרים שלא נבדקו. */
const COPY: Record<Tone, { title: string; sub: string; cta: string }> = {
  walks: {
    title: 'הייתם באחד המקומות? ספרו בקבוצה',
    sub: 'כתבו בקבוצת הפייסבוק שלנו איך היה: צל, מים, ומה כדאי לדעת לפני שיוצאים. כל עדכון עוזר למי שיוצא אחריכם.',
    cta: 'לקבוצת הפייסבוק',
  },
  parks: {
    title: 'איזו גינה הכי שווה אצלכם?',
    sub: 'ספרו בקבוצת הפייסבוק שלנו איפה יש צל, איפה הגדר טובה ומה חסר. ככה יודעים לאן כדאי להגיע, ומה לתקן אצלנו במפה.',
    cta: 'לקבוצת הפייסבוק',
  },
  guides: {
    title: 'נשארה לכם שאלה?',
    sub: 'שאלו אותה בקבוצת הפייסבוק של קהילה על ארבע. כתבו בן כמה הכלב ומה כבר ניסיתם. במצב רפואי פונים לווטרינר.',
    cta: 'לשאול בקבוצת הפייסבוק',
  },
  general: {
    title: 'קבוצת הפייסבוק שלנו',
    sub: 'קבוצה לבעלי כלבים מכל הארץ: שואלים, ממליצים לפי עיר, ומבקשים מה שחסר באתר.',
    cta: 'להצטרף לקבוצת הפייסבוק',
  },
}


export function JoinCommunityCard({ tone = 'general', src, title, sub, cta }: { tone?: Tone; src?: string; title?: string; sub?: string; cta?: string }) {
  if (!GROUP_INVITES_ON) return null
  const c = { ...COPY[tone], ...(title && { title }), ...(sub && { sub }), ...(cta && { cta }) }
  return (
    <aside
      style={{
        margin: '40px 0',
        padding: '28px 24px',
        borderRadius: 22,
        background: 'linear-gradient(135deg, #1565d8 0%, #0f55c0 100%)',
        color: '#fff',
        textAlign: 'center',
        boxShadow: '0 18px 50px rgba(24,119,242,.28)',
        position: 'relative',
        overflow: 'hidden',
      }}
      aria-label="הזמנה לקבוצת הפייסבוק"
    >
      <div className="page-art-center"><PageArt name="05-group-chat" lazy /></div>
      <h3 style={{ fontSize: 22, fontWeight: 900, margin: '6px 0 8px', color: '#fff', letterSpacing: '-.3px' }}>{c.title}</h3>
      <p style={{ fontSize: 15.5, color: 'rgba(255,255,255,.94)', maxWidth: 520, margin: '0 auto', lineHeight: 1.65 }}>{c.sub}</p>
      <GroupLink
        src={src ?? (tone === 'guides' ? 'guide-end' : `card-${tone}`)}
        className="kv-press"
        style={{
          display: 'inline-block',
          marginTop: 18,
          background: '#fff',
          color: '#1565d8',
          padding: '13px 28px',
          borderRadius: 999,
          fontWeight: 900,
          fontSize: 16,
          textDecoration: 'none',
          boxShadow: '0 6px 16px rgba(0,0,0,.18)',
        }}
      >
        {c.cta}
      </GroupLink>
    </aside>
  )
}
