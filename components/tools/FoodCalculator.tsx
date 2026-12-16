'use client'

import { useMemo, useState } from 'react'
import { FEED_MODES, FOOD_CALC_SOURCES, FOOD_WEIGHT, calcFood, checkKcal } from '@/lib/foodCalc'
import { useCountUp } from './useCountUp'
import { ShareResult } from '@/components/shared/ShareResult'
import { GroupAsk } from '@/components/shared/GroupAsk'

export function FoodCalculator() {
  const [weight, setWeight] = useState(12)
  const [modeId, setModeId] = useState('adult')
  const [kcal, setKcal] = useState('360') // נשמר כמחרוזת כדי לאפשר מצב ריק בזמן ההקלדה
  const [meals, setMeals] = useState(2)

  const mode = FEED_MODES.find((m) => m.id === modeId) ?? FEED_MODES[2]
  const { ok: kcalOk, value: kcalNum, message: kcalMessage } = checkKcal(kcal)
  const result = useMemo(() => calcFood(weight, mode.factor, kcalNum, meals), [weight, mode, kcalNum, meals])
  const gramsLow = calcFood(weight, mode.low, kcalNum, meals).gramsPerDay
  const gramsHigh = calcFood(weight, mode.high, kcalNum, meals).gramsPerDay

  // המספרים בכרטיס ה"פרס" מתגלגלים לערך החדש בכל שינוי (מכבד reduced-motion).
  const gramsPerDay = useCountUp(result.gramsPerDay)
  const gramsPerMeal = useCountUp(result.gramsPerMeal)
  const dailyKcal = useCountUp(result.dailyKcal)

  // מיקום ידית הסליידר באחוזים - לחישוב הבועה הצפה עם הערך.
  const weightPct = ((weight - FOOD_WEIGHT.min) / (FOOD_WEIGHT.max - FOOD_WEIGHT.min)) * 100

  return (
    <div className="card fc-card" style={{ padding: 28 }}>
      {/* משקל */}
      <div style={{ marginBottom: 26 }}>
        <label htmlFor="fc-weight" style={{ display: 'block', fontWeight: 700, marginBottom: 10, color: '#3a3128', fontSize: 16 }}>
          משקל הכלב: <strong style={{ color: '#8a5f2e' }}>{weight} ק״ג</strong>
        </label>
        <div className="fc-slider-wrap">
          <input
            id="fc-weight"
            type="range"
            min={FOOD_WEIGHT.min}
            max={FOOD_WEIGHT.max}
            step={FOOD_WEIGHT.step}
            value={weight}
            onChange={(e) => setWeight(Number(e.target.value))}
            className="fc-range"
            aria-label="משקל בקילוגרמים"
          />
          {/* בועת ערך צפה מעל הידית - משוב מיידי וברור */}
          <span
            className="fc-bubble"
            aria-hidden="true"
            style={{ insetInlineStart: `calc(${weightPct}% )`, transform: `translateX(${weightPct > 50 ? '' : '-'}50%)` }}
          >
            {weight}
          </span>
        </div>
        <div className="fc-scale" aria-hidden="true">
          <span>קטן</span>
          <span>בינוני</span>
          <span>גדול</span>
        </div>
      </div>

      {/* מצב */}
      <div role="group" aria-label="שלב חיים ומצב" style={{ marginBottom: 24 }}>
        <span style={{ display: 'block', fontWeight: 700, marginBottom: 10, color: '#3a3128', fontSize: 16 }}>שלב חיים / מצב</span>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(170px, 100%), 1fr))', gap: 10 }}>
          {FEED_MODES.map((m) => {
            const on = m.id === modeId
            return (
              <button
                key={m.id}
                type="button"
                aria-pressed={on}
                onClick={() => setModeId(m.id)}
                className={`fc-mode${on ? ' on' : ''}`}
              >
                {m.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* פרמטרים נוספים */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(190px, 100%), 1fr))', gap: 16, marginBottom: 8 }}>
        <div className="field" style={{ marginBottom: 0 }}>
          <label htmlFor="fc-kcal">אנרגיית המזון (קק״ל ל-100 ג׳)</label>
          <input
            id="fc-kcal"
            className="input"
            type="number"
            min={50}
            aria-invalid={!kcalOk}
            aria-describedby="fc-kcal-note"
            max={600}
            value={kcal}
            onChange={(e) => setKcal(e.target.value)}
            dir="ltr"
          />
          <span id="fc-kcal-note" role="status" className={kcalOk ? 'muted' : undefined} style={{ fontSize: 14.5, lineHeight: 1.5, color: kcalOk ? undefined : '#a23c2e', fontWeight: kcalOk ? undefined : 700 }}>
            {kcalMessage}
          </span>
        </div>
        <div className="field" style={{ marginBottom: 0 }}>
          <label htmlFor="fc-meals">ארוחות ביום</label>
          <select id="fc-meals" className="input" value={meals} onChange={(e) => setMeals(Number(e.target.value))}>
            <option value={1}>ארוחה אחת</option>
            <option value={2}>2 ארוחות</option>
            <option value={3}>3 ארוחות</option>
            <option value={4}>4 ארוחות</option>
          </select>
        </div>
      </div>

      {/* תוצאה - כרטיס "פרס" */}
      <div className="fc-prize" aria-live="polite">
        <span className="fc-prize-tag" aria-hidden="true">המנה היומית שלכם</span>
        <div className="fc-prize-grid">
          <div className="fc-prize-hero">
            {/* key על שלב-החיים: כשמשנים מצב, המספר "מתמקם" בקפיצה עדינה (פרס חדש) */}
            <div className="fc-prize-num" key={modeId}>{gramsPerDay}</div>
            <div className="fc-prize-unit">גרם ביום</div>
          </div>
          <div className="fc-prize-side">
            <div className="fc-prize-num-sm">{gramsPerMeal}</div>
            <div className="fc-prize-unit-sm">{result.meals === 1 ? 'גרם בארוחה אחת' : `גרם לארוחה, ${result.meals} ביום`}</div>
          </div>
          <div className="fc-prize-side">
            <div className="fc-prize-num-sm">{dailyKcal}</div>
            <div className="fc-prize-unit-sm">קק״ל ביום</div>
          </div>
        </div>
        {gramsLow !== gramsHigh && (
          <p className="fc-prize-note"><strong>הטווח לפי ההנחיות: {gramsLow}-{gramsHigh} גרם ביום.</strong></p>
        )}
        <p className="fc-prize-note">{mode.note}</p>
      </div>

      <GroupAsk q="הכלב תמיד רעב, או דווקא בררן? שאלו איך אחרים מחלקים את המנה." src="calc-food" cta="לשאול בקבוצת הפייסבוק" />

      <ShareResult
        label="לשלוח את החישוב"
        text={`כמה מזון יבש ביום לכלב של ${weight} ק"ג (${mode.label})? בערך ${result.gramsPerDay} גרם, לפי מזון עם ${kcalNum} קק"ל ל-100 גרם. זה אומדן, ומתאימים לפי המשקל.`}
        url="https://walkonfour.org/food-calculator"
      />

      <section className="fc-how">
        <h2>איך זה מחושב?</h2>
        <p>
          אנרגיה במנוחה היא 70 כפול המשקל בחזקת 0.75. כופלים במקדם לפי שלב החיים, כאן {mode.factor},
          ומחלקים באנרגיה של המזון, כאן {kcalNum} קק״ל ל-100 גרם.
        </p>
        <p>
          זו נקודת התחלה בלבד. הצורך של כלב מסוים יכול להיות שונה בעד 50% מהחישוב, ולכן עוקבים אחרי המשקל ומתאימים.
          אם כתובה על השק כמות אחרת, שאלו את הווטרינר. כלב חולה, כלבה בהיריון או כלב שמקבל מזון רפואי: רק לפי הווטרינר.
        </p>
        <ul>
          {FOOD_CALC_SOURCES.map((x) => (
            <li key={x.url}><a href={x.url} target="_blank" rel="noopener noreferrer">{x.label}</a></li>
          ))}
        </ul>
      </section>

      <style jsx>{`
        .fc-how { margin-top: 22px; font-size: 16px; line-height: 1.7; color: #4d4234; }
        .fc-how h2 { font-size: 20px; font-weight: 900; color: var(--ink); margin: 0 0 6px; }
        .fc-how p { margin: 0 0 10px; }
        .fc-how ul { list-style: none; margin: 0; padding: 0; }
        .fc-how a { display: inline-flex; align-items: center; min-height: 44px; font-weight: 700; color: var(--brand-dark); text-decoration: underline; }

        /* ---- סליידר ידידותי וגדול ---- */
        .fc-slider-wrap {
          position: relative;
          padding-top: 4px;
        }
        .fc-range {
          width: 100%;
          appearance: none;
          -webkit-appearance: none;
          height: 12px;
          border-radius: 100px;
          background: linear-gradient(90deg, #e8c887, #c99a5b);
          background-color: #efe7d6;
          cursor: pointer;
          direction: ltr;
          min-height: 44px;
        }
        .fc-range::-webkit-slider-runnable-track {
          height: 12px;
          border-radius: 100px;
        }
        .fc-range::-webkit-slider-thumb {
          -webkit-appearance: none;
          width: 30px;
          height: 30px;
          margin-top: -9px;
          border-radius: 50%;
          background: #fff;
          border: 4px solid var(--brand);
          box-shadow: 0 3px 10px rgba(201, 154, 91, 0.5);
          cursor: grab;
          transition: transform 0.15s ease;
        }
        .fc-range::-webkit-slider-thumb:active {
          transform: scale(1.14);
          cursor: grabbing;
        }
        .fc-range::-moz-range-thumb {
          width: 30px;
          height: 30px;
          border-radius: 50%;
          background: #fff;
          border: 4px solid var(--brand);
          box-shadow: 0 3px 10px rgba(201, 154, 91, 0.5);
          cursor: grab;
        }
        .fc-range::-moz-range-track {
          height: 12px;
          border-radius: 100px;
          background: #efe7d6;
        }
        .fc-range:focus-visible {
          outline: 3px solid #5c3d17;
          outline-offset: 4px;
        }
        .fc-bubble {
          position: absolute;
          top: -6px;
          direction: ltr;
          background: var(--ink);
          color: #fff;
          font-weight: 900;
          font-size: 13px;
          min-width: 30px;
          text-align: center;
          padding: 3px 7px;
          border-radius: 9px;
          pointer-events: none;
          box-shadow: 0 4px 12px rgba(42, 32, 24, 0.28);
        }
        .fc-scale {
          /* כמו המחוון עצמו: קטן משמאל, גדול מימין */
          direction: ltr;
          display: flex;
          justify-content: space-between;
          margin-top: 8px;
          font-size: 13px;
          font-weight: 700;
          color: #6b5d4c;
        }

        /* ---- כפתורי מצב ---- */
        .fc-mode {
          text-align: right;
          background: #fff;
          border: 1.5px solid #e3dccd;
          border-radius: 14px;
          padding: 13px 16px;
          font-family: inherit;
          font-size: 15px;
          font-weight: 700;
          color: #3a3128;
          cursor: pointer;
          min-height: 52px;
          transition: border-color 0.18s, background 0.18s, transform 0.18s, box-shadow 0.18s;
        }
        @media (hover: hover) {
          .fc-mode:hover {
            border-color: var(--brand);
            transform: translateY(-2px);
          }
        }
        .fc-mode:active {
          transform: scale(0.97);
          transition-duration: 0.16s;
        }
        .fc-mode.on {
          background: #fdf6e9;
          border-color: var(--brand);
          color: #8a5a2b;
          box-shadow: 0 8px 22px rgba(201, 154, 91, 0.18);
        }

        /* ---- כרטיס פרס ---- */
        .fc-prize {
          position: relative;
          overflow: hidden;
          margin-top: 24px;
          background: linear-gradient(155deg, #2f2419, #241a12);
          border-radius: 22px;
          padding: 28px 24px 26px;
          color: #fff;
          box-shadow: 0 18px 44px rgba(42, 32, 24, 0.32);
        }
        /* ברק עדין שחולף פעם אחת כשהכרטיס נכנס - תחושת "פרס" */
        .fc-prize::before {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(115deg, transparent 30%, rgba(232, 200, 135, 0.16) 48%, transparent 66%);
          transform: translateX(-120%);
          animation: fc-shine 1.5s ease 0.25s 1;
          pointer-events: none;
        }
        @keyframes fc-shine {
          to {
            transform: translateX(120%);
          }
        }
        .fc-prize-tag {
          display: inline-block;
          font-size: 13px;
          font-weight: 800;
          letter-spacing: 0.5px;
          color: #e8c887;
          margin-bottom: 14px;
        }
        .fc-prize-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(min(130px, 100%), 1fr));
          gap: 18px;
          text-align: center;
          align-items: baseline;
        }
        .fc-prize-hero { grid-column: 1 / -1; }
        .fc-prize-hero .fc-prize-num {
          font-size: 58px;
          font-weight: 900;
          line-height: 1;
          color: #e8c887;
          font-variant-numeric: tabular-nums;
          text-shadow: 0 4px 18px rgba(232, 200, 135, 0.28);
          /* מתמקם בקפיצה עדינה כשהוא מתחלף (key על שלב-החיים).
             ערך ליטרלי של עקומת ה-spring - var() בתוך shorthand של animation
             עם fallback שמכיל פסיקים שובר את מנתח ה-CSS של styled-jsx. */
          animation: fc-num-settle 0.55s cubic-bezier(0.34, 1.4, 0.5, 1) both;
        }
        @keyframes fc-num-settle {
          0% { transform: scale(0.9); }
          55% { transform: scale(1.05); }
          100% { transform: scale(1); }
        }
        .fc-prize-unit {
          font-size: 15px;
          font-weight: 700;
          margin-top: 6px;
        }
        .fc-prize-num-sm {
          font-size: 36px;
          font-weight: 800;
          line-height: 1;
          color: rgba(255, 255, 255, 0.94);
          font-variant-numeric: tabular-nums;
        }
        .fc-prize-unit-sm {
          font-size: 14px;
          color: rgba(255, 255, 255, 0.85);
          margin-top: 6px;
        }
        .fc-prize-note {
          margin: 20px auto 0;
          max-width: 520px;
          font-size: 14.5px;
          line-height: 1.6;
          color: rgba(255, 255, 255, 0.82);
          text-align: center;
        }

        @media (prefers-reduced-motion: reduce) {
          .fc-mode,
          .fc-range::-webkit-slider-thumb {
            transition: none;
          }
          .fc-mode:active { transform: none; }
          .fc-prize::before {
            animation: none;
            display: none;
          }
          .fc-prize-hero .fc-prize-num { animation: none; }
        }
        :global(html.kv-a11y-reduce-motion) .fc-prize-hero .fc-prize-num,
        :global(html[data-reduce-motion='1']) .fc-prize-hero .fc-prize-num { animation: none; }
        :global(html.kv-a11y-reduce-motion) .fc-prize::before,
        :global(html[data-reduce-motion='1']) .fc-prize::before { animation: none; display: none; }
        :global(html.kv-a11y-reduce-motion) .fc-mode:active,
        :global(html[data-reduce-motion='1']) .fc-mode:active { transform: none; }
      `}</style>
    </div>
  )
}
