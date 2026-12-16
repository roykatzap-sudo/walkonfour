import { QuietLink as Link } from '@/components/shared/QuietLink'
import type { CSSProperties } from 'react'
import { SuggestButton } from '@/components/fx/SuggestButton'
import { GroupLink } from '@/components/shared/GroupLink'

// קיבוץ קישורי הפוטר לעמודות עם כותרת - קריאות טובה יותר לקהל 40+
const footerGroupStyle: CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 4,
  minWidth: 150,
}
const footerHeadingStyle: CSSProperties = {
  fontSize: 14,
  fontWeight: 800,
  color: 'var(--brand-light)',
  letterSpacing: '.02em',
  marginBottom: 6,
}
// override ל-kv-footer-links: עמודה אנכית במקום שורה, מרווח קטן יותר
const footerColStyle: CSSProperties = {
  flexDirection: 'column',
  alignItems: 'flex-start',
  gap: 2,
}

export function Footer() {
  const year = new Date().getFullYear()
  return (
    <footer className="kv-footer" data-kv-stagger>
      <div className="kv-footer-logo kv-reveal">
        קהילה על <em>ארבע</em>
      </div>

      {/* CTA ראשי - קבוצת הפייסבוק, נוכח בכל עמוד */}
      <GroupLink
        src="footer"
        className="kv-footer-fb kv-press kv-glow kv-reveal"
        style={{
          display: 'inline-flex', alignItems: 'center', gap: 10, minHeight: 50,
          background: '#1565d8', color: '#fff', fontWeight: 900, fontSize: 16,
          padding: '12px 26px', borderRadius: 999, textDecoration: 'none',
          margin: '6px 0 8px', boxShadow: '0 8px 22px rgba(24,119,242,.3)',
        }}
      >
        <svg viewBox="0 0 24 24" width="20" height="20" fill="#fff" aria-hidden="true"><path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5 3.66 9.15 8.44 9.94v-7.03H7.9v-2.9h2.54V9.85c0-2.51 1.49-3.9 3.78-3.9 1.1 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56v1.88h2.78l-.44 2.9h-2.34V22c4.78-.79 8.44-4.94 8.44-9.94Z"/></svg>
        הצטרפו לקבוצת הפייסבוק
      </GroupLink>

      {/* רשימת ההמתנה - משני */}
      <Link
        href="/waitlist"
        className="kv-press kv-reveal"
        style={{
          display: 'inline-flex', alignItems: 'center', minHeight: 44,
          background: 'transparent', color: 'inherit', fontWeight: 700, fontSize: 14.5,
          padding: '8px 18px', borderRadius: 999, textDecoration: 'none',
          border: '1.5px solid rgba(201,154,91,.55)', margin: '2px 0 18px',
        }}
      >
        רשימת ההמתנה לאתר
      </Link>
      <div className="kv-reveal" style={footerGroupStyle}>
        <div style={footerHeadingStyle} aria-hidden="true">תוכן וקהילה</div>
        <nav className="kv-footer-links" aria-label="ניווט תחתון" style={footerColStyle}>
          <Link href="/search" className="kv-underline">חיפוש באתר</Link>
          <Link href="/emergency" className="kv-underline">מצבי חירום</Link>
          <Link href="/whats-new" className="kv-underline">מה חדש</Link>
          <Link href="/waitlist" className="kv-underline">רשימת המתנה</Link>
          <Link href="/breeds" className="kv-underline">גזעים</Link>
          <Link href="/articles" className="kv-underline">מדריכי גזעים</Link>
          <Link href="/guides" className="kv-underline">אילוף וטיפול</Link>
          <Link href="/vet" className="kv-underline">שאלות על בריאות הכלב</Link>
          <Link href="/faq" className="kv-underline">שאלות נפוצות</Link>
          <Link href="/how-we-check" className="kv-underline">איך אנחנו בודקים מידע</Link>
          <Link href="/contact" className="kv-underline">צרו קשר</Link>
          <SuggestButton className="kv-underline kv-footer-suggest" />
        </nav>
      </div>
      <div className="kv-reveal" style={footerGroupStyle}>
        <div style={footerHeadingStyle} aria-hidden="true">כלים ושירותים</div>
        <nav className="kv-footer-links" aria-label="כלים ושירותים" style={footerColStyle}>
          <Link href="/tools" className="kv-underline">כלים</Link>
          <Link href="/match" className="kv-underline">איזה כלב מתאים לי</Link>
          <Link href="/calculator" className="kv-underline">מחשבון עלויות</Link>
          <Link href="/food-calculator" className="kv-underline">מחשבון מזון</Link>
          <Link href="/dog-food-prices" className="kv-underline">מחירון מזון</Link>
          <Link href="/dog-parks" className="kv-underline">גינות כלבים לפי עיר</Link>
          <Link href="/rabies-map" className="kv-underline">מפת הכלבת</Link>
          <Link href="/map" className="kv-underline">מפת גינות</Link>
          <Link href="/walks" className="kv-underline">מסלולי טיול</Link>
          <Link href="/cities" className="kv-underline">מדריכי ערים</Link>
          <Link href="/laws" className="kv-underline">חוקים על כלבים</Link>
          <Link href="/dog-friendly" className="kv-underline">איפה מותר עם כלב</Link>
          <Link href="/compare" className="kv-underline">השוואות גזעים</Link>
          <Link href="/canaan-dog" className="kv-underline">סיפור הכלב הכנעני</Link>
        </nav>
      </div>
      <div className="kv-reveal" style={footerGroupStyle}>
        <div style={footerHeadingStyle} aria-hidden="true">מידע משפטי</div>
        <nav className="kv-footer-links" aria-label="מידע משפטי" style={footerColStyle}>
          <Link href="/privacy" className="kv-underline">פרטיות</Link>
          <Link href="/terms" className="kv-underline">תקנון</Link>
          <Link href="/cookies" className="kv-underline">מדיניות עוגיות</Link>
          <Link href="/accessibility" className="kv-underline">נגישות</Link>
          <Link href="/credits" className="kv-underline">קרדיטים ורישיונות</Link>
          <Link href="/how-we-check#rights" className="kv-underline">דיווח על בעיית זכויות או פרטיות</Link>
        </nav>
      </div>
      <div className="kv-footer-copy kv-reveal" style={{ marginTop: 14 }}>
        נבנה בין טיולי בוקר · © {year} קהילה על ארבע
      </div>
    </footer>
  )
}
