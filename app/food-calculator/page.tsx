import { buildMetadata, ogImageUrl } from '@/lib/seo'
import { FoodCalculator } from '@/components/tools/FoodCalculator'
import { FloatingShapes } from '@/components/fx/FloatingShapes'
import { JsonLd, softwareAppSchema } from '@/components/seo/JsonLd'
import { PageArt } from '@/components/shared/PageArt'

export const metadata = buildMetadata({
  title: 'כמה אוכל למדוד לכלב',
  description:
    'הכמות על השק היא ניחוש גס. המחשבון נותן מנה יומית בגרמים לפי משקל, גיל ורמת פעילות - על בסיס נוסחת RER/MER שווטרינרים עובדים איתה.',
  path: '/food-calculator',
  image: ogImageUrl({ title: 'כמה אוכל לתת לכלב?', subtitle: 'מנה יומית לפי משקל, גיל ופעילות', tag: 'מחשבון' }),
})

export default function FoodCalculatorPage() {
  return (
    <main className="page page-narrow">
      <JsonLd
        data={softwareAppSchema({
          name: 'מחשבון מנת מזון יומית לכלב',
          description: 'מחשב כמה אוכל הכלב צריך ביום לפי משקל, גיל ופעילות, על בסיס נוסחת RER/MER.',
          path: '/food-calculator',
        })}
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
            כמה אוכל הכלב שלכם <span className="grad-text">באמת צריך?</span>
          </h1>
          <p className="page-sub" style={{ maxWidth: 540 }}>
            הכמות שכתובה על השק היא ניחוש גס, ולרוב נדיב מדי. המחשבון מודד מנה
            יומית בגרמים לפי משקל הכלב, הגיל ורמת הפעילות, על בסיס הנוסחה
            שווטרינרים עובדים איתה. כי כלב רעב וכלב שמן זה לא אותו סיפור.
          </p>
        </div>
      </div>

      <FoodCalculator />
    </main>
  )
}
