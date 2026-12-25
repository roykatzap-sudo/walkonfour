'use client'

import { useState } from 'react'
import { ManualCopy } from '@/components/shared/ManualCopy'

type City = { slug: string; name: string; count: number; page: string }

const attr = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;')

export function EmbedPicker({ cities, site }: { cities: City[]; site: string }) {
  const [slug, setSlug] = useState(cities.find((c) => c.slug === 'tel-aviv')?.slug ?? cities[0].slug)
  const [state, setState] = useState<'idle' | 'done' | 'blocked'>('idle')
  const c = cities.find((x) => x.slug === slug)!
  const code = `<iframe src="${site}/embed/parks/${c.slug}" title="גינות כלבים ב${attr(c.name)}" width="100%" height="480" loading="lazy" style="border:0;border-radius:16px;max-width:640px"></iframe>`

  async function copy() {
    try {
      await navigator.clipboard.writeText(code)
      setState('done')
    } catch {
      setState('blocked')
    }
  }

  return (
    <div className="emb">
      <label htmlFor="emb-city">1. בוחרים יישוב</label>
      <select id="emb-city" value={slug} onChange={(e) => { setSlug(e.target.value); setState('idle') }}>
        {cities.map((x) => <option key={x.slug} value={x.slug}>{x.name} ({x.count} גינות)</option>)}
      </select>

      <p className="emb-step">2. ככה זה ייראה אצלכם</p>
      <iframe key={slug} src={`/embed/parks/${slug}`} title={`תצוגה מקדימה: גינות כלבים ב${c.name}`} height={480} loading="lazy" />

      <p className="emb-step">3. מעתיקים את הקוד ומדביקים בעמוד</p>
      <pre dir="ltr" tabIndex={0} aria-label="קוד להטמעה">{code}</pre>
      <button type="button" onClick={copy}>{state === 'done' ? 'הקוד הועתק' : 'העתקת הקוד'}</button>
      <span role="status" className="kv-sr-only">{state === 'done' ? 'הקוד הועתק' : ''}</span>
      {state === 'blocked' && <ManualCopy text={code} />}

      <style jsx>{`
        .emb { background: #fff; border: 1px solid rgba(201,154,91,.35); border-radius: 20px; padding: 22px; margin: 22px 0 30px; }
        label, .emb-step { display: block; margin: 0 0 8px; font-size: 18px; font-weight: 800; color: #2a2018; }
        .emb-step { margin-top: 24px; }
        select { width: 100%; max-width: 420px; min-height: 52px; padding: 0 14px; font: inherit; font-size: 18px; color: #2a2018; background: #fff; border: 1.5px solid #94724a; border-radius: 12px; }
        iframe { display: block; width: 100%; max-width: 640px; border: 0; border-radius: 16px; }
        pre { margin: 0 0 14px; padding: 14px 16px; font-size: 14.5px; line-height: 1.6; white-space: pre-wrap; overflow-wrap: anywhere; text-align: left; color: #2a2018; background: #fbf4e7; border-radius: 12px; }
        button { min-height: 52px; padding: 0 28px; font: inherit; font-size: 18px; font-weight: 800; color: #fff; background: #241a12; border: 0; border-radius: 999px; cursor: pointer; transition: transform 140ms ease-out; }
        button:active { transform: scale(.97); }
        select:focus-visible, button:focus-visible, pre:focus-visible { outline: 3px solid #0f5fcc; outline-offset: 2px; }
      `}</style>
    </div>
  )
}
