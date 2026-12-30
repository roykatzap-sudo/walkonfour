import { QuietLink as Link } from '@/components/shared/QuietLink'
import { buildMetadata } from '@/lib/seo'
import { GroupLink } from '@/components/shared/GroupLink'
import { Icon, type IconName } from '@/components/shared/Icon'
import { FloatingShapes } from '@/components/fx/FloatingShapes'
import { WaitlistForm } from '@/components/waitlist/WaitlistForm'
import { waitlistConfigured, waitlistCount, publicWaitlistCount } from '@/lib/waitlist'

export const metadata = buildMetadata({
  title: 'עדכון במייל כשאזור הקהילה ייפתח',
  description:
    'אזור החברים באתר עוד בהקמה. אפשר להשאיר מייל ולקבל עדכון כשייפתח. הקהילה עצמה נמצאת היום בקבוצת הפייסבוק.',
  path: '/waitlist',
})

export const dynamic = 'force-dynamic'

// מתחת לסף הזה לא מציגים מספר - מספר קטן פוגע בהמרה. תואם ל-WaitlistForm.

// דברים שאנחנו רוצים לבנות. אף אחד מהם עוד לא קיים, והכותרת בעמוד אומרת את זה.
const INSIDE: [IconName, string, string][] = [
  ['tag', 'קנייה משותפת', 'הזמנה משותפת של מזון וציוד. עוד לא התחלנו, ונבדוק קודם אם יש מספיק עניין.'],
  ['calendar', 'מפגשים לפי עיר', 'טיולים ומפגשים שאנשים מהעיר יפתחו בעצמם.'],
  ['checklist', 'המלצות לפי עיר', 'מה שווה ומה לא, מאנשים שגרים שם.'],
]

export default async function WaitlistPage() {
  const configured = waitlistConfigured()
  const count = publicWaitlistCount(await waitlistCount())

  return (
    <main className="page" style={{ maxWidth: 640 }}>
      {/* HERO */}
      <div style={{ position: 'relative', overflow: 'hidden', borderRadius: 28, padding: '6px 4px 14px', marginBottom: 12 }}>
        <FloatingShapes />
        <div style={{ position: 'relative', zIndex: 2, textAlign: 'center' }}>
          <span className="section-tag">הקהילה · בהקמה</span>
          <h1 className="page-title" style={{ fontSize: 42 }}>
            רוצים לדעת כשנפתח משהו בעיר שלכם?
          </h1>
          <p className="page-sub" style={{ maxWidth: 520, margin: '0 auto', fontSize: 17, color: 'var(--text-muted)', lineHeight: 1.7 }}>
            אזור הקהילה באתר עוד לא פתוח. השאירו מייל, ונעדכן כשייפתח.
            מחפשים את הקהילה? היא כבר כאן, בקבוצת הפייסבוק.
          </p>
          <p style={{ margin: '18px 0 0' }}>
            <GroupLink src="waitlist-top" className="btn btn-primary kv-press">לקבוצת הפייסבוק</GroupLink>
          </p>
        </div>
      </div>

      {/* טופס / בקרוב */}
      <section style={{ background: '#fff', border: '1px solid rgba(201,154,91,.2)', borderRadius: 22, padding: '24px 22px', marginBottom: 28, boxShadow: '0 14px 40px rgba(42,32,24,.08)' }}>
        {configured ? (
          <>
            <div style={{ textAlign: 'center', marginBottom: 14, fontSize: 14.5, fontWeight: 800, color: 'var(--brand-dark)' }}>
              {count !== null
                ? `${count.toLocaleString('he-IL')} בעלי כלבים כבר ברשימה`
                : 'הרשימה פתוחה'}
            </div>
            <WaitlistForm initialCount={count} />
          </>
        ) : (
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 20, fontWeight: 900, color: 'var(--ink)' }}>רשימת ההמתנה נפתחת ממש בקרוב</div>
            <p style={{ fontSize: 15, color: 'var(--text-muted)', marginTop: 6, lineHeight: 1.6 }}>
              בינתיים התוכן והכלים באתר פתוחים:
            </p>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center', marginTop: 16 }}>
              <Link href="/cities" className="btn btn-primary">מה יש בעיר שלי</Link>
              <Link href="/match" className="btn btn-ghost">איזה כלב מתאים לי</Link>
            </div>
          </div>
        )}
      </section>

      {/* שורת אמון - הבטחות פשוטות, בלי מספרים מומצאים */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center', margin: '-14px 0 30px' }}>
        {([
          ['shield', 'הפרטים שלכם לא נמכרים ולא מתפרסמים'],
          ['megaphone', 'עדכון כשאזור הקהילה ייפתח'],
        ] as [IconName, string][]).map(([icon, label]) => (
          <span
            key={label}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 7,
              background: '#fff', border: '1px solid rgba(201,154,91,.22)',
              borderRadius: 999, padding: '8px 16px',
              fontSize: 14, fontWeight: 700, color: 'var(--ink)',
              boxShadow: '0 4px 14px rgba(42,32,24,.05)',
            }}
          >
            <Icon name={icon} size={18} />
            {label}
          </span>
        ))}
      </div>

      {/* מה קורה בפנים */}
      <h2 style={{ fontSize: 24, fontWeight: 900, color: 'var(--ink)', textAlign: 'center', margin: '0 0 18px' }}>מה אנחנו רוצים לבנות</h2>
      <div style={{ display: 'grid', gap: 12 }}>
        {INSIDE.map(([icon, title, desc]) => (
          <div key={title} className="kv-lift" style={{ display: 'flex', gap: 14, background: '#fff', border: '1px solid rgba(201,154,91,.18)', borderRadius: 16, padding: '16px 18px' }}>
            <div style={{ flexShrink: 0, color: 'var(--brand-dark)' }} aria-hidden="true"><Icon name={icon} size={28} /></div>
            <div>
              <div style={{ fontWeight: 900, fontSize: 16.5, color: 'var(--ink)' }}>{title}</div>
              <div style={{ fontSize: 14.5, color: 'var(--text-muted)', marginTop: 3, lineHeight: 1.6 }}>{desc}</div>
            </div>
          </div>
        ))}
      </div>

      <p style={{ textAlign: 'center', margin: '28px 0 0' }}>
        <GroupLink src="waitlist-page" className="btn btn-dark kv-press">לקבוצת הפייסבוק</GroupLink>
      </p>

      {/* בינתיים - מה שכבר חי */}
      <section style={{ marginTop: 32, textAlign: 'center' }}>
        <p style={{ fontSize: 15, color: 'var(--text-muted)', marginBottom: 12 }}>בינתיים, כל אלה כבר פתוחים:</p>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
          <Link href="/breeds" className="chip3d" style={{ textDecoration: 'none' }}>מדריכי גזעים</Link>
          <Link href="/map" className="chip3d" style={{ textDecoration: 'none' }}>מפת גינות</Link>
          <Link href="/walks" className="chip3d" style={{ textDecoration: 'none' }}>מסלולי טיול</Link>
          <Link href="/dog-food-prices" className="chip3d" style={{ textDecoration: 'none' }}>מחירון מזון</Link>
          <Link href="/cities" className="chip3d" style={{ textDecoration: 'none' }}>מדריכי ערים</Link>
        </div>
      </section>
    </main>
  )
}
