'use client'

import { useState } from 'react'
import { Icon } from '@/components/shared/Icon'

export function CopyLink({ url }: { url: string }) {
  const [note, setNote] = useState('')
  async function copy() {
    try {
      // יש דפדפנים שבהם הבקשה נתקעת בלי תשובה, ואז הכפתור נראה שבור.
      await Promise.race([
        navigator.clipboard.writeText(url),
        new Promise((_, no) => window.setTimeout(() => no(new Error('timeout')), 1200)),
      ])
      setNote('הקישור הועתק.')
    } catch {
      setNote(`אפשר להעתיק מכאן: ${url}`)
    }
  }
  return (
    <>
      <button type="button" className="pk-btn" onClick={copy}>
        <Icon name="link" size={20} /> העתקת קישור
      </button>
      <p className="pk-copied" role="status" aria-live="polite">{note}</p>
    </>
  )
}
