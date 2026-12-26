'use client'

import { useMemo, useState } from 'react'
import type { RuFoodRow } from '@/lib/ruFood'

const LABEL = { ok: 'Можно', care: 'Понемногу', no: 'Лучше нет', danger: 'Опасно' } as const
const ORDER = ['danger', 'no', 'care', 'ok'] as const
const norm = (s: string) => s.toLowerCase().replace(/ё/g, 'е').replace(/[^а-яa-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim()

/** טבלת המאכלים ברוסית. כל השורות מרונדרות בשרת, ולכן נקראות גם בלי JavaScript. מה שמקלידים לא נשלח לשום מקום. */
export function RuFood({ rows }: { rows: RuFoodRow[] }) {
  const [query, setQuery] = useState('')
  const [only, setOnly] = useState<keyof typeof LABEL | null>(null)
  const q = norm(query)
  const shown = useMemo(
    () => rows.filter((r) => (!only || r.verdict === only) && (!q || norm(`${r.name} ${r.aka}`).includes(q))),
    [rows, q, only],
  )
  return (
    <>
      <div className="no-print">
        <label htmlFor="ruf-q" className="ruf-label">Какой продукт проверить?</label>
        <input id="ruf-q" className="ruf-input" type="search" autoComplete="off" placeholder="Например: хурма" value={query} onChange={(e) => setQuery(e.target.value)} />
        <div className="ruf-chips" role="group" aria-label="Показать только">
          <button type="button" className="kv-press" aria-pressed={only === null} onClick={() => setOnly(null)}>Все</button>
          {ORDER.map((v) => (
            <button key={v} type="button" className="kv-press" aria-pressed={only === v} onClick={() => setOnly(only === v ? null : v)}>{LABEL[v]}</button>
          ))}
        </div>
        <p className="ru-note" role="status" aria-live="polite">Показано: {shown.length} из {rows.length}</p>
      </div>
      {shown.length === 0 ? (
        <p>Такого продукта в таблице пока нет. Пока не узнали точно, не давайте его собаке. Уже съела? Звоните ветеринару.</p>
      ) : (
        <table className="ru-table stack">
          <thead><tr><th scope="col">Продукт</th><th scope="col">Ответ</th><th scope="col">Что важно знать</th></tr></thead>
          <tbody>
            {shown.map((r) => (
              <tr key={r.slug} id={`eda-${r.slug}`}>
                <th scope="row">{r.name}</th>
                <td><span className={`ruf-badge ruf-${r.verdict}`}>{LABEL[r.verdict]}</span></td>
                <td>{r.text} <a className="link ruf-src" href={r.source.url} target="_blank" rel="noopener noreferrer" aria-label={`Источник: ${r.name}, ${r.source.label}`}>{r.source.label}</a></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  )
}
