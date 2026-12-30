import { Icon } from '@/components/shared/Icon'
import { QuietLink as Link } from '@/components/shared/QuietLink'
import { FaqAccordion, type FaqGroup } from '@/components/marketing/FaqAccordion'
import { JsonLd, faqSchema, type FaqItem } from '@/components/seo/JsonLd'
import { FloatingShapes } from '@/components/fx/FloatingShapes'
import { buildMetadata, ogImageUrl } from '@/lib/seo'
import { VET_GROUPS, VET_QA_CHECKED, VET_QA_COUNT } from '@/lib/vetqa'

export const metadata = buildMetadata({
  title: 'שאלות נפוצות על בריאות הכלב',
  description:
    'תשובות קצרות על בריאות כלבים, עם מקור לכל תשובה: הקאות, מאכלים רעילים, חיסונים וכלבת, קרציות, מכת חום, תזונה ועיקור. מתי זה חירום ומתי אפשר להמתין.',
  path: '/vet',
  image: ogImageUrl({ title: 'שאלות על בריאות הכלב', subtitle: 'מה דחוף ומה יכול לחכות', tag: 'בריאות' }),
})

// קבוצות לאקורדיון - התשובה כוללת פסקה ובמידת הצורך קופסת "דגל אדום".
const groups: FaqGroup[] = VET_GROUPS.map((g) => ({
  title: g.title,
  items: g.items.map((it) => ({
    q: it.q,
    a: (
      <>
        <p>{it.a}</p>
        {it.redFlag && (
          <div className="vet-redflag">
            <Icon name="alert" size={22} />
            <span>
              <strong>דגל אדום: </strong>
              {it.redFlag}
            </span>
          </div>
        )}
        <p className="vet-src">
          נבדק מול:{' '}
          {it.sources.map((s, i) => (
            <span key={s.url}>
              {i > 0 && ' · '}
              <a href={s.url} target="_blank" rel="noopener noreferrer" className="link">{s.label}</a>
            </span>
          ))}
        </p>
      </>
    ),
  })),
}))

// פריטים ל-FAQ JSON-LD (טקסט בלבד; הדגל האדום מצורף לתשובה).
const schemaItems: FaqItem[] = VET_GROUPS.flatMap((g) =>
  g.items.map((it) => ({
    q: it.q,
    a: it.redFlag ? `${it.a} דגל אדום: ${it.redFlag}` : it.a,
  })),
)

export default function VetPage() {
  return (
    <main className="page" style={{ maxWidth: 1180 }}>
      <JsonLd data={faqSchema(schemaItems)} />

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
          <span className="section-tag">בריאות הכלב</span>
          <h1 className="page-title" style={{ fontSize: 46 }}>
            שאלות נפוצות על <span className="grad-text">בריאות הכלב</span>
          </h1>
          <p className="page-sub" style={{ maxWidth: 640, fontSize: 17, color: '#6a6155', lineHeight: 1.7 }}>
            {VET_QA_COUNT} שאלות נפוצות של בעלי כלבים: מה דחוף ומה יכול לחכות, ומה חשוב דווקא בישראל,
            כמו חום הקיץ, קרציות וחיסון הכלבת. ליד כל תשובה כתוב על מה היא מבוססת.
          </p>
        </div>
      </div>

      {/* באנר אזהרה - חינוכי, לא תחליף לבדיקה */}
      <div className="vet-disclaimer" role="note">
        <span className="vet-disclaimer-ico"><Icon name="alert" size={22} /></span>
        <p>
          מערכת האתר כתבה את התשובות, בעזרת כלי בינה מלאכותית. <strong>וטרינר לא כתב ולא בדק אותן.</strong>{' '}
          השווינו אותן למקורות שלידן ב-<time dateTime={VET_QA_CHECKED}>{VET_QA_CHECKED.split('-').reverse().join('.')}</time>.
          הן לא מחליפות בדיקה. בכל מצב חירום, החמרה או ספק, פונים מיד לווטרינר או למרפאת חירום.
        </p>
      </div>

      <FaqAccordion groups={groups} />

      <div className="vet-cta">
        <p>רוצים להבין יותר על הגזע שלכם או לבחור גור?</p>
        <div className="vet-cta-links">
          <Link href="/articles" className="btn btn-dark">מדריכי הגזעים</Link>
          <Link href="/match" className="btn btn-ghost">איזה כלב מתאים לי</Link>
        </div>
      </div>

      {/* dangerouslySetInnerHTML ולא children: מונע hydration mismatch על גרשיים ב-CSS */}
      <style dangerouslySetInnerHTML={{ __html: `
        .vet-disclaimer {
          display: flex; gap: 14px; align-items: flex-start;
          background: rgba(201,154,91,.12);
          border: 1px solid var(--brand-light);
          border-inline-start: 4px solid var(--brand);
          border-radius: 16px; padding: 16px 20px; margin: 0 0 36px;
        }
        .vet-disclaimer-ico { font-size: 26px; line-height: 1.2; }
        .vet-disclaimer p { margin: 0; font-size: 15.5px; line-height: 1.7; color: var(--text); font-weight: 600; }
        .vet-redflag {
          display: flex; gap: 10px; align-items: flex-start;
          background: #fbeceb; border: 1px solid #f1c6c2;
          border-radius: 12px; padding: 12px 14px; margin-top: 12px;
          font-size: 15px; line-height: 1.6; color: #8a2f2a;
        }
        .vet-redflag strong { color: #7a241f; }
        .vet-src { margin: 12px 0 0; font-size: 14.5px; line-height: 1.9; color: #6a6155; overflow-wrap: anywhere; }
        .vet-cta {
          text-align: center; margin: 48px auto 0; max-width: 560px;
          background: #fff; border: 1px solid rgba(201,154,91,.18);
          border-radius: 20px; padding: 28px 24px;
          box-shadow: var(--shadow-sm);
        }
        .vet-cta p { margin: 0 0 16px; font-size: 18px; font-weight: 800; color: var(--ink); }
        .vet-cta-links { display: flex; gap: 12px; justify-content: center; flex-wrap: wrap; }
      ` }} />
    </main>
  )
}
