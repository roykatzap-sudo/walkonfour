'use client'

import { ErrorScreen } from '@/components/shared/ErrorScreen'

/** תקלה במעטפת של האתר עצמה. אין כאן תפריט ואולי גם אין קובצי עיצוב, ולכן הכול כתוב במקום. */
export default function GlobalError({ error }: { error: Error & { digest?: string } }) {
  return (
    <html lang="he" dir="rtl">
      <body style={{ margin: 0, background: '#fbf7ef', color: '#241a12', fontFamily: 'Heebo, Arial, sans-serif' }}>
        <title>משהו השתבש · קהילה על ארבע</title>
        <ErrorScreen error={error} />
      </body>
    </html>
  )
}
