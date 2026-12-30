import { buildMetadata, ogImageUrl } from '@/lib/seo'
import { FoodCalculator } from '@/components/tools/FoodCalculator'
import { FloatingShapes } from '@/components/fx/FloatingShapes'
import { JsonLd, breadcrumbSchema, faqSchema, softwareAppSchema } from '@/components/seo/JsonLd'
import { PageArt } from '@/components/shared/PageArt'
import { ScrollRegion } from '@/components/shared/ScrollRegion'
import { GroupLink } from '@/components/shared/GroupLink'
import { FEED_MODES, KCAL_RANGE, calcFood } from '@/lib/foodCalc'
import { QuietLink as Link } from '@/components/shared/QuietLink'

/* הטבלה מחושבת מאותה נוסחה של המחשבון (lib/foodCalc.ts), ולכן שניהם תמיד מסכימים. */
const WEIGHTS = [3, 5, 8, 10, 15, 20, 25, 30, 40, 50]
const mode = (id: string) => FEED_MODES.find((m) => m.id === id)!
const near5 = (n: number) => Math.round(n / 5) * 5
const grams = (w: number, f: number) => near5(calcFood(w, f, KCAL_RANGE.fallback, 1).gramsPerDay)
const range = (w: number, id: string) => `${grams(w, mode(id).low)}-${grams(w, mode(id).high)}`

const FAQ = [
  { q: 'כמה פעמים ביום מאכילים כלב?', a: 'כלב בוגר: לפחות פעמיים ביום. מחלקים את הכמות היומית לשתי ארוחות, בערך באותן שעות. כלב עם צרבת או מחלה כרונית עשוי להזדקק ליותר ארוחות, לפי הווטרינר.' },
  { q: 'כמה פעמים ביום מאכילים גור?', a: 'שלוש או ארבע ארוחות קטנות ביום בחודשים הראשונים. גור של גזע זעיר עשוי להזדקק ל-4 עד 6 ארוחות. בהדרגה עוברים לשתיים.' },
  { q: 'איך יודעים שהכמות נכונה?', a: 'בודקים את הגוף ולא את הקערה. צריך להרגיש את הצלעות בקלות ולראות מותניים מלמעלה. שוקלים שוב אחרי שבועיים-שלושה, ואם הכלב עלה או ירד, משנים את הכמות מעט.' },
  { q: 'למה על השק כתוב מספר אחר?', a: 'בכל מזון יש כמות אחרת של אנרגיה, וגם כל חישוב הוא רק אומדן: הצורך של כלב מסוים יכול להיות שונה בעד 50%. מתחילים מאחד המספרים, ומתקנים לפי המשקל.' },
  { q: 'אפשר להשאיר אוכל בקערה כל היום?', a: 'לרוב לא מומלץ. קשה לדעת כמה הכלב אכל, והוא עלול להשמין. בבית עם כמה כלבים קשה גם לדעת מי אכל מה.' },
  { q: 'חטיפים נכנסים לחישוב?', a: 'כן. כל החטיפים והתוספות יחד הם עד 10% מהקלוריות ביום, ואת מה שנותנים מורידים מהארוחה.' },
]

export const metadata = buildMetadata({
  title: 'כמה אוכל לתת לכלב? טבלה לפי משקל, בגרמים',
  description: `כלב בוגר של 10 ק"ג: ${range(10, 'adult')} גרם מזון יבש ביום. של 20 ק"ג: ${range(20, 'adult')} גרם. טבלה לכל משקל, גם לגורים, ומחשבון לפי האוכל שלכם.`,
  path: '/food-calculator',
  image: ogImageUrl({ title: 'כמה אוכל לתת לכלב?', subtitle: 'מנה יומית לפי משקל, גיל ופעילות', tag: 'מחשבון' }),
})

export default function FoodCalculatorPage() {
  return (
    <main className="page page-narrow">
      <JsonLd
        data={[
          softwareAppSchema({
            name: 'מחשבון מנת מזון יומית לכלב',
            description: 'מחשב כמה אוכל הכלב צריך ביום לפי משקל, גיל ופעילות, לפי הנחיות תזונה וטרינריות.',
            path: '/food-calculator',
          }),
          breadcrumbSchema([
            { name: 'דף הבית', path: '/' },
            { name: 'כלים', path: '/tools' },
            { name: 'כמה אוכל לתת לכלב?', path: '/food-calculator' },
          ]),
          faqSchema(FAQ),
        ]}
      />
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
          <PageArt name="10-meal-time" />
          <span className="section-tag">הקערה הנכונה</span>
          <h1 className="page-title">
            כמה אוכל <span className="grad-text">לתת לכלב?</span>
          </h1>
          <p className="page-sub" style={{ maxWidth: 540 }}>
            כלב בוגר של 10 ק״ג צריך בערך {range(10, 'adult')} גרם מזון יבש ביום, וכלב של 20 ק״ג בערך {range(20, 'adult')} גרם,
            בשתי ארוחות. לחישוב לכלב שלכם בוחרים משקל ושלב חיים. <a href="#by-weight" className="link">לטבלה המלאה</a>
          </p>
        </div>
      </div>

      <FoodCalculator />

      <section aria-labelledby="by-weight" className="fcp">
        <h2 id="by-weight">כמה אוכל לתת לכלב לפי משקל?</h2>
        <p>גרם מזון יבש ליום שלם, לא לארוחה.</p>
        <ScrollRegion className="fcp-scroll" label="כמה אוכל לפי משקל">
          <table>
            <thead>
              <tr>
                <th scope="col">משקל</th>
                <th scope="col">בוגר, אחרי עיקור או סירוס</th>
                <th scope="col">לא פעיל או נוטה להשמין</th>
                <th scope="col">גור מגיל 4 חודשים</th>
              </tr>
            </thead>
            <tbody>
              {WEIGHTS.map((w) => (
                <tr key={w}>
                  <th scope="row">{w} ק״ג</th>
                  <td>{range(w, 'adult')}</td>
                  <td>{range(w, 'inactive')}</td>
                  <td>{grams(w, mode('puppy').factor)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </ScrollRegion>
        <p className="fcp-note">
          לפי מזון יבש עם {KCAL_RANGE.fallback} קק״ל ל-100 גרם, שהיא הנחה שלנו. מצאתם על השק מספר אחר? הקלידו אותו במחשבון למעלה.
          לגור: לפי המשקל שלו היום, ושוקלים שוב לעיתים קרובות. את הכמות לגור כדאי לקבוע עם הווטרינר.
        </p>

        <h2>שאלות נפוצות</h2>
        {FAQ.map((f) => (
          <div key={f.q} className="fcp-faq"><h3>{f.q}</h3><p>{f.a}</p></div>
        ))}

        <div className="fcp-group">
          <p>הכלב מסיים ומיד מבקש עוד? ספרו בקבוצה מה הוא אוכל וכמה, ותשמעו איך זה אצל אחרים.</p>
          <GroupLink src="calc-food-table" className="btn btn-primary">לקבוצת הפייסבוק</GroupLink>
        </div>

        <h2>להמשיך מכאן</h2>
        <ul className="fcp-links">
          <li><Link href="/guides/what-dogs-can-eat">מה מותר לכלב לאכול ומה אסור</Link></li>
          <li><Link href="/dog-food-prices">כמה עולה שק אוכל, ומה הכי זול לק״ג</Link></li>
          <li><Link href="/calculator">כמה עולה כלב בחודש</Link></li>
        </ul>
        <p className="fcp-note">
          מספר הארוחות: <a className="link" href="https://vcahospitals.com/know-your-pet/feeding-times-and-frequency-for-your-dog" target="_blank" rel="noopener noreferrer">VCA</a>,{' '}
          <a className="link" href="https://www.akc.org/expert-advice/nutrition/how-many-times-a-day-should-a-dog-eat/" target="_blank" rel="noopener noreferrer">AKC</a>. נבדק ב-26 בדצמבר 2026. המידע כללי ולא מחליף ווטרינר שמכיר את הכלב.
        </p>
      </section>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
    </main>
  )
}

const CSS = `
.fcp { font-size: 17.5px; line-height: 1.75; color: #3a3128; margin-top: 34px; }
.fcp h2 { font-size: 24px; font-weight: 900; color: #2a2018; margin: 34px 0 8px; line-height: 1.35; scroll-margin-top: 90px; }
.fcp h3 { font-size: 18.5px; font-weight: 800; color: #2a2018; margin: 0 0 4px; }
.fcp p { margin: 0 0 12px; }
.fcp-scroll { overflow-x: auto; border: 1px solid rgba(201,154,91,.35); border-radius: 14px; background: #fff; margin: 0 0 12px; }
.fcp table { width: 100%; border-collapse: collapse; }
.fcp th, .fcp td { padding: 11px 9px; text-align: start; border-bottom: 1px solid rgba(201,154,91,.22); font-variant-numeric: tabular-nums; }
.fcp thead th { background: #fdf6e9; font-weight: 800; color: #2a2018; font-size: 16px; line-height: 1.4; vertical-align: bottom; }
.fcp tbody th { font-weight: 800; color: #2a2018; white-space: nowrap; }
.fcp tbody td { white-space: nowrap; }
.fcp tbody tr:last-child th, .fcp tbody tr:last-child td { border-bottom: none; }
.fcp .fcp-note { font-size: 16px; color: #5a4b3a; }
.fcp-faq { margin: 0 0 14px; }
.fcp-group { margin-top: 28px; background: #fdf6e9; border: 1px solid rgba(201,154,91,.35); border-radius: 16px; padding: 18px 22px; }
.fcp-links { list-style: none; margin: 0 0 14px; padding: 0; }
.fcp-links a { display: inline-flex; align-items: center; min-height: 48px; font-weight: 700; color: #7a5200; text-decoration: underline; }
`
