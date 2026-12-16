'use client'

import { useId, useState } from 'react'

const money = new Intl.NumberFormat('he-IL', { style: 'currency', currency: 'ILS' })
const labels = ['מספר לילות', 'מחיר ללילה בש״ח', 'סך התוספות לכל השהייה בש״ח']
function cents(raw: string) {
  const value = raw.trim().replace(',', '.')
  if (!/^\d{1,5}(\.\d{1,2})?$/.test(value)) return null
  const [whole, decimal = ''] = value.split('.')
  return Number(whole) * 100 + Number(decimal.padEnd(2, '0'))
}
export function BoardingEstimate() {
  const [data, setData] = useState(['', '', '0'])
  const heading = useId()
  const nights = /^\d{1,3}$/.test(data[0]) ? Number(data[0]) : 0
  const rate = cents(data[1])
  const extra = cents(data[2])
  const valid = nights > 0 && nights <= 365 && rate !== null && extra !== null
  return (
    <section aria-labelledby={heading} style={{padding:20, borderRadius:20, background:'#f3ecde',color:'#302117',marginBlock:20}}>
      <h2 id={heading}>כמה תעלה השהייה בפנסיון?</h2>
      <p>הזינו את המחיר שקיבלתם עבור לילה אחד. הסעה, אוכל ודמי איסוף מאוחר אפשר להוסיף כסכום אחד.</p>
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%, 160px),1fr))',gap:12}}>
        {labels.map((label, i) => (
          <label key={label}>{label}
            <input type="text" dir="ltr" inputMode={i === 0 ? 'numeric' : 'decimal'} value={data[i]}
              maxLength={i === 0 ? 3 : 8}
              onChange={e => setData(data.map((v,k) => k === i ? e.target.value : v))}
              style={{display:'block',width:'100%',boxSizing:'border-box',padding:12,minHeight:48,fontSize:16,borderRadius:10,border:'1px solid #856e54',background:'#fff',color:'#302117'}} />
          </label>
        ))}
      </div>
      <output aria-live="polite" style={{display:'block',marginBlock:12,fontWeight:700}}>
        {valid ? 'סך הכול לשהייה · '+money.format((nights * rate + extra) / 100)
          : 'הזינו 1–365 לילות וסכומים לא שליליים, עד שתי ספרות אחרי הנקודה.'}
      </output>
      <button type="button" onClick={() => setData(['','','0'])} style={{minHeight:44,paddingInline:16}}>איפוס</button>
      <p>החישוב לפי לילות בלבד. ליום בלי לינה בקשו הצעה נפרדת. החישוב מתבצע במכשיר שלכם.</p>
    </section>
  )
}
