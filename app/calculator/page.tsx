import { buildMetadata, ogImageUrl } from '@/lib/seo'
import { CostCalculatorBox as CostCalculator } from '@/components/tools/CostCalculatorBox'
import { FloatingShapes } from '@/components/fx/FloatingShapes'
import { JsonLd, softwareAppSchema } from '@/components/seo/JsonLd'
import { PageArt } from '@/components/shared/PageArt'

export const metadata = buildMetadata({
  title: 'כמה עולה כלב בחודש',
  description:
    'מזון, וטרינר, ביטוח, טיפוח ואבזור - המספר האמיתי שאף אחד לא אומר לכם לפני שהגור בבית. בוחרים גודל וסגנון, ומקבלים עלות חודשית ושנתית עם פירוק מלא.',
  path: '/calculator',
  image: ogImageUrl({ title: 'כמה עולה כלב בחודש?', subtitle: 'מחשבון עלויות לפי גודל וסגנון', tag: 'מחשבון' }),
})

export default function CalculatorPage() {
  return (
    <main className="page">
      <JsonLd
        data={softwareAppSchema({
          name: 'מחשבון עלות גידול כלב',
          description: 'מחשב עלות חודשית ושנתית של גידול כלב בישראל - מזון, וטרינר, ביטוח, טיפוח ואבזור.',
          path: '/calculator',
          category: 'FinanceApplication',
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
          <PageArt name="08-dog-budget" />
          <span className="section-tag">המספר שלפני ההחלטה</span>
          <h1 className="page-title">כמה כלב עולה בחודש</h1>
          <p className="page-sub" style={{ maxWidth: 560 }}>
            מזון, וטרינר, ביטוח, טיפוח, אבזור - כל מה שאף אחד לא מסכם לכם לפני שהגור
            כבר בבית. בחרו גודל וסגנון, ותראו מספר חודשי ושנתי עם פירוק מלא. הערכה, לא
            חשבונית, אבל מספיק קרובה כדי לתכנן.
          </p>
        </div>
      </div>

      <CostCalculator />
    </main>
  )
}
