import { QuietLink as Link } from '@/components/shared/QuietLink'
import { spaySubsidyFor, SPAY_CHECKED } from '@/lib/spaySubsidies'

/** שורה על עיקור מסובסד בעמוד עיר. מוצגת רק כשיש פרסום שקראנו על הרשות הזאת. */
export function CitySpay({ slug, name }: { slug: string; name: string }) {
  const s = spaySubsidyFor(slug)
  if (!s) return null
  return (
    <section id="spay" style={{ marginTop: 26, scrollMarginTop: 96, background: '#fff', border: '1px solid rgba(201,154,91,.35)', borderRadius: 16, padding: '18px 20px' }}>
      <h3 style={{ margin: '0 0 8px', fontSize: 20, fontWeight: 900, color: 'var(--ink)', lineHeight: 1.35 }}>עיקור וסירוס מסובסד ב{name}</h3>
      <p style={{ margin: 0, fontSize: 16.5, lineHeight: 1.8, color: '#3d342a' }}>
        <b>{s.ended ? 'המבצע האחרון' : 'מה פורסם'}:</b> {s.offer}. {s.note}.
      </p>
      <p style={{ margin: '8px 0 0', fontSize: 16.5, lineHeight: 1.8, color: '#3d342a' }}>
        מספר המקומות במבצעים כאלה מוגבל, ולכן מתקשרים קודם למחלקה הווטרינרית ושואלים מי זכאי.{' '}
        <a href={s.url} target="_blank" rel="noopener noreferrer" className="link">{s.source}<span className="kv-sr-only"> (נפתח בחלון חדש)</span></a>, נבדק ב-{SPAY_CHECKED}.{' '}
        <Link href="/guides/spay-neuter-cost" className="link">כמה עולה עיקור בלי סבסוד</Link>
      </p>
    </section>
  )
}
