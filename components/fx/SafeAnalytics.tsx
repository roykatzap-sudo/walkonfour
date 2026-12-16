'use client'

import { Analytics, type BeforeSendEvent } from '@vercel/analytics/next'

/** מוריד מהכתובת כל מה שאחרי סימן השאלה, חוץ מתיוג הפוסט. בלי זה נשלחו לספק גם טקסט
    חיפוש (?q=) והקוד שבקישור ההסרה (?t=), שממנו אפשר לקרוא את כתובת המייל. */
export function cleanAnalyticsUrl(event: BeforeSendEvent): BeforeSendEvent | null {
  try {
    const u = new URL(event.url)
    const keep = new URLSearchParams()
    u.searchParams.forEach((v, k) => { if (/^utm_(source|medium|campaign|content)$/.test(k)) keep.set(k, v) })
    u.search = keep.toString()
    u.hash = ''
    return { ...event, url: u.toString() }
  } catch {
    return null
  }
}

export function SafeAnalytics() {
  return <Analytics beforeSend={cleanAnalyticsUrl} />
}
