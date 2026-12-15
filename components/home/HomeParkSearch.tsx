'use client'

import { useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { communities } from '@/lib/communities'

/** חיפוש גינה לפי עיר בראש עמוד הבית. שדה בחירה רגיל של הטלפון: בלי הקלדה ובלי מקלדת שמסתירה את המסך. */
const CITIES = [...communities].sort((a, b) => a.name.localeCompare(b.name, 'he'))

export function HomeParkSearch() {
  const router = useRouter()
  const [city, setCity] = useState('')
  const [empty, setEmpty] = useState(false)

  function go(e: FormEvent) {
    e.preventDefault()
    if (!city) { setEmpty(true); document.getElementById('hps-city')?.focus(); return }
    router.push(`/city/${city}#parks`)
  }

  return (
    <form className="hps" onSubmit={go} action="/cities" aria-label="חיפוש גינת כלבים לפי עיר">
      <label htmlFor="hps-city" className="hps-l">גינות כלבים בעיר שלכם</label>
      <div className="hps-row">
        <select id="hps-city" value={city} aria-describedby={empty ? 'hps-err' : undefined} onChange={(e) => { setCity(e.target.value); setEmpty(false) }}>
          <option value="">בחרו עיר</option>
          {CITIES.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
        </select>
        <button type="submit">לגינות</button>
      </div>
      {empty && <p className="hps-e" id="hps-err" role="alert">בחרו עיר מהרשימה.</p>}
      <Link href="/near-me" className="hps-near">או הגינה הקרובה אליכם עכשיו</Link>
    </form>
  )
}
