'use client'

import { useState } from 'react'
import { ShareResult } from '@/components/shared/ShareResult'
import { EMPTY_BAG, bagName, checkBag, num, shareText, verdict, type BagField, type BagInput } from '@/lib/pricePerKg'

const MAX_BAGS = 4

const FIELDS: { key: BagField; label: string; hint?: string; example: string }[] = [
  { key: 'price', label: 'כמה משלמים (₪)', hint: 'על כל השקים יחד, אחרי הנחה', example: '240' },
  { key: 'delivery', label: 'משלוח (₪)', hint: 'אין תשלום? כתבו 0. לא יודעים? השאירו ריק', example: '24' },
  { key: 'weight', label: 'משקל שק אחד (ק״ג)', example: '12' },
  { key: 'count', label: 'כמה שקים', example: '1' },
  { key: 'grams', label: 'גרם ביום, לא חובה', hint: 'הכמות שכתובה על השק לכלב שלכם', example: '250' },
]

/** השוואת שקים לפי מחיר לק"ג ולפי יום. הכול מחושב בדפדפן, שום דבר לא נשמר ולא נשלח. */
export function BagCompare() {
  const [bags, setBags] = useState<(BagInput & { id: number })[]>([
    { ...EMPTY_BAG, id: 1 },
    { ...EMPTY_BAG, id: 2 },
  ])
  const [nextId, setNextId] = useState(3)

  const checks = bags.map(checkBag)
  const results = checks.map((c) => c.result)
  const ready = results.filter(Boolean).length
  const v = verdict(bags, results)

  const set = (id: number, key: keyof BagInput, value: string) =>
    setBags((all) => all.map((b) => (b.id === id ? { ...b, [key]: value } : b)))

  function add() {
    setBags((all) => [...all, { ...EMPTY_BAG, id: nextId }])
    setNextId((n) => n + 1)
  }

  return (
    <section id="compare" className="bc" aria-labelledby="bc-title">
      <h2 id="bc-title">איזה שק באמת זול יותר?</h2>
      <p className="bc-lead">מזינים מחיר, משלוח ומשקל. המחירים נשארים בדפדפן שלכם.</p>

      <div className="bc-grid">
        {bags.map((b, i) => {
          const c = checks[i]
          const r = c.result
          const name = bagName(b, i)
          const touched = b.price !== '' || b.weight !== '' || b.delivery !== '' || b.grams !== ''
          return (
            <fieldset key={b.id} className={v?.best === i ? 'bc-bag best' : 'bc-bag'}>
              <legend>{name}</legend>
              <div className="bc-f">
                <label htmlFor={`bc-${b.id}-name`}>שם, לא חובה</label>
                <input id={`bc-${b.id}-name`} type="text" maxLength={40} autoComplete="off" value={b.name} onChange={(e) => set(b.id, 'name', e.target.value)} />
              </div>
              {FIELDS.map((f) => {
                const id = `bc-${b.id}-${f.key}`
                const err = c.errors[f.key]
                return (
                  <div key={f.key} className="bc-f">
                    <label htmlFor={id}>{f.label}</label>
                    {f.hint && <small id={`${id}-h`}>{f.hint}</small>}
                    <input
                      id={id}
                      type="text"
                      inputMode="decimal"
                      autoComplete="off"
                      dir="ltr"
                      maxLength={12}
                      placeholder={f.example}
                      value={b[f.key]}
                      aria-invalid={Boolean(err)}
                      aria-describedby={[f.hint && `${id}-h`, err && `${id}-e`].filter(Boolean).join(' ') || undefined}
                      onChange={(e) => set(b.id, f.key, e.target.value)}
                    />
                    {err && <span id={`${id}-e`} role="alert" className="bc-err">{err}</span>}
                  </div>
                )
              })}

              <div className="bc-out" aria-live="polite">
                {r ? (
                  <dl>
                    <div><dt>לק״ג, בלי משלוח</dt><dd>{num(r.perKg)} ₪</dd></div>
                    <div><dt>לק״ג, כולל משלוח</dt><dd>{r.perKgDelivered === null ? 'לא מולא' : `${num(r.perKgDelivered)} ₪`}</dd></div>
                    {r.daysPerBag !== null && (
                      <div><dt>שק אחד מספיק ל</dt><dd>{r.daysPerBag < 1 ? 'פחות מיום' : `כ-${num(Math.floor(r.daysPerBag), 0)} ימים`}</dd></div>
                    )}
                    {r.perDay !== null && (
                      <div><dt>ליום, {r.perKgDelivered === null ? 'בלי משלוח' : 'כולל משלוח'}</dt><dd>{num(r.perDay)} ₪</dd></div>
                    )}
                  </dl>
                ) : (
                  <p>
                    {Object.keys(c.errors).length > 0
                      ? 'תקנו את השדה המסומן, והתוצאה תופיע כאן.'
                      : touched
                        ? `חסר עוד: ${c.missing.join(', ')}.`
                        : 'התוצאה תופיע כאן.'}
                  </p>
                )}
              </div>
              {bags.length > 2 && (
                <button type="button" className="bc-btn" onClick={() => setBags((all) => all.filter((x) => x.id !== b.id))}>
                  הסרה של {name}
                </button>
              )}
            </fieldset>
          )
        })}
      </div>

      <div className="bc-actions">
        {bags.length < MAX_BAGS && <button type="button" className="bc-btn" onClick={add}>הוספת שק</button>}
        <button type="button" className="bc-btn" onClick={() => setBags((all) => all.map((b) => ({ ...EMPTY_BAG, id: b.id })))}>ניקוי הכול</button>
      </div>

      <p className="bc-verdict" role="status">
        {v ? v.text : ready === 1 ? 'מלאו עוד שק אחד כדי להשוות.' : ''}
      </p>

      {ready > 0 && (
        <ShareResult
          label="לשלוח את ההשוואה"
          text={shareText(bags, results)}
          url="https://walkonfour.org/dog-food-prices"
        />
      )}

      <details className="bc-how">
        <summary>איך זה מחושב?</summary>
        <p>מחיר לק״ג הוא הסכום ששילמתם, חלקי כל הקילוגרמים. לדוגמה: 240 ₪ על 12 ק״ג הם 20 ₪ לק״ג. עם משלוח של 24 ₪ זה 22 ₪ לק״ג.</p>
        <p>מחיר ליום הוא המחיר לק״ג כפול הכמות שהכלב אוכל ביום. הכמות שונה ממזון למזון, ולכן שק יקר יותר יכול לצאת זול יותר ליום.</p>
        <p>הנחה מזינים פעם אחת, בתוך הסכום ששילמתם. משווים מזון יבש למזון יבש, כי במזון רטוב יש הרבה מים.</p>
      </details>

      <style jsx>{`
        .bc { margin: 0 0 34px; padding: 22px clamp(12px, 4vw, 24px); border-radius: 22px; background: #fffaf0; border: 1px solid rgba(201, 154, 91, 0.45); scroll-margin-top: 90px; }
        h2 { margin: 0 0 4px; font-size: 24px; font-weight: 900; color: var(--ink); }
        .bc-lead { margin: 0 0 16px; font-size: 16.5px; line-height: 1.6; color: #5b4d3c; }
        .bc-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(240px, 100%), 1fr)); gap: 14px; }
        .bc-bag { min-width: 0; margin: 0; padding: 10px 14px 14px; border: 1.5px solid #e3dccd; border-radius: 16px; background: #fff; display: flex; flex-direction: column; gap: 12px; }
        .bc-bag.best { border-color: var(--brand-dark); box-shadow: 0 0 0 2px var(--brand-dark); }
        legend { max-width: 100%; padding: 0 6px; font-size: 18px; font-weight: 900; color: var(--ink); overflow-wrap: anywhere; }
        .bc-f { display: flex; flex-direction: column; gap: 3px; }
        label { font-size: 16px; font-weight: 800; color: var(--ink); }
        small { font-size: 14.5px; line-height: 1.45; color: #6b5d4c; }
        input { width: 100%; min-width: 0; min-height: 48px; padding: 0 12px; border: 1.5px solid #94724a; border-radius: 12px; background: #fff; color: var(--ink); font: inherit; font-size: 17px; }
        input[dir='ltr'] { text-align: right; }
        input::placeholder { color: #8b7c68; }
        input:focus-visible, button:focus-visible, summary:focus-visible { outline: 3px solid #5c3d17; outline-offset: 2px; }
        input[aria-invalid='true'] { border-color: #a23c2e; background: #fdf3f0; }
        .bc-err { font-size: 15px; font-weight: 700; line-height: 1.45; color: #a23c2e; }
        .bc-out { margin-top: auto; padding: 12px; border-radius: 12px; background: #fdf6e9; font-size: 16px; line-height: 1.5; color: #4d4234; }
        .bc-out p { margin: 0; }
        dl { margin: 0; display: grid; gap: 6px; }
        dl div { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 0 10px; }
        dt { font-weight: 600; }
        dd { margin: 0; font-weight: 900; color: var(--ink); }
        .bc-actions { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 14px; }
        .bc-btn { min-height: 46px; padding: 8px 18px; border-radius: 999px; border: 1.5px solid #94724a; background: #fff; color: var(--brand-dark); font: inherit; font-size: 16px; font-weight: 800; cursor: pointer; overflow-wrap: anywhere; transition: transform 0.16s ease; }
        .bc-btn:active { transform: scale(0.97); }
        .bc-verdict { margin: 14px 0 0; font-size: 18px; font-weight: 800; line-height: 1.55; color: var(--ink); overflow-wrap: anywhere; }
        .bc-verdict:empty { margin: 0; }
        .bc-how { margin-top: 14px; font-size: 16px; line-height: 1.65; color: #4d4234; }
        .bc-how p { margin: 0 0 8px; }
        summary { min-height: 44px; display: flex; align-items: center; cursor: pointer; font-weight: 800; color: var(--brand-dark); }
        summary::before { content: '+'; margin-inline-end: 8px; font-size: 20px; }
        .bc-how[open] summary::before { content: '-'; }
        @media (prefers-reduced-motion: reduce) {
          .bc-btn { transition: none; }
          .bc-btn:active { transform: none; }
        }
      `}</style>
    </section>
  )
}
