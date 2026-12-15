import { buildMetadata } from '@/lib/seo'

/* טופס, לא תוכן. בלי זה הוא יורש את הכותרת והכתובת הקנונית של מדריך העסקים. */
export const metadata = buildMetadata({
  title: 'הוספת עסק למדריך',
  description: 'טופס להוספת עסק לכלבים למדריך בעלי המקצוע של קהילה על ארבע.',
  path: '/businesses/apply',
  noindex: true,
})

export default function ApplyLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
