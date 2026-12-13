/* ════════════════════════════════════════════════════════════
   חלקים משותפים לעמוד /laws ולדפים /laws/[slug].
   רכיבי שרת טהורים: בלי state ובלי אפקטים.
   ════════════════════════════════════════════════════════════ */

import type { ReactNode } from 'react'
import type { LawSection, LawSource, LawTable } from '@/lib/lawSpokes'
import { GroupLink } from '@/components/shared/GroupLink'

/** מרנדר **הדגשה** ו-[טקסט](כתובת). התוכן שלנו, לא קלט משתמש. */
export function rich(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g).map((part, i) => {
    if (part.startsWith('**')) return <strong key={i}>{part.slice(2, -2)}</strong>
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/)
    if (link) {
      const external = /^https?:/.test(link[2])
      return (
        <a key={i} href={link[2]} className="link" {...(external ? { target: '_blank', rel: 'noopener' } : {})}>
          {link[1]}
        </a>
      )
    }
    return part
  })
}

/** תאריך ISO -> "14 בדצמבר 2026". */
export function hebrewDate(iso: string): string {
  return new Intl.DateTimeFormat('he-IL', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(iso))
}

export function LawStyles() {
  return (
    <style
      dangerouslySetInnerHTML={{
        __html: `
          .law-faq { transition: border-color var(--kv-dur-2,.34s) var(--kv-ease-warm,ease), box-shadow var(--kv-dur-2,.34s) var(--kv-ease-warm,ease); }
          .law-faq[open] { border-color: rgba(201,154,91,.55); box-shadow: 0 6px 20px rgba(42,32,24,.07); }
          .law-faq summary { list-style: none; display: flex; align-items: center; justify-content: space-between; gap: 12px; }
          .law-faq summary::-webkit-details-marker { display: none; }
          .law-faq summary::after {
            content: ''; width: 9px; height: 9px; flex-shrink: 0; margin-inline-end: 4px;
            border-inline-end: 2.5px solid #a97c46; border-bottom: 2.5px solid #a97c46;
            transform: rotate(-45deg) translate(2px,-2px); transform-origin: center;
            transition: transform 200ms cubic-bezier(.23,1,.32,1);
          }
          [dir="rtl"] .law-faq summary::after { transform: rotate(45deg); }
          [dir="rtl"] .law-faq[open] summary::after { transform: rotate(225deg); }
          .law-faq:focus-within { outline: 3px solid rgba(201,154,91,.5); outline-offset: 2px; }
          .law-table-wrap { overflow-x: auto; border: 1px solid rgba(201,154,91,.3); border-radius: 14px; background: #fff; }
          .law-table { width: 100%; border-collapse: collapse; font-size: 16px; line-height: 1.6; }
          .law-table th, .law-table td { padding: 12px 14px; text-align: start; vertical-align: top; border-bottom: 1px solid rgba(201,154,91,.2); color: #3a2e22; }
          .law-table thead th { background: #fdf6e9; font-weight: 800; color: #2a2018; }
          .law-table tbody th { font-weight: 700; color: #2a2018; }
          .law-table tbody td:nth-child(2) { font-weight: 700; }
          .law-table tbody tr:last-child th, .law-table tbody tr:last-child td { border-bottom: none; }
          .law-spoke {
            display: flex; flex-direction: column; gap: 3px; padding: 15px 16px;
            background: #fff; border: 1px solid rgba(201,154,91,.22); border-radius: 14px;
            text-decoration: none; color: var(--ink); transition: transform 160ms cubic-bezier(.23,1,.32,1), border-color 160ms ease;
          }
          .law-spoke:active { transform: scale(.98); }
          .law-spoke:focus-visible { outline: 3px solid rgba(201,154,91,.55); outline-offset: 3px; }
          @media (hover: hover) and (pointer: fine) {
            .law-faq:hover, .law-spoke:hover { border-color: rgba(201,154,91,.55); }
          }
          @media (max-width: 640px) {
            .law-table thead { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
            .law-table tr { display: block; padding: 12px 0; border-bottom: 1px solid rgba(201,154,91,.25); }
            .law-table tbody tr:last-child { border-bottom: none; }
            .law-table th, .law-table td { display: block; border-bottom: none; padding: 3px 16px; }
            .law-table td::before { content: attr(data-label) ': '; font-weight: 800; color: #8a6431; }
          }
          @media (prefers-reduced-motion: reduce) {
            .law-faq, .law-faq summary::after, .law-spoke { transition: none; }
          }
        `,
      }}
    />
  )
}

export function LegalNote() {
  return (
    <div role="note" style={{ marginTop: 8, padding: '14px 18px', background: '#fdf6f0', border: '1.5px solid #e8c49a', borderRadius: 14 }}>
      <p style={{ margin: 0, fontSize: 15, color: '#6b4c2a', lineHeight: 1.65 }}>
        <strong>המידע באתר זה הוא מידע כללי בלבד ואינו מהווה ייעוץ משפטי.</strong> הוא אינו תחליף לפנייה לעורך דין. במצב של מחלוקת, תביעה, קנס או שאלה משפטית קונקרטית - פנו לייעוץ מקצועי.
      </p>
    </div>
  )
}

export function QuickAnswer({ text, updated }: { text: string; updated: string }) {
  return (
    <section style={{ marginTop: 16, padding: '20px 22px', background: '#fdf6e9', border: '1px solid rgba(201,154,91,.3)', borderInlineStart: '5px solid var(--brand)', borderRadius: 16 }}>
      <h2 style={{ fontWeight: 800, color: 'var(--brand-dark, #a97c46)', fontSize: 15, margin: '0 0 6px' }}>בקצרה</h2>
      <p style={{ margin: 0, fontSize: 17.5, color: '#2a2018', lineHeight: 1.75, fontWeight: 600 }}>{rich(text)}</p>
      <p style={{ margin: '12px 0 0', fontSize: 14, color: '#6b5d4a', lineHeight: 1.6 }}>
        בדקנו מול נוסח החוק ועדכנו ב-<time dateTime={updated}>{hebrewDate(updated)}</time>.
      </p>
    </section>
  )
}

export function LawTableView({ table }: { table: LawTable }) {
  return (
    <figure style={{ margin: '14px 0 20px' }}>
      <figcaption style={{ fontSize: 16.5, fontWeight: 800, color: '#2a2018', marginBottom: 8 }}>{table.caption}</figcaption>
      <div className="law-table-wrap">
        {/* role-ים מפורשים: בטלפון השורות מוצגות ככרטיסים, וספארי מוחק אז את סמנטיקת הטבלה */}
        <table className="law-table" role="table">
          <thead role="rowgroup">
            <tr role="row">{table.head.map((h) => <th key={h} scope="col" role="columnheader">{h}</th>)}</tr>
          </thead>
          <tbody role="rowgroup">
            {table.rows.map((row, r) => (
              <tr key={r} role="row">
                {row.map((c, k) =>
                  k === 0 ? (
                    <th key={k} scope="row" role="rowheader">{rich(c)}</th>
                  ) : (
                    <td key={k} role="cell" data-label={table.head[k]}>{rich(c)}</td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {table.note && <p style={{ fontSize: 14, lineHeight: 1.7, margin: '8px 0 0', color: '#6b5d4a' }}>{table.note}</p>}
    </figure>
  )
}

export function LawSectionView({ section, id }: { section: LawSection; id?: string }) {
  const p = { fontSize: 16.5, color: '#3a2e22', lineHeight: 1.85, margin: '0 0 12px', maxWidth: '66ch' } as const
  return (
    <section id={id} style={{ marginBottom: 32, scrollMarginTop: 80 }}>
      <h2 style={{ fontSize: 23, fontWeight: 900, color: 'var(--ink)', margin: '0 0 12px', borderBottom: '2px solid rgba(201,154,91,.25)', paddingBottom: 8, lineHeight: 1.35 }}>{section.heading}</h2>
      {section.paragraphs.map((t, j) => <p key={j} style={p}>{rich(t)}</p>)}
      {section.bullets && (
        <ul style={{ margin: '0 0 12px', paddingInlineStart: 24, maxWidth: '66ch' }}>
          {section.bullets.map((b, j) => <li key={j} style={{ fontSize: 16.5, color: '#3a2e22', lineHeight: 1.8, marginBottom: 8 }}>{rich(b)}</li>)}
        </ul>
      )}
      {section.table && <LawTableView table={section.table} />}
    </section>
  )
}

/** הזמנה לקבוצת הפייסבוק עם שאלה שמתאימה לנושא הדף. */
export function LawCommunityAsk({ text }: { text: string }) {
  return (
    <GroupLink
      src="law-inline"
      className="kv-press no-print"
      style={{
        display: 'flex', alignItems: 'center', gap: 14, textDecoration: 'none', margin: '0 0 32px',
        background: '#eef4ff', border: '1px solid rgba(24,119,242,.28)', borderRadius: 16, padding: '16px 20px',
      }}
    >
      <span aria-hidden="true" style={{ flexShrink: 0, width: 40, height: 40, borderRadius: '50%', background: '#1877f2', display: 'grid', placeItems: 'center' }}>
        <svg viewBox="0 0 24 24" width="22" height="22" fill="#fff"><path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5 3.66 9.15 8.44 9.94v-7.03H7.9v-2.91h2.54V9.85c0-2.52 1.49-3.91 3.78-3.91 1.09 0 2.24.2 2.24.2v2.47h-1.26c-1.24 0-1.63.78-1.63 1.57v1.88h2.78l-.44 2.91h-2.34V22c4.78-.79 8.43-4.94 8.43-9.94z" /></svg>
      </span>
      <span style={{ fontSize: 16, lineHeight: 1.6, color: '#1b2a44', fontWeight: 600 }}>
        {text}{' '}
        <span style={{ color: '#0f5fcc', fontWeight: 800, whiteSpace: 'nowrap' }}>לקבוצת הפייסבוק ←</span>
      </span>
    </GroupLink>
  )
}

export function LawFaq({ items }: { items: { q: string; a: string }[] }) {
  return (
    <section style={{ marginTop: 16 }}>
      <h2 style={{ fontSize: 23, fontWeight: 900, color: 'var(--ink)', margin: '0 0 14px' }}>שאלות נפוצות</h2>
      <div style={{ display: 'grid', gap: 10 }}>
        {items.map((f, i) => (
          <details key={i} className="law-faq" style={{ background: '#fff', border: '1px solid rgba(201,154,91,.22)', borderRadius: 14, padding: '14px 18px' }}>
            <summary className="kv-press" style={{ cursor: 'pointer', fontWeight: 800, color: 'var(--ink)', fontSize: 16.5, lineHeight: 1.5 }}>{f.q}</summary>
            <p style={{ margin: '10px 0 0', fontSize: 16, color: '#4d4032', lineHeight: 1.8 }}>{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  )
}

export function LawUnchecked({ items }: { items: string[] }) {
  return (
    <section style={{ marginTop: 32, padding: '18px 22px', background: '#fff', border: '1px dashed rgba(201,154,91,.55)', borderRadius: 16 }}>
      <h2 style={{ fontSize: 18, fontWeight: 900, color: 'var(--ink)', margin: '0 0 8px' }}>מה לא בדקנו</h2>
      <ul style={{ margin: 0, paddingInlineStart: 22 }}>
        {items.map((t, i) => <li key={i} style={{ fontSize: 15.5, color: '#4d4032', lineHeight: 1.75, marginBottom: 4 }}>{t}</li>)}
      </ul>
    </section>
  )
}

export function LawSources({ items }: { items: LawSource[] }) {
  return (
    <section style={{ marginTop: 24, padding: '20px 22px', background: '#fff', border: '1px solid rgba(201,154,91,.28)', borderRadius: 16 }}>
      <h2 style={{ fontSize: 18, fontWeight: 900, color: 'var(--ink)', margin: '0 0 10px' }}>המקורות שקראנו</h2>
      <ul style={{ margin: 0, paddingInlineStart: 22 }}>
        {items.map((s) => (
          <li key={s.url} style={{ fontSize: 15.5, lineHeight: 1.8, marginBottom: 4 }}>
            <a href={s.url} target="_blank" rel="noopener" className="link">{s.label}</a>
          </li>
        ))}
      </ul>
      <p style={{ margin: '12px 0 0', fontSize: 14, color: '#6b5d4a', lineHeight: 1.65 }}>
        נוסחי החקיקה נקראו בוויקיטקסט. זה נוסח נוח לקריאה אבל לא רשמי. הנוסח המחייב הוא זה שפורסם ברשומות.
      </p>
    </section>
  )
}
