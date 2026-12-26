import { buildMetadata } from '@/lib/seo'

export const metadata = buildMetadata({
  title: 'מדריך בעלי מקצוע לכלבים',
  description:
    'מדריך של בעלי מקצוע לכלבים: וטרינרים, מספרות, מאלפים, פנסיונים וחנויות - עם דירוגים וביקורות מבעלי כלבים בקהילה. בעלי עסק מוזמנים להוסיף את העסק שלהם.',
  path: '/businesses',
})

export default function BusinessesLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
