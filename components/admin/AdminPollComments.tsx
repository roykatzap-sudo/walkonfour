'use client'

import { useCallback, useEffect, useState } from 'react'
import { communities } from '@/lib/communities'
import { getPoll } from '@/lib/polls'
import type { AdminComment, CommentStatus } from '@/lib/pollComments'

const TABS: { key: CommentStatus; label: string; empty: string }[] = [
  { key: 'pending', label: 'ממתינות לבדיקה', empty: 'אין תגובות שמחכות לבדיקה.' },
  { key: 'live', label: 'מוצגות באתר', empty: 'אין תגובות באתר.' },
  { key: 'hidden', label: 'מוסתרות', empty: 'אין תגובות מוסתרות.' },
]
const cityName = (slug: string | null) => communities.find((c) => c.slug === slug)?.name

/** תגובות בסקרים: אישור, הסתרה ומחיקה. תגובות שדווחו מופיעות ראשונות. */
export function AdminPollComments({ onPendingCount }: { onPendingCount?: (n: number) => void }) {
  const [tab, setTab] = useState<CommentStatus>('pending')
  const [rows, setRows] = useState<AdminComment[]>([])
  const [loading, setLoading] = useState(true)
  const [err, setErr] = useState('')
  const [asking, setAsking] = useState<number | null>(null)
  const [busy, setBusy] = useState<number | null>(null)
  const [removed, setRemoved] = useState<{ poll: string; votes: number; comments: number }[]>([])
  const [purging, setPurging] = useState<string | null>(null)
  const [mail, setMail] = useState<boolean | null>(null)

  const load = useCallback(async (status: CommentStatus) => {
    setLoading(true); setErr(''); setAsking(null)
    try {
      const res = await fetch(`/api/admin/poll-comments?status=${status}`, { cache: 'no-store' })
      if (res.status === 401) { setErr('אין הרשאה - התחברו מחדש'); return }
      const data = await res.json()
      if (!data.ok) { setErr('לא הצלחנו לקרוא את התגובות ממסד הנתונים'); return }
      setRows(data.rows || [])
      onPendingCount?.(data.pending ?? 0)
      setRemoved(data.removed || [])
      setMail(Boolean(data.mail))
    } catch {
      setErr('שגיאת רשת')
    } finally {
      setLoading(false)
    }
  }, [onPendingCount])

  useEffect(() => { load(tab) }, [tab, load])

  async function act(id: number, action: 'approve' | 'hide' | 'delete') {
    setBusy(id); setErr('')
    try {
      const res = await fetch('/api/admin/poll-comments', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, action }) })
      const d = await res.json().catch(() => ({}))
      if (d.ok) await load(tab)
      else setErr(res.status === 401 ? 'אין הרשאה - התחברו מחדש' : 'הפעולה נכשלה')
    } catch {
      setErr('שגיאת רשת')
    } finally {
      setBusy(null)
    }
  }

  async function purge(poll: string) {
    setPurging(null); setErr('')
    const res = await fetch('/api/admin/poll-comments', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'purge', poll }) }).catch(() => null)
    const d = await res?.json().catch(() => ({}))
    if (d?.ok) await load(tab)
    else setErr('המחיקה נכשלה')
  }

  const btn = { fontSize: 14.5, padding: '9px 16px' }

  return (
    <div>
      <p style={{ fontSize: 14.5, color: 'var(--text-muted)', lineHeight: 1.7, marginTop: 0 }}>
        תגובה נקייה עולה לאתר מיד. תגובה עם קישור, מספר או מילים קשות, ותגובה שקיבלה שני דיווחים, מחכה כאן. אישור מאפס את הדיווחים ומחזיר אותה לאתר.
        {mail !== null && <> {mail ? 'כשתגובה נכנסת לתור ריק נשלח מייל, ואם היא עדיין מחכה נשלחת תזכורת פעם ביום.' : 'התראות במייל לא פעילות: לא הוגדר באתר ספק לשליחת מיילים.'}</>}
      </p>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
        {TABS.map((t) => (
          <button key={t.key} type="button" onClick={() => setTab(t.key)} className="chip3d" aria-pressed={tab === t.key}
            style={{ cursor: 'pointer', background: tab === t.key ? 'var(--brand-dark)' : '#fff', color: tab === t.key ? '#fff' : 'var(--ink)', border: '1px solid rgba(201,154,91,.3)' }}>
            {t.label}
          </button>
        ))}
      </div>
      {err && <p role="alert" style={{ color: '#b3261e', fontWeight: 700 }}>{err}</p>}
      {loading ? (
        <p style={{ color: 'var(--text-muted)' }}>טוען...</p>
      ) : rows.length === 0 ? (
        !err && <p style={{ color: 'var(--text-muted)' }}>{TABS.find((t) => t.key === tab)!.empty}</p>
      ) : (
        <div style={{ display: 'grid', gap: 10 }}>
          {rows.map((c) => {
            const poll = getPoll(c.poll)
            return (
              <div key={c.id} data-comment={c.id} style={{ background: '#fff', border: c.reports ? '2px solid #b3261e' : '1px solid rgba(201,154,91,.3)', borderRadius: 14, padding: '14px 16px' }}>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', fontSize: 14.5, color: 'var(--text-muted)' }}>
                  {c.reports > 0 && <span style={{ fontSize: 13.5, fontWeight: 800, color: '#fff', background: '#b3261e', borderRadius: 999, padding: '2px 10px' }}>{c.reports === 1 ? 'דיווח אחד' : `${c.reports} דיווחים`}</span>}
                  {c.reasons && <span style={{ fontSize: 13.5, fontWeight: 700, color: '#5c3d12', background: '#fbe8c4', borderRadius: 999, padding: '2px 10px' }}>{c.reasons}</span>}
                  <b style={{ color: 'var(--ink)' }} dir="auto">{c.nick || 'אנונימי'}</b>
                  {cityName(c.city) && <span>{cityName(c.city)}</span>}
                  <span>{new Date(c.at).toLocaleString('he-IL', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                  <span>{c.likes} אהבו</span>
                </div>
                <div dir="auto" style={{ fontSize: 17, lineHeight: 1.6, color: 'var(--ink)', margin: '8px 0', whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{c.body}</div>
                <div style={{ fontSize: 14, color: 'var(--text-muted)', lineHeight: 1.6 }}>
                  {poll ? <><a href={`/polls/${poll.slug}`} target="_blank" rel="noreferrer" className="link">{poll.q}</a> הצביעו: {poll.options[c.opt]}</> : `סקר בדיקה (${c.poll})`}
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12, opacity: busy === c.id ? 0.5 : 1 }}>
                  {asking === c.id ? (
                    <>
                      <button type="button" disabled={busy !== null} onClick={() => act(c.id, 'delete')} style={{ ...btn, borderRadius: 10, border: 'none', background: '#b3261e', color: '#fff', fontWeight: 800, cursor: 'pointer' }}>כן, למחוק לתמיד</button>
                      <button type="button" onClick={() => setAsking(null)} className="btn btn-ghost" style={btn}>ביטול</button>
                    </>
                  ) : (
                    <>
                      {tab !== 'live' && <button type="button" disabled={busy !== null} onClick={() => act(c.id, 'approve')} className="btn btn-primary" style={btn}>אישור</button>}
                      {tab !== 'hidden' && <button type="button" disabled={busy !== null} onClick={() => act(c.id, 'hide')} className="btn btn-ghost" style={btn}>הסתרה</button>}
                      <button type="button" disabled={busy !== null} onClick={() => setAsking(c.id)} style={{ ...btn, borderRadius: 10, border: '1px solid #b3261e', background: '#fff', color: '#b3261e', fontWeight: 800, cursor: 'pointer' }}>מחיקה</button>
                    </>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
      {removed.length > 0 && (
        <div style={{ marginTop: 24, padding: '14px 16px', borderRadius: 14, background: '#fbf1de', border: '1px solid rgba(201,154,91,.45)' }}>
          <b style={{ color: 'var(--ink)' }}>סקרים שכבר לא מוצגים באתר</b>
          <p style={{ fontSize: 14.5, lineHeight: 1.6, margin: '4px 0 10px' }}>לפי מדיניות הפרטיות, המידע נשמר רק כל עוד הסקר מוצג. מחיקה כאן היא לתמיד.</p>
          {removed.map((r) => (
            <div key={r.poll} style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', padding: '6px 0' }}>
              <span>{r.poll}: {r.votes} הצבעות, {r.comments} תגובות</span>
              {purging === r.poll ? (
                <>
                  <button type="button" onClick={() => purge(r.poll)} style={{ ...btn, borderRadius: 10, border: 'none', background: '#b3261e', color: '#fff', fontWeight: 800, cursor: 'pointer' }}>כן, למחוק לתמיד</button>
                  <button type="button" onClick={() => setPurging(null)} className="btn btn-ghost" style={btn}>ביטול</button>
                </>
              ) : (
                <button type="button" onClick={() => setPurging(r.poll)} style={{ ...btn, borderRadius: 10, border: '1px solid #b3261e', background: '#fff', color: '#b3261e', fontWeight: 800, cursor: 'pointer' }}>מחיקת הנתונים</button>
              )}
            </div>
          ))}
        </div>
      )}
      <button type="button" onClick={() => load(tab)} style={{ marginTop: 18, padding: '10px 18px', borderRadius: 10, border: '1px solid rgba(201,154,91,.45)', background: '#fff', fontWeight: 700, cursor: 'pointer', fontSize: 15 }}>רענון</button>
    </div>
  )
}
