'use client'

import { ErrorScreen } from '@/components/shared/ErrorScreen'

/** תקלה בעמוד. התפריט והתחתית נשארים, ורק התוכן מתחלף. */
export default function PageError({ error }: { error: Error & { digest?: string } }) {
  return <ErrorScreen error={error} />
}
