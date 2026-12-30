import { QuietLink as Link } from '@/components/shared/QuietLink'
import { GroupLink } from '@/components/shared/GroupLink'
import { buildMetadata, ogImageUrl } from '@/lib/seo'
import { FloatingShapes } from '@/components/fx/FloatingShapes'
import { BagCompare } from '@/components/tools/BagCompare'
import { FoodPriceTable } from '@/components/tools/FoodPriceTable'
import { FOOD_PRICES_UPDATED, FOOD_SHOPS } from '@/lib/foodPrices'

export const metadata = buildMetadata({
  title: 'מחיר מזון לכלבים לק״ג: השוואה בין שקים',
  description:
    'איזה שק זול יותר? מזינים מחיר, משלוח ומשקל, ומקבלים מחיר לק״ג ומחיר ליום. וגם מחירי שקים בארבע חנויות, נבדקו ב-' +
    FOOD_PRICES_UPDATED + '.',
  path: '/dog-food-prices',
  image: ogImageUrl({ title: 'כמה עולה אוכל לכלב?', subtitle: 'משווים שקים לפי מחיר לקילו', tag: 'מחירון' }),
})

export default function FoodPricesPage() {
  return (
    <main className="page" style={{ maxWidth: 760 }}>
      {/* HERO */}
      <div
        style={{
          position: 'relative',
          overflow: 'hidden',
          borderRadius: 28,
          padding: '34px 28px',
          marginBottom: 22,
          background:
            'radial-gradient(560px 280px at 50% 0%, rgba(232,200,135,.22), transparent 70%), linear-gradient(160deg, #fdf6e9, #fbf7ef)',
          border: '1px solid rgba(201,154,91,.14)',
          boxShadow: 'var(--shadow-sm)',
        }}
      >
        <FloatingShapes />
        <div style={{ position: 'relative', zIndex: 2 }}>
          <span className="section-tag">מחירון</span>
          <h1 className="page-title" style={{ fontSize: 'clamp(30px, 8vw, 44px)' }}>
            כמה עולה <span className="grad-text">מזון לכלב?</span>
          </h1>
          <p className="page-sub" style={{ maxWidth: 600, fontSize: 17.5, color: '#6a6155', lineHeight: 1.7 }}>
            משווים שני שקים או יותר לפי מחיר לקילו, כולל המשלוח. למטה יש מחירים שבדקנו בחנויות.
          </p>
        </div>
      </div>

      <BagCompare />

      <h2 style={{ fontSize: 24, fontWeight: 900, color: 'var(--ink)', margin: '0 0 8px' }}>מחירי שקים בחנויות</h2>
      <p style={{ fontSize: 16.5, lineHeight: 1.7, color: '#5b4d3c', margin: '0 0 16px' }}>
        פתחנו את עמודי החנויות ב-{FOOD_PRICES_UPDATED} ורשמנו מוצרים שהוצגו למכירה. המחיר הוא בלי משלוח, והוא יכול
        להשתנות בכל יום. זו לא רשימה של כל החנויות, ולכן ייתכן שיש מחיר זול יותר. מחיר גבוה לא אומר שהמזון טוב יותר.
      </p>

      <FoodPriceTable />

      <section style={{ marginTop: 30, background: '#fffaf0', border: '1px solid rgba(201,154,91,.45)', borderRadius: 22, padding: '26px 24px', textAlign: 'center' }}>
        <h2 style={{ fontSize: 24, fontWeight: 900, color: 'var(--ink)', margin: '0 0 8px' }}>ראיתם מחיר טוב יותר?</h2>
        <p style={{ fontSize: 16.5, color: '#5b4d3c', lineHeight: 1.7, maxWidth: 520, margin: '0 auto 16px' }}>
          כתבו בקבוצה איזה שק, באיזה משקל, כמה שילמתם ואיפה. כך גם אחרים יכולים להשוות.
        </p>
        <GroupLink src="food-prices" className="btn btn-primary kv-press">לקבוצת הפייסבוק</GroupLink>
      </section>

      {/* טיפים */}
      <section style={{ marginTop: 36 }}>
        <h2 style={{ fontSize: 22, fontWeight: 900, color: 'var(--ink)', margin: '0 0 12px' }}>איך משלמים פחות על מזון</h2>
        <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'grid', gap: 12 }}>
          {[
            ['השוו לפי מחיר לק״ג, לא לפי מחיר השק', 'שק של 15 ק״ג ב-349 ₪ עולה כ-23 ₪ לק״ג. שק של 12 ק״ג ב-300 ₪ עולה 25 ₪ לק״ג.'],
            ['קנו שק גדול יותר', 'בשק גדול המחיר לק״ג בדרך כלל נמוך יותר. בדקו קודם לכמה ימים השק יספיק לכלב שלכם, ומה כתוב עליו לגבי שמירה אחרי הפתיחה.'],
            ['בדקו גם מחיר לזוג שקים', 'חלק מהחנויות נותנות הנחה על שני שקים. מזינים במחשבון את הסכום לשניהם ואת המספר 2, ורואים אם באמת זול יותר.'],
            ['השוו גם מחיר ליום, לא רק לק״ג', 'בדקו גם כמה גרם ביום כתוב על השק. כשבמזון יש יותר אנרגיה, צריך פחות ממנו, ולכן שק יקר יותר יכול להספיק ליותר ימים.'],
          ].map(([t, d]) => (
            <li key={t} style={{ background: '#fff', border: '1px solid rgba(201,154,91,.18)', borderRadius: 14, padding: '14px 16px', boxShadow: 'var(--shadow-xs)' }}>
              <div style={{ fontWeight: 800, color: 'var(--ink)', fontSize: 17, marginBottom: 4 }}>{t}</div>
              <div style={{ fontSize: 16, color: '#5b4d3c', lineHeight: 1.6 }}>{d}</div>
            </li>
          ))}
        </ul>
      </section>

      {/* קישורים פנימיים */}
      <div style={{ marginTop: 32, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <Link href="/food-calculator" className="btn btn-ghost">כמה מזון הכלב שלי צריך?</Link>
        <Link href="/calculator" className="btn btn-ghost">כמה עולה כלב בחודש?</Link>
        <Link href="/guides/dog-food-prices" className="btn btn-ghost">כמה עולה אוכל לחודש, לפי משקל</Link>
      </div>

      {/* מקורות */}
      <section style={{ marginTop: 40, paddingTop: 20, borderTop: '1px solid rgba(42,32,24,.1)' }}>
        <h2 style={{ fontSize: 15, fontWeight: 800, color: '#6b5d4c', margin: '0 0 8px' }}>החנויות שפתחנו ב-{FOOD_PRICES_UPDATED}</h2>
        <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexWrap: 'wrap', gap: 14 }}>
          {FOOD_SHOPS.map((s) => (
            <li key={s.url} style={{ fontSize: 14.5 }}>
              <a href={s.url} target="_blank" rel="noopener noreferrer" style={{ display: 'inline-flex', alignItems: 'center', minHeight: 44, color: 'var(--brand-dark, #8a5a2b)', fontWeight: 700 }}>{s.label}</a>
            </li>
          ))}
        </ul>
      </section>
    </main>
  )
}
