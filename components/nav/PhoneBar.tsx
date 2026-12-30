'use client'

import { QuietLink as Link } from '@/components/shared/QuietLink'
import { usePathname } from 'next/navigation'
import { Icon, type IconName } from '@/components/shared/Icon'

/* סרגל תחתון בטלפון, בעמודי תוכן. רוב מי שמגיע מגוגל נוחת ישר על מדריך או על עיר,
   ובלי הסרגל כל שאר האתר מחכה מאחורי תפריט סגור.
   לא מופיע בסקרים, במפה ובכלים: שם המסך התחתון שייך לכפתורים של העמוד עצמו. */
const SHOW = ['/guides', '/food', '/articles', '/breeds', '/compare', '/city', '/cities', '/dog-parks', '/laws', '/walks', '/dog-friendly', '/glossary', '/faq', '/questions', '/canaan-dog', '/dog-food-prices', '/prices', '/whats-new', '/how-we-check', '/for-sites']

const ITEMS: { href: string; label: string; icon: IconName }[] = [
  { href: '/near-me', label: 'גינה קרובה', icon: 'pin' },
  { href: '/guides', label: 'מדריכים', icon: 'checklist' },
  { href: '/search', label: 'חיפוש', icon: 'search' },
  { href: '/emergency', label: 'חירום', icon: 'alert' },
]

export function PhoneBar() {
  const path = usePathname() || '/'
  if (!SHOW.some((s) => path === s || path.startsWith(s + '/'))) return null
  return (
    <nav className="kv-bar" aria-label="קיצורים">
      {ITEMS.map((i) => (
        <Link key={i.href} href={i.href} prefetch={false} aria-current={path === i.href ? 'page' : undefined}>
          <Icon name={i.icon} size={22} />
          <span>{i.label}</span>
        </Link>
      ))}
    </nav>
  )
}
