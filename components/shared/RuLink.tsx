import { QuietLink as Link } from '@/components/shared/QuietLink'
import { RU_FOR } from '@/lib/ruLinks'

/** שורה קטנה ברוסית בעמוד בעברית, רק כשיש עמוד ברוסית על אותו נושא. */
export function RuLink({ path }: { path: string }) {
  const ru = RU_FOR[path]
  if (!ru) return null
  return (
    <p lang="ru" dir="ltr" className="no-print" style={{ margin: '0 0 18px', textAlign: 'right' }}>
      <Link href={ru.href} prefetch={false} hrefLang="ru" className="link" style={{ display: 'inline-block', padding: '10px 0', fontSize: 16 }}>{ru.label}</Link>
    </p>
  )
}
