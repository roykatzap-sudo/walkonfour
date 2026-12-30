import { QuietLink as Link } from '@/components/shared/QuietLink'

/** קישור אחיד לעמוד "איך אנחנו בודקים מידע". להוסיף ליד רשימת מקורות או תאריך עדכון. */
export function HowWeCheckLink({ children = 'איך אנחנו בודקים מידע' }: { children?: string }) {
  return <Link href="/how-we-check" className="link">{children}</Link>
}
