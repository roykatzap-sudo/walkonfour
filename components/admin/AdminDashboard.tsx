'use client'

import { useEffect, useState } from 'react'
import { AdminGate } from './AdminGate'
import { AdminWaitlist } from './AdminWaitlist'
import { AdminSuggestions } from './AdminSuggestions'
import { AdminParkReports } from './AdminParkReports'
import { AdminDirectory } from './AdminDirectory'
import { AdminGroupClicks } from './AdminGroupClicks'
import { AdminPostVisits } from './AdminPostVisits'
import { AdminParkFeatures } from './AdminParkFeatures'
import { AdminGuideFeedback } from './AdminGuideFeedback'
import { AdminPollComments } from './AdminPollComments'

const TABS = [
  { key: 'waitlist', label: 'רשימת המתנה', icon: '📋' },
  { key: 'suggestions', label: 'הצעות', icon: '💡' },
  { key: 'park-reports', label: 'דיווחי גינות', icon: '🌳' },
  { key: 'directory', label: 'מדריך עסקים', icon: '🏪' },
  { key: 'poll-comments', label: 'תגובות בסקרים', icon: '💬' },
  { key: 'post-visits', label: 'כניסות מפוסטים', icon: '📣' },
  { key: 'group-clicks', label: 'הקלקות לקבוצה', icon: '👥' },
  { key: 'park-features', label: 'מה יש בגינה', icon: '🌳' },
  { key: 'guide-feedback', label: 'משוב על מדריכים', icon: '👍' },
]

export function AdminDashboard() {
  const [tab, setTab] = useState('waitlist')
  // קישור ישיר ללשונית, למשל מהמייל: /admin?tab=poll-comments
  useEffect(() => {
    const want = new URLSearchParams(window.location.search).get('tab')
    if (TABS.some((t) => t.key === want)) setTab(want!)
  }, [])
  const [dirPending, setDirPending] = useState(0)
  const [pollPending, setPollPending] = useState(0)
  const pending: Record<string, number> = { directory: dirPending, 'poll-comments': pollPending }

  return (
    <AdminGate>
      <div style={{ marginBottom: 20 }}>
        <h1 style={{ fontSize: 30, fontWeight: 900, color: 'var(--ink)', margin: 0 }}>פאנל ניהול</h1>
        <p style={{ fontSize: 14, color: 'var(--text-muted)', margin: '4px 0 0' }}>קהילה על ארבע</p>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 24, borderBottom: '2px solid rgba(201,154,91,.18)' }}>
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            style={{
              padding: '10px 18px',
              fontWeight: tab === t.key ? 900 : 600,
              fontSize: 15,
              color: tab === t.key ? 'var(--brand-dark)' : 'var(--text-muted)',
              background: 'none',
              border: 'none',
              borderBottom: tab === t.key ? '2.5px solid var(--brand-dark)' : '2.5px solid transparent',
              cursor: 'pointer',
              marginBottom: -2,
              transition: 'color .15s, border-color .15s',
            }}
          >
            {t.icon} {t.label}
            {(pending[t.key] ?? 0) > 0 && (
              <span style={{
                marginInlineStart: 6,
                fontSize: 12,
                fontWeight: 900,
                color: '#fff',
                background: '#c2762b',
                borderRadius: 999,
                padding: '1px 8px',
                verticalAlign: 'middle',
              }}>
                {pending[t.key]}
              </span>
            )}
          </button>
        ))}
      </div>

      <div style={{ display: tab === 'waitlist' ? 'block' : 'none' }}><AdminWaitlist /></div>
      <div style={{ display: tab === 'suggestions' ? 'block' : 'none' }}><AdminSuggestions /></div>
      <div style={{ display: tab === 'park-reports' ? 'block' : 'none' }}><AdminParkReports /></div>
      <div style={{ display: tab === 'directory' ? 'block' : 'none' }}><AdminDirectory onPendingCount={setDirPending} /></div>
      <div style={{ display: tab === 'poll-comments' ? 'block' : 'none' }}><AdminPollComments onPendingCount={setPollPending} /></div>
      {tab === 'post-visits' && <AdminPostVisits />}
      {tab === 'group-clicks' && <AdminGroupClicks />}
      {tab === 'park-features' && <AdminParkFeatures />}
      {tab === 'guide-feedback' && <AdminGuideFeedback />}
    </AdminGate>
  )
}
