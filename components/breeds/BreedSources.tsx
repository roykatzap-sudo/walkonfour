import { BREED_CHECKED, getBreedRefs, type BreedSource } from '@/lib/breedSources'

function List({ items }: { items: BreedSource[] }) {
  return (
    <ul style={{ margin: 0, paddingInlineStart: 20, display: 'grid', gap: 0 }}>
      {items.map((src) => (
        <li key={src.url} style={{ fontSize: 15, lineHeight: 1.6, overflowWrap: 'anywhere' }}>
          <a href={src.url} target="_blank" rel="noopener noreferrer" className="link" style={{ display: 'inline-block', padding: '10px 0', minHeight: 44, boxSizing: 'border-box' }}>
            {src.label}
          </a>
        </li>
      ))}
    </ul>
  )
}

const H3 = { margin: '14px 0 4px', fontSize: 16, fontWeight: 800, color: 'var(--ink)' } as const

/** מקורות בתחתית דף הגזע: הגזע והבריאות, ובנפרד מחירים וחוק. */
export function BreedSources({ slug, name, market }: { slug: string; name: string; market: BreedSource[] }) {
  const refs = getBreedRefs(slug)
  const seen = new Set(refs.map((r) => r.url))
  const rest = market.filter((m) => !seen.has(m.url))
  if (refs.length === 0 && rest.length === 0) return null
  return (
    <section aria-labelledby="breed-sources" style={{ marginTop: 28, background: '#fff', border: '1px solid rgba(201,154,91,.22)', borderRadius: 16, padding: '20px 22px' }}>
      <h2 id="breed-sources" style={{ margin: 0, fontSize: 20, fontWeight: 900, color: 'var(--ink)' }}>מקורות</h2>
      {refs.length > 0 && (
        <>
          <h3 style={H3}>{name}: מידות, אופי ובריאות</h3>
          <p className="muted" style={{ margin: '0 0 6px', fontSize: 14.5, lineHeight: 1.6 }}>נבדק ב-{BREED_CHECKED}. רוב המקורות באנגלית.</p>
          <List items={refs} />
        </>
      )}
      {rest.length > 0 && (
        <>
          <h3 style={H3}>מחירים, הוצאות, בטיחות וחוק</h3>
          <p className="muted" style={{ margin: '0 0 6px', fontSize: 14.5, lineHeight: 1.6 }}>נבדק בדצמבר 2026.</p>
          <List items={rest} />
        </>
      )}
    </section>
  )
}
