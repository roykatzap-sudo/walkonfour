'use client'

import { useEffect, useMemo, useState } from 'react'
import { STALE_DAYS, foodPrices, hebDate, isStale, perKg } from '@/lib/foodPrices'
import { num } from '@/lib/pricePerKg'

/** מחירי שקים שנפתחו בעמודי החנויות. לכל שורה תאריך, חנות וקישור. */
export function FoodPriceTable() {
  const [byValue, setByValue] = useState(true)
  const rows = useMemo(() => (byValue ? [...foodPrices].sort((a, b) => perKg(a) - perKg(b)) : foodPrices), [byValue])

  // התאריך של היום נבדק בדפדפן: העמוד נבנה מראש ויכול להישאר באוויר חודשים
  const [now, setNow] = useState<Date | null>(null)
  useEffect(() => setNow(new Date()), [])
  const stale = now !== null && foodPrices.some((p) => isStale(p.checked, now))

  return (
    <div>
      {stale && (
        <p role="status" className="fp-stale">
          עברו יותר מ-{STALE_DAYS} ימים מאז הבדיקה. אלה מחירים ישנים, ולפני קנייה בודקים בחנות.
        </p>
      )}
      <div className="fp-sort" role="group" aria-label="סדר השורות">
        <button type="button" aria-pressed={byValue} className={byValue ? 'on' : ''} onClick={() => setByValue(true)}>מהזול ליקר לק״ג</button>
        <button type="button" aria-pressed={!byValue} className={byValue ? '' : 'on'} onClick={() => setByValue(false)}>לפי מותג</button>
      </div>

      <ul className="fp-list">
        {rows.map((p) => (
          <li key={p.shop + p.brand + p.product}>
            <div className="fp-main">
              <strong>{p.brand}</strong>
              <span>{p.product}, {num(p.weightKg)} ק״ג</span>
              <a href={p.url} target="_blank" rel="noopener noreferrer">{p.shop}, נבדק ב-{hebDate(p.checked)}</a>
            </div>
            <div className="fp-price">
              <strong>{num(perKg(p), 1)} ₪ לק״ג</strong>
              <span>השק: {num(p.price)} ₪</span>
              {p.before && <span>לפני הנחה: {num(p.before)} ₪</span>}
            </div>
          </li>
        ))}
      </ul>

      <style jsx>{`
        .fp-stale { margin: 0 0 14px; padding: 12px 16px; border-radius: 12px; background: #fbe9e5; color: #8c2f22; font-size: 16px; font-weight: 700; line-height: 1.6; }
        .fp-sort { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 12px; }
        .fp-sort button { min-height: 44px; padding: 0 16px; border-radius: 999px; border: 1.5px solid #cdb993; background: #fff; color: var(--ink); font: inherit; font-size: 15.5px; font-weight: 800; cursor: pointer; transition: transform 0.16s ease; }
        .fp-sort button.on { background: var(--brand-dark); border-color: var(--brand-dark); color: #fff; }
        .fp-sort button:active { transform: scale(0.97); }
        .fp-list { list-style: none; margin: 0; padding: 0; display: grid; gap: 10px; }
        .fp-list li { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 8px 16px; background: #fff; border: 1px solid rgba(201, 154, 91, 0.28); border-radius: 16px; padding: 14px 16px; }
        .fp-main, .fp-price { display: flex; flex-direction: column; min-width: 0; font-size: 15.5px; line-height: 1.5; color: #5a4d3c; }
        .fp-main { flex: 1 1 200px; }
        .fp-main strong { font-size: 18px; font-weight: 900; color: var(--ink); }
        .fp-main a { display: inline-flex; align-items: center; min-height: 44px; font-weight: 700; color: var(--brand-dark); text-decoration: underline; }
        .fp-price strong { font-size: 21px; font-weight: 900; color: var(--brand-dark); }
        @media (prefers-reduced-motion: reduce) {
          .fp-sort button { transition: none; }
          .fp-sort button:active { transform: none; }
        }
      `}</style>
    </div>
  )
}
