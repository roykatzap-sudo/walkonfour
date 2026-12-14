'use client'

import { useState } from 'react'
import type { KitPost } from '@/lib/postKit'

/** פוסט אחד: תמונה להורדה, טקסט ותיאור תמונה להעתקה. */
export function KitCard({ p }: { p: KitPost }) {
  const [copied, setCopied] = useState('')

  async function copy(what: string, text: string) {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(what)
      window.setTimeout(() => setCopied(''), 1800)
    } catch {
      setCopied('fail')
    }
  }

  const full = `${p.body}\n\n${p.linkLine}`
  return (
    <article className="pk-card">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="pk-img" src={p.image} alt={p.alt} width={1080} height={1350} loading="lazy" decoding="async" />
      <div>
        <h3 className="pk-title">{p.label}</h3>
        <pre className="pk-text">{full}</pre>
        <div className="pk-actions">
          <a className="pk-btn primary" href={p.image} download={`${p.id}.png`}>הורדת התמונה</a>
          <button type="button" className="pk-btn" onClick={() => copy('full', full)}>העתקת הפוסט עם הקישור</button>
          <button type="button" className="pk-btn" onClick={() => copy('body', p.body)}>העתקת הפוסט בלי הקישור</button>
          <button type="button" className="pk-btn" onClick={() => copy('link', p.linkLine)}>העתקת הקישור לתגובה</button>
          <button type="button" className="pk-btn" onClick={() => copy('alt', p.alt)}>העתקת תיאור התמונה</button>
        </div>
        <p className="pk-alt" role="status" aria-live="polite">
          {copied === 'fail' ? 'ההעתקה לא הצליחה. סמנו את הטקסט והעתיקו ידנית.' : copied ? 'הועתק.' : ''}
        </p>
      </div>
    </article>
  )
}
