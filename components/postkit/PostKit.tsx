'use client'

import { useState } from 'react'
import type { KitPost } from '@/lib/postKit'
import { KitCard } from './KitCard'
import { PollCards } from './PollCards'

const CSS = `
  .pk-tabs { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 18px; }
  .pk-tab { min-height: 48px; padding: 0 20px; border-radius: 999px; border: 1.5px solid rgba(201,154,91,.55); background: #fff; color: #3d3226; font: inherit; font-weight: 800; font-size: 16.5px; cursor: pointer; transition: transform .16s cubic-bezier(0.23, 1, 0.32, 1), background-color .15s ease; }
  .pk-tab[aria-pressed="true"] { background: #2a2018; color: #fff; border-color: #2a2018; }
  .pk-tab:active, .pk-btn:active { transform: scale(.97); }
  .pk-tab:focus-visible, .pk-btn:focus-visible, .pk-select:focus-visible { outline: 3px solid #5c3d17; outline-offset: 2px; }
  .pk-hint { font-size: 16.5px; line-height: 1.75; color: #4a3d2e; max-width: 760px; margin: 0 0 18px; }
  .pk-select-row { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; margin-bottom: 20px; }
  .pk-select-row label { font-weight: 800; font-size: 17px; }
  .pk-select { min-height: 48px; padding: 0 14px; border-radius: 12px; border: 1.5px solid rgba(201,154,91,.6); background: #fff; font: inherit; font-size: 17px; min-width: 240px; }
  .pk-card { display: grid; grid-template-columns: 260px 1fr; gap: 22px; background: #fff; border: 1px solid rgba(201,154,91,.28); border-radius: 20px; padding: 18px; margin-bottom: 20px; }
  .pk-img { width: 100%; height: auto; aspect-ratio: 4 / 5; border-radius: 14px; background: #2a2018; display: block; }
  .pk-title { font-size: 20px; font-weight: 900; margin: 0 0 10px; color: var(--ink); line-height: 1.35; }
  .pk-text { white-space: pre-wrap; font: inherit; font-size: 16.5px; line-height: 1.7; color: #33291e; background: #fbf7ef; border: 1px solid rgba(201,154,91,.25); border-radius: 12px; padding: 14px 16px; margin: 0 0 12px; overflow-wrap: anywhere; }
  .pk-actions { display: flex; flex-wrap: wrap; gap: 10px; }
  .pk-btn { display: inline-flex; align-items: center; justify-content: center; min-height: 48px; padding: 0 18px; border-radius: 12px; border: 1.5px solid rgba(201,154,91,.6); background: #fff; color: #3d3226; font: inherit; font-weight: 800; font-size: 16px; cursor: pointer; text-decoration: none; transition: transform .16s cubic-bezier(0.23, 1, 0.32, 1); }
  .pk-btn.primary { background: #2a2018; border-color: #2a2018; color: #fff; }
  .pk-alt { font-size: 15px; color: #5b4d3c; line-height: 1.6; margin: 12px 0 0; }
  .pk-wait { max-width: 760px; background: #fff; border: 1px solid rgba(201,154,91,.28); border-radius: 20px; padding: 18px 20px; }
  .pk-wait h2 { font-size: 21px; font-weight: 900; margin: 0 0 6px; color: var(--ink); }
  .pk-wait p { font-size: 16.5px; line-height: 1.7; color: #4a3d2e; margin: 0 0 10px; }
  .pk-wait ul { list-style: none; margin: 0; padding: 0; }
  .pk-wait li { display: flex; justify-content: space-between; align-items: center; gap: 14px; padding: 12px 0; border-top: 1px solid rgba(201,154,91,.25); font-size: 17px; line-height: 1.45; }
  .pk-wait li a { color: var(--ink); font-weight: 700; text-decoration: underline; text-underline-offset: 4px; }
  .pk-wait li span { flex-shrink: 0; color: #5b4d3c; font-size: 16px; }
  @media (max-width: 720px) {
    .pk-card { grid-template-columns: 1fr; }
    .pk-img { max-width: 300px; margin: 0 auto; }
    .pk-btn { flex: 1 1 100%; }
  }
`

type Tab = KitPost['kind']

const HINT: Record<Tab, string> = {
  city: 'לקבוצות מקומיות: קבוצת השכונה, קבוצת העיר, קבוצת בעלי הכלבים של העיר. פוסט על העיר של מי שקורא אותו מקבל הרבה יותר תשומת לב מפוסט כללי. לפני שמפרסמים בקבוצה שאינה שלכם, בדקו בכללים שלה שמותר לשים קישור.',
  quiz: 'לקבוצה שלנו ולעמוד. שאלה עם אפשרויות מזמינה תגובות, ותגובות הן מה שגורם לפייסבוק להראות את הפוסט לעוד אנשים. אחרי יום אפשר לכתוב בתגובה את התשובה הנכונה.',
  food: 'לקבוצה שלנו, ולקבוצות שמותר בהן לפרסם. שאלה על אוכל היא הפוסט הכי קל להגיב עליו, כי לכל אחד יש סיפור על משהו שהכלב גנב. עונים לכל מי שהגיב, ואחרי יום כותבים בתגובה את התשובה הנכונה.',
  price: 'טבלת מחירים שאנשים שומרים, עם שאלה בסוף: כמה שילמתם אתם? מתאים לקבוצה שלנו, לעמוד, ולקבוצות שמותר בהן לפרסם. מתחת לתמונה אותם מחירים גם בטקסט.',
  check: 'רשימה קצרה ששומרים ומעבירים הלאה, עם שאלה בסוף. מתאים לקבוצה שלנו, לעמוד, ולקבוצות שמותר בהן לפרסם. את רשימת הזיקוקים מפרסמים ב-30 וב-31 בדצמבר ולפני יום העצמאות.',
  answer: 'פוסטים ששומרים ומשתפים. התשובה כולה כתובה בפוסט עצמו, כך שהוא שווה משהו גם למי שלא לוחץ על הקישור. מתאים גם כתגובה כשמישהו שואל בדיוק את השאלה הזאת בקבוצה אחרת.',
  poll: 'פוסט המשך לסקר: מראים מה ענו עד עכשיו, ומזמינים את מי שעוד לא הצביע. המספרים בתמונה נלקחים מההצבעות ברגע שהעמוד נפתח. אם עבר זמן, רעננו את העמוד והורידו שוב.',
}

export function PostKit({ cities, quiz, food, prices, checks, answers, polls }: { cities: KitPost[]; quiz: KitPost[]; food: KitPost[]; prices: KitPost[]; checks: KitPost[]; answers: KitPost[]; polls: KitPost[] }) {
  const [tab, setTab] = useState<Tab>('city')
  const [city, setCity] = useState(cities[0]?.id ?? '')

  const tabs: { key: Tab; label: string }[] = [
    { key: 'city', label: `גינות לפי עיר (${cities.length})` },
    { key: 'quiz', label: `שאלות מהחידון (${quiz.length})` },
    { key: 'food', label: `שאלות על אוכל (${food.length})` },
    { key: 'price', label: `מחירונים (${prices.length})` },
    { key: 'check', label: `רשימות לשמירה (${checks.length})` },
    { key: 'answer', label: `תשובות למצבי חירום (${answers.length})` },
    { key: 'poll', label: 'תוצאות סקרים' },
  ]
  const shown = tab === 'city' ? cities.filter((c) => c.id === city) : tab === 'quiz' ? quiz : tab === 'food' ? food : tab === 'price' ? prices : tab === 'check' ? checks : tab === 'answer' ? answers : []

  return (
    <div>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <div className="pk-tabs" role="group" aria-label="סוג הפוסט">
        {tabs.map((t) => (
          <button key={t.key} type="button" className="pk-tab" aria-pressed={tab === t.key} onClick={() => setTab(t.key)}>
            {t.label}
          </button>
        ))}
      </div>

      <p className="pk-hint">{HINT[tab]}</p>

      {tab === 'city' && (
        <div className="pk-select-row">
          <label htmlFor="pk-city">עיר:</label>
          <select id="pk-city" className="pk-select" value={city} onChange={(e) => setCity(e.target.value)}>
            {cities.map((c) => (
              <option key={c.id} value={c.id}>{c.label}</option>
            ))}
          </select>
        </div>
      )}

      {tab === 'poll' && <PollCards posts={polls} />}

      {shown.map((p) => (
        <KitCard key={p.id} p={p} />
      ))}
    </div>
  )
}
