'use client'

import { useMemo, useState } from 'react'
import { QuietLink as Link } from '@/components/shared/QuietLink'
import { Icon } from '@/components/shared/Icon'
import { Reveal3D } from '@/components/fx/Reveal3D'
import { Tilt3D } from '@/components/fx/Tilt3D'

/** מה שהרשימה מציגה על כל מדריך. נבנה בשרת, כדי שהדפדפן לא יוריד את כל המאמרים המלאים. */
export type ArticleCard = { slug: string; title: string; excerpt: string; readMinutes: number; name: string; en: string; face: string }

export function ArticleSearch({ articles }: { articles: ArticleCard[] }) {
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return articles
    return articles.filter((a) => [a.title, a.excerpt, a.name, a.en].some((t) => t.toLowerCase().includes(q)))
  }, [query, articles])

  return (
    <div>
      {/* ── חיפוש ── */}
      <div
        style={{
          padding: 16,
          borderRadius: 18,
          marginBottom: 24,
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          flexWrap: 'wrap',
          background: '#fff',
          border: '1px solid rgba(42,32,24,.08)',
          boxShadow: 'var(--shadow-sm)',
        }}
      >
        <Icon name="search" size={22} style={{ color: '#8a5f2e' }} />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="חפשו מדריך - שם גזע, בעברית או באנגלית…"
          aria-label="חיפוש מדריך גזע"
          style={{ flex: '1 1 220px', minWidth: 0, padding: '13px 16px', borderRadius: 14, border: '1.5px solid rgba(201,154,91,.35)', fontSize: 16, background: '#fbf7f1', color: '#2a2018' }}
        />
        <span role="status" style={{ fontSize: 15, fontWeight: 700, color: '#6b5d48', whiteSpace: 'nowrap' }}>
          {filtered.length} מדריכים
        </span>
      </div>

      {filtered.length === 0 ? (
        <p style={{ textAlign: 'center', color: '#6b5d48', padding: '40px 0', fontSize: 16, fontWeight: 600 }}>
          לא נמצא מדריך ל״{query}״. נסו שם גזע אחר.
        </p>
      ) : (
        <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(280px, 100%), 1fr))', gap: 16 }}>
          {filtered.map((a, i) => {
            return (
              <Reveal3D key={a.slug} as="li" delay={((i % 4) + 1) as 1 | 2 | 3 | 4}>
                <Link
                  href={`/articles/${a.slug}`}
                  className="article-card-link"
                  style={{ textDecoration: 'none', color: 'inherit', display: 'block', borderRadius: 20 }}
                >
                  <Tilt3D className="sweep" max={8} glare>
                    <article style={{ background: '#fff', borderRadius: 20, overflow: 'hidden', border: '1px solid rgba(42,32,24,.08)', boxShadow: 'var(--shadow-sm)', height: '100%' }}>
                      <div style={{ position: 'relative', aspectRatio: '1 / 1' }}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          loading="lazy"
                          decoding="async"
                          src={a.face || undefined}
                          alt={a.name ? `כלב מגזע ${a.name}` : 'כלב'}
                          style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center', display: 'block' }}
                        />
                        {a.name && (
                          <span className="chip3d-dark" aria-hidden="true" style={{ position: 'absolute', bottom: 12, insetInlineStart: 12, WebkitBackdropFilter: 'blur(6px)', backdropFilter: 'blur(6px)', background: 'rgba(42,32,24,.62)', color: '#fff', border: '1px solid rgba(255,255,255,.3)' }}>
                            {a.name}
                          </span>
                        )}
                      </div>
                      <div className="lift-3d-sm" style={{ padding: 18 }}>
                        <h2 className="display" style={{ margin: 0, fontSize: 19, fontWeight: 800, lineHeight: 1.35, color: '#2a2018' }}>{a.title}</h2>
                        <p style={{ margin: '8px 0 14px', fontSize: 15.5, color: '#5f574c', lineHeight: 1.65 }}>{a.excerpt}</p>
                        <span style={{ fontSize: 14, fontWeight: 700, color: '#8a5f2e' }}>
                          קריאה של {a.readMinutes} דקות ←
                        </span>
                      </div>
                    </article>
                  </Tilt3D>
                </Link>
              </Reveal3D>
            )
          })}
        </ul>
      )}
    </div>
  )
}
