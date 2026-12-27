'use client'

import { useEffect, useRef, useState } from 'react'
import { communities } from '@/lib/communities'
import { fitText, ltr, wrapAll } from '@/lib/canvasText'

/**
 * מחולל מודעת "כלב אבד" / "נמצא כלב".
 * הכול קורה בדפדפן: התמונה והפרטים לא נשלחים לשרת ולא נשמרים באתר.
 * שני פלטים: הדפסה (A4) ותמונה לשיתוף בוואטסאפ ובקבוצות פייסבוק.
 * בתחתית כל מודעה מופיע שם האתר, כך שכל מודעה שמודפסת או משותפת
 * מביאה איתה גם את הכתובת שלנו.
 */

type Mode = 'lost' | 'found'

const HEAD: Record<Mode, string> = { lost: 'כלב אבד', found: 'נמצא כלב' }
const RED = '#c62828'
const GREEN = '#1b7a43'
const CREDIT = 'המודעה הוכנה באתר קהילה על ארבע · walkonfour.org'

export function LostDogPoster() {
  const [mode, setMode] = useState<Mode>('lost')
  const [name, setName] = useState('')
  const [look, setLook] = useState('')
  const [where, setWhere] = useState('')
  const [signs, setSigns] = useState('')
  const [phone, setPhone] = useState('')
  const [photoUrl, setPhotoUrl] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<{ text: string; bad: boolean } | null>(null)
  const imgRef = useRef<HTMLImageElement | null>(null)
  const phoneRef = useRef<HTMLInputElement | null>(null)

  // הגעתם מעמוד של עיר (?city=)? שם העיר כבר כתוב בשדה "איפה ומתי", ואפשר למחוק או להשלים.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    if (params.get('mode') === 'found') setMode('found')
    const slug = params.get('city')
    const city = communities.find((c) => c.slug === slug)
    if (city) setWhere((w) => w || `ב${city.name}, `)
  }, [])

  // משחררים את כתובת התמונה הזמנית כשמחליפים תמונה או עוזבים את העמוד
  useEffect(() => {
    return () => {
      if (photoUrl) URL.revokeObjectURL(photoUrl)
    }
  }, [photoUrl])

  function onPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]
    if (!f) return
    if (!f.type.startsWith('image/')) {
      setMsg({ text: 'צריך לבחור קובץ תמונה.', bad: true })
      return
    }
    setMsg(null)
    setPhotoUrl(URL.createObjectURL(f))
  }

  const color = mode === 'lost' ? RED : GREEN
  const title = mode === 'lost' ? name.trim() || 'שם הכלב' : name.trim()
  /** בתמונה עצמה לא כותבים "שם הכלב" במקום שם */
  const name0 = name.trim()

  async function buildImage(): Promise<{ blob: Blob | null; withPhoto: boolean }> {
    const W = 1080, MIN_H = 1350, TW = W - 140
    const family = getComputedStyle(document.body).fontFamily || 'Arial, sans-serif'
    try {
      await document.fonts.ready
    } catch {
      /* ממשיכים עם הגופן שיש */
    }
    const img = imgRef.current
    const withPhoto = !!(img && img.complete && img.naturalWidth > 0)

    // מודדים את כל הטקסט לפני שמציירים. אם הוא לא נכנס, קודם מקטינים את התמונה,
    // ואם גם זה לא מספיק, המודעה מתארכת. שום שורה לא נחתכת.
    const m = document.createElement('canvas').getContext('2d')
    if (!m) return { blob: null, withPhoto }
    m.direction = 'rtl'
    const name = name0 ? fitText(m, name0, TW, { weight: 900, family, size: 78, min: 52 }, 1) : null
    const bodyFont = `600 40px ${family}`
    m.font = bodyFont
    const lines = [look, where, signs].map((t) => t.trim()).filter(Boolean).flatMap((t) => wrapAll(m, t, TW))
    const phoneText = `התקשרו: ${ltr(phone.trim())}`
    const phoneFit = fitText(m, phoneText, W - 180, { weight: 900, family, size: 62, min: 36 }, 1)
    const textH = (name ? name.lines.length * name.size * 0.95 + 16 : 0) + lines.length * 52
    const bandH = phoneFit.lines.length * phoneFit.size * 1.15 + 52
    const top = 220
    const photoH = withPhoto ? Math.max(360, Math.min(540, MIN_H - 1350 + 1140 - 50 - top - textH - 40)) : 0
    let y0 = top + (withPhoto ? photoH + 70 : 30)
    // בלי תמונה המודעה קצרה יותר, בלי חור לבן באמצע
    const bandY = withPhoto ? Math.max(1140, y0 + textH + 20) : y0 + textH + 30
    const H = Math.max(withPhoto ? MIN_H : 0, bandY + bandH + 90)

    const canvas = document.createElement('canvas')
    canvas.width = W
    canvas.height = H
    const ctx = canvas.getContext('2d')
    if (!ctx) return { blob: null, withPhoto }
    ctx.direction = 'rtl'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, W, H)

    // כותרת
    ctx.fillStyle = color
    ctx.fillRect(0, 0, W, 190)
    ctx.fillStyle = '#ffffff'
    ctx.font = `900 124px ${family}`
    ctx.fillText(HEAD[mode], W / 2, 100)

    // תמונה (חיתוך cover). בלי תמונה אין מלבן ריק עם "כאן תופיע התמונה".
    if (withPhoto && img) {
      const px = 60, pw = W - 120
      const scale = Math.max(pw / img.naturalWidth, photoH / img.naturalHeight)
      const sw = pw / scale
      const sh = photoH / scale
      ctx.drawImage(img, (img.naturalWidth - sw) / 2, (img.naturalHeight - sh) / 2, sw, sh, px, top, pw, photoH)
      ctx.strokeStyle = color
      ctx.lineWidth = 8
      ctx.strokeRect(px, top, pw, photoH)
    }

    // פרטים: כל השורות
    ctx.fillStyle = '#1f1a14'
    if (name) {
      ctx.font = name.font
      for (const ln of name.lines) { ctx.fillText(ln, W / 2, y0); y0 += name.size * 0.95 }
      y0 += 16
    }
    ctx.font = bodyFont
    ctx.fillStyle = '#3a3128'
    for (const line of lines) { ctx.fillText(line, W / 2, y0); y0 += 52 }

    // טלפון
    ctx.fillStyle = '#1f1a14'
    ctx.fillRect(60, bandY, W - 120, bandH)
    ctx.fillStyle = '#ffffff'
    ctx.font = phoneFit.font
    phoneFit.lines.forEach((ln, i) => ctx.fillText(ln, W / 2, bandY + 26 + phoneFit.size * 0.6 + i * phoneFit.size * 1.15))

    // קרדיט
    ctx.fillStyle = '#6b6156'
    ctx.font = `600 27px ${family}`
    ctx.fillText(CREDIT, W / 2, H - 42)

    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob((b) => resolve(b), 'image/jpeg', 0.92))
    return { blob, withPhoto }
  }

  async function download() {
    // מודעה בלי טלפון לא עוזרת למצוא את הכלב
    if (!phone.trim()) {
      setMsg({ text: 'חסר מספר טלפון. בלעדיו אי אפשר ליצור איתכם קשר.', bad: true })
      phoneRef.current?.focus()
      return
    }
    setBusy(true)
    setMsg(null)
    try {
      const { blob, withPhoto } = await buildImage()
      if (!blob) {
        setMsg({ text: 'לא הצלחנו ליצור את התמונה בדפדפן הזה. אפשר להדפיס או לצלם מסך.', bad: true })
        return
      }
      const noPhoto = withPhoto ? '' : ' אין בה תמונה. עם תמונה ברורה מזהים כלב הרבה יותר מהר.'
      const file = new File([blob], 'lost-dog-poster.jpg', { type: 'image/jpeg' })
      const nav = navigator as Navigator & { canShare?: (d: { files: File[] }) => boolean }
      if (typeof nav.share === 'function' && nav.canShare?.({ files: [file] })) {
        try {
          await nav.share({ files: [file], title: HEAD[mode] })
          if (noPhoto) setMsg({ text: `המודעה נשלחה.${noPhoto}`, bad: true })
          return
        } catch (e) {
          // ביטלו את חלון השיתוף: לא מורידים קובץ שלא ביקשו
          if ((e as DOMException)?.name === 'AbortError') return
        }
      }
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'lost-dog-poster.jpg'
      a.click()
      window.setTimeout(() => URL.revokeObjectURL(url), 4000)
      setMsg({ text: `התמונה ירדה למכשיר. אפשר לשלוח אותה בוואטסאפ ולהעלות לקבוצות.${noPhoto}`, bad: !!noPhoto })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="ldp">
      <form className="ldp-form no-print" onSubmit={(e) => e.preventDefault()}>
        <fieldset className="ldp-mode">
          <legend>סוג המודעה</legend>
          <label><input type="radio" name="mode" checked={mode === 'lost'} onChange={() => setMode('lost')} /> הכלב שלי אבד</label>
          <label><input type="radio" name="mode" checked={mode === 'found'} onChange={() => setMode('found')} /> מצאתי כלב</label>
        </fieldset>

        <label className="ldp-f">
          <span>תמונה ברורה של הכלב</span>
          <input type="file" accept="image/*" onChange={onPhoto} />
        </label>
        <label className="ldp-f">
          <span>{mode === 'lost' ? 'שם הכלב' : 'שם הכלב, אם ידוע'}</span>
          <input type="text" value={name} maxLength={30} onChange={(e) => setName(e.target.value)} />
        </label>
        <label className="ldp-f">
          <span>איך הוא נראה: גזע, צבע, גודל</span>
          <input type="text" value={look} maxLength={90} onChange={(e) => setLook(e.target.value)} placeholder="למשל: מעורב בינוני, חום עם חזה לבן" />
        </label>
        <label className="ldp-f">
          <span>{mode === 'lost' ? 'איפה ומתי נראה לאחרונה' : 'איפה ומתי נמצא'}</span>
          <input type="text" value={where} maxLength={90} onChange={(e) => setWhere(e.target.value)} placeholder="למשל: ליד גינת הכלבים ברחוב הרצל, יום שלישי בערב" />
        </label>
        <label className="ldp-f">
          <span>סימנים מזהים</span>
          <input type="text" value={signs} maxLength={90} onChange={(e) => setSigns(e.target.value)} placeholder="למשל: קולר אדום, צולע מעט ברגל אחורית" />
        </label>
        <label className="ldp-f">
          <span>טלפון ליצירת קשר</span>
          <input ref={phoneRef} type="tel" inputMode="tel" dir="ltr" value={phone} maxLength={20} onChange={(e) => setPhone(e.target.value)} />
        </label>

        <div className="ldp-actions">
          <button type="button" className="ldp-b ldp-b1" onClick={download} disabled={busy}>
            {busy ? 'מכין תמונה...' : 'תמונה לשיתוף בוואטסאפ ובפייסבוק'}
          </button>
          <button type="button" className="ldp-b" onClick={() => window.print()}>הדפסת המודעה</button>
        </div>
        <p className={`ldp-msg${msg?.bad ? ' ldp-bad' : ''}`} role="status" aria-live="polite">{msg?.text}</p>
        <p className="ldp-note">
          הפרטים והתמונה נשארים במכשיר שלכם. שום דבר לא נשלח לאתר ולא נשמר אצלנו.
          מספר הטלפון יופיע על המודעה, אז כתבו מספר שנוח לכם לפרסם.
        </p>
      </form>

      {/* תצוגה מקדימה - זה גם מה שמודפס */}
      <div className="ldp-poster" aria-label="תצוגה מקדימה של המודעה">
        <div className="ldp-head" style={{ background: color }}>{HEAD[mode]}</div>
        <div className="ldp-photo" style={{ borderColor: color }}>
          {photoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img ref={imgRef} src={photoUrl} alt="תמונת הכלב שבחרתם" />
          ) : (
            <span>כאן תופיע התמונה</span>
          )}
        </div>
        {title && <div className="ldp-name">{title}</div>}
        {look.trim() && <p className="ldp-line">{look}</p>}
        {where.trim() && <p className="ldp-line">{where}</p>}
        {signs.trim() && <p className="ldp-line">{signs}</p>}
        <div className="ldp-phone">התקשרו: <bdi dir="ltr">{phone.trim() || 'מספר הטלפון'}</bdi></div>
        <div className="ldp-credit">{CREDIT}</div>
      </div>

      <style jsx>{`
        .ldp { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 420px); gap: 28px; align-items: start; }
        .ldp-form { background: #fff; border: 1px solid rgba(201,154,91,.3); border-radius: 18px; padding: 22px; }
        .ldp-mode { border: none; padding: 0; margin: 0 0 14px; display: flex; gap: 18px; flex-wrap: wrap; font-size: 16.5px; font-weight: 700; }
        .ldp-mode legend { font-size: 15px; font-weight: 800; color: var(--ink); margin-bottom: 6px; padding: 0; }
        .ldp-mode label { display: inline-flex; align-items: center; gap: 7px; min-height: 44px; cursor: pointer; }
        .ldp-mode input { width: 20px; height: 20px; }
        .ldp-f { display: block; margin-bottom: 14px; }
        .ldp-f span { display: block; font-size: 15px; font-weight: 800; color: var(--ink); margin-bottom: 5px; }
        .ldp-f input[type='text'], .ldp-f input[type='tel'] {
          width: 100%; min-height: 48px; padding: 10px 14px; font: inherit; font-size: 16.5px;
          border: 1.5px solid rgba(90,77,60,.35); border-radius: 12px; background: #fff; color: #2a2018;
        }
        .ldp-f input[type='file'] { font: inherit; font-size: 15.5px; width: 100%; min-height: 44px; padding-block: 8px; }
        .ldp-f input:focus-visible { outline: 3px solid #5c3d17; outline-offset: 2px; }
        .ldp-actions { display: flex; gap: 10px; flex-wrap: wrap; margin-top: 6px; }
        .ldp-b {
          min-height: 50px; padding: 0 20px; border-radius: 999px; cursor: pointer; font: inherit; font-size: 16px; font-weight: 800;
          background: #fff; color: var(--brand-dark); border: 1.5px solid rgba(201,154,91,.5);
        }
        .ldp-b1 { background: #17804a; color: #fff; border-color: transparent; }
        .ldp-b:disabled { opacity: .6; cursor: default; }
        .ldp-b:focus-visible { outline: 3px solid #5c3d17; outline-offset: 3px; }
        .ldp-msg { min-height: 22px; margin: 10px 0 0; font-size: 15px; font-weight: 700; color: #1b7a43; }
        .ldp-bad { color: #a23c2e; }
        .ldp-note { margin: 6px 0 0; font-size: 14.5px; line-height: 1.7; color: #5f574c; }

        .ldp-poster {
          background: #fff; border: 1px solid rgba(0,0,0,.14); border-radius: 6px; overflow: hidden;
          box-shadow: 0 14px 40px rgba(42,32,24,.16); text-align: center; padding-bottom: 14px;
        }
        .ldp-head { color: #fff; font-weight: 900; font-size: 52px; line-height: 1; padding: 18px 10px; }
        .ldp-photo {
          margin: 14px 18px 10px; aspect-ratio: 16 / 9; border: 4px solid; background: #f1ece3;
          display: grid; place-items: center; overflow: hidden; color: #5f574c; font-weight: 700;
        }
        .ldp-photo img { width: 100%; height: 100%; object-fit: cover; display: block; }
        .ldp-name { overflow-wrap: anywhere; font-size: 34px; font-weight: 900; color: #1f1a14; margin: 6px 14px 4px; }
        .ldp-line { overflow-wrap: anywhere; font-size: 17.5px; font-weight: 600; color: #3a3128; margin: 3px 18px; line-height: 1.5; }
        .ldp-phone { overflow-wrap: anywhere; margin: 14px 18px 10px; background: #1f1a14; color: #fff; font-weight: 900; font-size: 26px; padding: 14px 10px; }
        .ldp-credit { font-size: 14px; color: #6b6156; font-weight: 600; }

        @media (max-width: 860px) { .ldp { grid-template-columns: 1fr; } }
        @media print {
          .ldp { display: block; }
          .ldp-poster { border: none; box-shadow: none; border-radius: 0; width: 100%; }
          .ldp-head { font-size: 110px; padding: 30px 10px; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          .ldp-photo { margin: 22px 0 16px; }
          .ldp-name { font-size: 64px; }
          .ldp-line { font-size: 30px; }
          .ldp-phone { font-size: 54px; padding: 26px 10px; margin: 24px 0 14px; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          .ldp-credit { font-size: 16px; }
        }
      `}</style>
    </div>
  )
}
