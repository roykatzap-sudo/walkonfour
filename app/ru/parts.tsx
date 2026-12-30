import { QuietLink as Link } from '@/components/shared/QuietLink'
import type { ReactNode } from 'react'
import { buildMetadata, absoluteUrl } from '@/lib/seo'
import { JsonLd, articleSchema, breadcrumbSchema, faqSchema } from '@/components/seo/JsonLd'
import { GroupLink } from '@/components/shared/GroupLink'
import { RU_NAV, RU_UPDATED, RU_UPDATED_TEXT } from '@/lib/ruPages'
import './ru.css'

/* חלקים משותפים לעמודים ברוסית. ה-main מסומן lang="ru" ו-dir="ltr", כי שאר האתר בעברית ומימין לשמאל. */

export type Src = { label: string; url: string }
export type Faq = { q: string; a: string }

export function ruMetadata(input: { title: string; description: string; path: string; image: string }) {
  const m = buildMetadata({
    title: input.title,
    description: input.description,
    path: input.path,
    image: input.image,
    rawTitle: true,
    type: 'article',
    article: { section: 'По-русски', publishedTime: RU_UPDATED, modifiedTime: RU_UPDATED },
  })
  return {
    ...m,
    openGraph: {
      ...m.openGraph,
      locale: 'ru_RU',
      images: [{ url: absoluteUrl(input.image), width: 1200, height: 630, alt: input.title }],
    },
  }
}

const NUM = /(\d[\d\u00a0,.]*-\d(?:[\d\u00a0,.]*\d)?(?:\u00a0₪)?|\d[\d\u00a0]*\u00a0₪)/g
/** טווח מספרים לא נשבר בין שתי שורות, **טקסט** מודגש ו-[טקסט](/נתיב) הופך לקישור. */
export function T({ children }: { children: string }) {
  const s = children.replace(/(\d) (?=\d{3}(?!\d))/g, '$1\u00a0').replace(/ ₪/g, '\u00a0₪')
  return (
    <>
      {s.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g).map((part, i) => {
        if (part.startsWith('**') && part.endsWith('**')) return <strong key={i}>{keep(part.slice(2, -2))}</strong>
        const l = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/)
        if (l) return <Link key={i} href={l[2]!} prefetch={false} className="link">{l[1]}</Link>
        return <span key={i}>{keep(part)}</span>
      })}
    </>
  )
}
const keep = (t: string) => t.split(NUM).map((p, i) => (i % 2 ? <span key={i} style={{ whiteSpace: 'nowrap' }}>{p}</span> : p))
export const plain = (t: string) => t.replace(/\*\*/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')

export function RuPage(props: {
  path: string
  title: string
  description: string
  h1: string
  quick: string
  jump?: { id: string; label: string }[]
  faq: Faq[]
  sources: Src[]
  src: string
  ask: { title: string; text: string }
  children: ReactNode
}) {
  const { path, title, description, h1, quick, jump, faq, sources, src, ask, children } = props
  return (
    <main className="page page-narrow ru" lang="ru" dir="ltr" style={{ maxWidth: 820 }}>
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: 'По-русски', path: '/ru' },
            ...(path === '/ru' ? [] : [{ name: RU_NAV.find((n) => n.href === path)?.label ?? h1, path }]),
          ]),
          articleSchema({ title, description, path, section: 'По-русски', datePublished: RU_UPDATED, dateModified: RU_UPDATED, inLanguage: 'ru' }),
          faqSchema(faq.map((f) => ({ q: f.q, a: plain(f.a) }))),
        ]}
      />
      <nav className="ru-nav" aria-label="Страницы по-русски">
        {RU_NAV.map((n) => (
          <Link key={n.href} href={n.href} prefetch={false} className="kv-press" aria-current={n.href === path ? 'page' : undefined}>{n.label}</Link>
        ))}
      </nav>

      <h1 className="ru-title">{h1}</h1>
      <div className="ru-answer"><p><T>{quick}</T></p></div>
      <p className="ru-note">Проверено {RU_UPDATED_TEXT}. Источники внизу страницы.</p>

      {jump && (
        <nav className="ru-jump" aria-label="На этой странице">
          {jump.map((j) => <a key={j.id} href={`#${j.id}`} className="kv-press">{j.label}</a>)}
        </nav>
      )}

      {children}

      <RuAsk src={src} title={ask.title} text={ask.text} />

      <section aria-labelledby="ru-faq">
        <h2 id="ru-faq">Частые вопросы</h2>
        {faq.map((f) => (
          <div key={f.q} className="ru-faq"><h3>{f.q}</h3><p><T>{f.a}</T></p></div>
        ))}
      </section>

      <RuShare path={path} title={h1} />

      <section aria-labelledby="ru-more">
        <h2 id="ru-more">Ещё по-русски</h2>
        <ul className="ru-cards">
          {RU_NAV.filter((n) => n.href !== path).map((n) => (
            <li key={n.href}><Link href={n.href} prefetch={false}><b>{n.label}</b><span>{n.text}</span></Link></li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="ru-src" className="ru-src">
        <h2 id="ru-src">Источники</h2>
        <ul>
          {sources.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer" className="link">{s.label}</a></li>)}
        </ul>
        <p>Это общая информация. Она не заменяет ветеринара, а в вопросах закона не заменяет юриста. Нашли ошибку? <Link href="/contact" className="link">Напишите нам</Link>, можно по-русски.</p>
      </section>
    </main>
  )
}

export function RuAsk({ src, title, text }: { src: string; title: string; text: string }) {
  return (
    <section className="ru-group" aria-label={title}>
      <h2>{title}</h2>
      <p>{text}</p>
      <p>Наша группа в Фейсбуке называется <bdi lang="he">קהילה על ארבע</bdi>. Она открытая, и пишут в ней в основном на иврите. Спрашивать можно и по-русски: мы постараемся ответить на вашем языке.</p>
      <GroupLink src={src} className="ru-btn kv-press" ariaLabel="Открыть группу в Фейсбуке, в новом окне">Открыть группу в Фейсбуке</GroupLink>
    </section>
  )
}

function RuShare({ path, title }: { path: string; title: string }) {
  const url = `${absoluteUrl(path)}?utm_source=share`
  const text = encodeURIComponent(title)
  const u = encodeURIComponent(url)
  return (
    <div className="ru-share no-print" role="group" aria-label="Поделиться">
      <span>Знаете, кому это пригодится?</span>
      <a className="kv-press ru-wa" href={`https://wa.me/?text=${text}%0A${u}`} target="_blank" rel="noopener noreferrer">Отправить в WhatsApp</a>
      <a className="kv-press ru-tg" href={`https://t.me/share/url?url=${u}&text=${text}`} target="_blank" rel="noopener noreferrer">Отправить в Telegram</a>
    </div>
  )
}

export function RuTable({ caption, head, rows, note }: { caption: string; head: string[]; rows: string[][]; note?: string }) {
  return (
    <div className="ru-tw">
      <table className={head.length > 2 ? 'ru-table stack' : 'ru-table'}>
        <caption>{caption}</caption>
        <thead><tr>{head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r[0]}>
              <th scope="row"><T>{r[0]!}</T></th>
              {r.slice(1).map((c, i) => <td key={i} data-h={head[i + 1]}><T>{c}</T></td>)}
            </tr>
          ))}
        </tbody>
      </table>
      {note && <p className="ru-note"><T>{note}</T></p>}
    </div>
  )
}

export function List({ items, ordered }: { items: string[]; ordered?: boolean }) {
  const li = items.map((x) => <li key={x}><T>{x}</T></li>)
  return ordered ? <ol className="ru-ol">{li}</ol> : <ul className="ru-ul">{li}</ul>
}
export const P = ({ children }: { children: string }) => <p><T>{children}</T></p>
