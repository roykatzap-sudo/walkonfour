import { QuietLink as Link } from '@/components/shared/QuietLink'
import { GroupLink } from '@/components/shared/GroupLink'
import { buildMetadata } from '@/lib/seo'

export const metadata = buildMetadata({
  title: 'הקהילה בדרך',
  description: 'אזור הקהילה של קהילה על ארבע ייפתח בקרוב. בינתיים, כל התוכן והכלים פתוחים וחינמיים.',
  path: '/soon',
  noindex: true,
})

const OPEN = [
  { href: '/businesses', label: 'מדריך בעלי מקצוע' },
  { href: '/breeds', label: 'גזעי הכלבים' },
  { href: '/articles', label: 'מדריכי הגזעים' },
  { href: '/vet', label: 'שאלות על בריאות הכלב' },
  { href: '/tools', label: 'הכלים' },
  { href: '/match', label: 'איזה כלב מתאים לי' },
  { href: '/map', label: 'מפת גינות כלבים' },
]

export default function SoonPage() {
  return (
    <main className="page" style={{ maxWidth: 680, textAlign: 'center' }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/wof/still/05-group-chat.svg"
        alt=""
        width={160}
        height={133}
        style={{ display: 'block', margin: '0 auto 10px', borderRadius: 20 }}
      />
      <span className="section-tag">בקרוב</span>
      <h1 className="page-title" style={{ fontSize: 42 }}>
        אזור הקהילה <span className="grad-text">בדרך אלינו</span>
      </h1>
      <p className="page-sub" style={{ maxWidth: 540, margin: '0 auto 28px' }}>
        העמוד שחיפשתם עוד לא פתוח. כרגע הקהילה נמצאת בקבוצת הפייסבוק שלנו, והתוכן והכלים באתר פתוחים לכולם.
      </p>

      <p style={{ margin: '0 0 28px' }}>
        <GroupLink src="soon" className="btn btn-primary kv-press">לקבוצת הפייסבוק</GroupLink>
      </p>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(180px, 100%), 1fr))',
          gap: 12,
          maxWidth: 560,
          margin: '0 auto 32px',
        }}
      >
        {OPEN.map((o) => (
          <Link
            key={o.href}
            href={o.href}
            className="card"
            style={{ padding: '16px 14px', textDecoration: 'none', color: 'var(--ink)', fontWeight: 800, fontSize: 15.5 }}
          >
            {o.label}
          </Link>
        ))}
      </div>

      <Link href="/" className="btn btn-ghost">← חזרה לדף הבית</Link>
    </main>
  )
}
