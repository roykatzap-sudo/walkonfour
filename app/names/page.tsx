import { QuietLink as Link } from '@/components/shared/QuietLink'
import { buildMetadata, ogImageUrl } from '@/lib/seo'
import { NameGenerator } from '@/components/tools/NameGenerator'
import { FloatingShapes } from '@/components/fx/FloatingShapes'
import { PageArt } from '@/components/shared/PageArt'
import { GroupLink } from '@/components/shared/GroupLink'
import { JsonLd, breadcrumbSchema, faqSchema } from '@/components/seo/JsonLd'
import { NAMES_COUNT, NAMES_FAQ, NAMES_QUICK, NAMES_SOURCES, NAME_GROUPS } from '@/lib/nameLists'

const ROUND = Math.floor(NAMES_COUNT / 10) * 10

export const metadata = buildMetadata({
  title: `שמות לכלבים ולכלבות: ${ROUND} רעיונות לפי אופי, צבע וגודל`,
  description: `${ROUND} שמות לכלב ולכלבה: מתוקים, חזקים, מצחיקים וישראליים, לפי צבע וגודל, ושמות לזוג כלבים. עם מחולל שמות, ואיך בוחרים שם שהכלב יזהה.`,
  path: '/names',
  image: ogImageUrl({ title: 'איך קוראים לו?', subtitle: 'רעיונות לשמות לכלב, לפי אופי', tag: 'כלי' }),
})

export default function NamesPage() {
  return (
    <main className="page">
      {/* ── Hero ── */}
      <section
        style={{
          position: 'relative',
          overflow: 'hidden',
          borderRadius: 28,
          padding: '56px 28px',
          marginBottom: 40,
          textAlign: 'center',
          background:
            'radial-gradient(560px 280px at 50% 0%, rgba(232,200,135,.22), transparent 70%), linear-gradient(160deg, #fdf6e9, #fbf7ef)',
          border: '1px solid rgba(201,154,91,.14)',
          boxShadow: 'var(--shadow-sm)',
        }}
      >
        <FloatingShapes />
        <div style={{ position: 'relative', zIndex: 1 }}>
          <PageArt name="12-weekly-star" />
          <span className="section-tag">החלק הכיפי</span>
          <h1 className="page-title grad-text" style={{ marginTop: 10 }}>
            שמות לכלבים ולכלבות
          </h1>
          <p className="page-sub" style={{ maxWidth: 620, margin: '12px auto 0' }}>
            את השם הזה תקראו בקול בפארק עשרים פעם ביום, אז שווה שיתאים. הגרילו
            שמות בעברית ובלעז לפי אופי, ראו מה כל אחד אומר, ושמרו את אלה שגרמו
            לכם לחייך.
          </p>
        </div>
      </section>

      {/* ── המחולל ── */}
      <NameGenerator />

      <div className="nm">
        <style dangerouslySetInnerHTML={{ __html: CSS }} />
        <JsonLd data={[breadcrumbSchema([{ name: 'דף הבית', path: '/' }, { name: 'שמות לכלבים', path: '/names' }]), faqSchema(NAMES_FAQ)]} />

        <h2 id="choose">איך בוחרים שם לכלב?</h2>
        <div className="nm-answer"><p>{NAMES_QUICK}</p></div>

        <nav className="nm-nav" aria-label="קפיצה לרשימה">
          {NAME_GROUPS.map((g) => <a key={g.id} href={`#${g.id}`} className="kv-press">{g.title}</a>)}
        </nav>

        {NAME_GROUPS.map((g) => (
          <section key={g.id} aria-labelledby={g.id}>
            <h2 id={g.id}>{g.title}</h2>
            <p>{g.lead}</p>
            <div className="nm-lists">
              {g.lists.map((l) => (
                <div key={l.title} className="nm-card">
                  <h3>{l.title}</h3>
                  <ul>{l.names.map((n) => <li key={n}>{n}</li>)}</ul>
                </div>
              ))}
            </div>
          </section>
        ))}

        <section className="nm-group">
          <h2>איך קוראים לכלב שלכם, ולמה?</h2>
          <p>כתבו בקבוצה את השם ואת הסיפור מאחוריו. ואם אתם עוד מתלבטים, העלו תמונה ושניים-שלושה שמות, ותנו לחברים לבחור.</p>
          <GroupLink src="names" className="nm-btn kv-press">לקבוצת הפייסבוק</GroupLink>
        </section>

        <section aria-labelledby="nm-faq">
          <h2 id="nm-faq">שאלות נפוצות</h2>
          {NAMES_FAQ.map((f) => <div key={f.q} className="nm-faq"><h3>{f.q}</h3><p>{f.a}</p></div>)}
        </section>

        <div className="nm-more">
          <Link href="/guides/puppy-first-week" className="btn btn-ghost">גור חדש בבית? השבוע הראשון</Link>
          <Link href="/guides/recall" className="btn btn-ghost">ללמד את הכלב לבוא בקריאה</Link>
        </div>

        <p className="nm-src">
          מקורות: {NAMES_SOURCES.map((x, i) => <span key={x.href}>{i > 0 && ', '}<a href={x.href} target="_blank" rel="noopener noreferrer">{x.label}</a></span>)}. השמות ברשימות הם רעיונות שלנו.
        </p>
      </div>
    </main>
  )
}

const CSS = `
.nm { max-width: 880px; margin: 48px auto 0; font-size: 17.5px; line-height: 1.75; color: #3a3128; }
.nm h2 { font-size: 25px; font-weight: 900; color: #2a2018; margin: 36px 0 6px; line-height: 1.35; scroll-margin-top: 90px; }
.nm h3 { font-size: 18.5px; font-weight: 800; color: #2a2018; margin: 0 0 8px; }
.nm p { margin: 0 0 12px; }
.nm-answer { background: #fdf6e9; border: 1px solid rgba(201,154,91,.3); border-inline-start: 6px solid #7a5200; border-radius: 16px; padding: 18px 22px; margin: 10px 0 16px; }
.nm-answer p { margin: 0; font-size: 18.5px; font-weight: 600; color: #2a2018; }
.nm-nav { display: flex; flex-wrap: wrap; gap: 10px; }
.nm-nav a { display: inline-flex; align-items: center; min-height: 46px; padding: 8px 18px; border-radius: 999px; background: #fff; border: 1.5px solid rgba(138,100,49,.45); color: #2a2018; font-weight: 700; font-size: 16.5px; text-decoration: none; }
.nm-lists { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 340px), 1fr)); gap: 14px; }
.nm-card { background: #fff; border: 1px solid rgba(201,154,91,.35); border-radius: 16px; padding: 16px 18px; }
.nm-card ul { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: 8px; }
.nm-card li { background: #fdf6e9; border-radius: 10px; padding: 5px 13px; font-size: 17.5px; font-weight: 700; color: #2a2018; }
.nm-group { margin-top: 36px; background: #eef4ff; border: 1px solid rgba(24,119,242,.28); border-radius: 18px; padding: 20px 22px; color: #1b2a44; }
.nm-group h2 { margin-top: 0; color: #1b2a44; }
.nm-btn { display: inline-flex; align-items: center; min-height: 48px; padding: 10px 24px; border-radius: 999px; font-weight: 800; font-size: 16.5px; text-decoration: none; background: #1565d8; color: #fff; }
.nm-faq { padding: 12px 0; border-bottom: 1px solid rgba(201,154,91,.25); }
.nm-more { display: flex; flex-wrap: wrap; gap: 12px; margin: 28px 0; }
.nm-src { font-size: 15.5px; color: #5a4b3a; }
.nm-src a { color: #5c3d17; text-decoration: underline; }
.nm a:focus-visible { outline: 3px solid #5c3d17; outline-offset: 2px; }
@media (hover: hover) { .nm-nav a:hover { border-color: #5c3d17; } }
`
