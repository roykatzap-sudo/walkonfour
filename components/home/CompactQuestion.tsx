'use client'

import { useState, type ReactNode } from 'react'
import styles from './CompactQuestion.module.css'

/** Keep the poll mounted after its first opening to preserve local state. */
export function CompactQuestion({ children }: { children: ReactNode }) {
  const [opened, setOpened] = useState(false)
  return (
    <details className={styles.box} onToggle={event => {
      if (event.currentTarget.open) setOpened(true)
    }}>
      <summary>שאלת היום של הקהילה</summary>
      {opened ? children : null}
      <noscript><a href="/polls">לעמוד הסקרים</a></noscript>
    </details>
  )
}
