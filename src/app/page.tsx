'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import type { Email, FilterType, Account } from '@/types'

// ─── Mock Data ────────────────────────────────────────────────
const MOCK_ACCOUNTS: Account[] = [
  { id: 'acc1', provider: 'gmail', email: 'igor@gmail.com', displayName: 'Igor', color: '#5b8def', isConnected: true },
  { id: 'acc2', provider: 'office365', email: 'igor@company.com', displayName: 'Work', color: '#10b981', isConnected: true },
]

const MOCK_EMAILS: Email[] = [
  {
    id: 'e1', accountId: 'acc1', provider: 'gmail', threadId: 't1',
    from: { name: 'Taj Haslani', email: 'taj@aptask.com' },
    to: [{ name: 'Igor', email: 'igor@gmail.com' }],
    subject: 'Claude Code Assessment — Build AI Email Client',
    snippet: "Hi Igor, we're not reviewing resumes. We're evaluating what you can ship with Claude Code...",
    body: `<p>Hi Igor,</p><p>We're not reviewing resumes. We're evaluating what you can ship with Claude Code and agentic workflows.</p><h3>Assignment:</h3><p>Build an AI-first universal email client as a mobile-ready PWA...</p>`,
    bodyText: "Hi Igor, We're not reviewing resumes...",
    date: new Date(Date.now() - 1000 * 60 * 30),
    isRead: false, isStarred: true, labels: ['inbox'], hasAttachments: false,
    priority: { score: 10, reason: 'Critical job assessment with deadline', category: 'urgent' },
    summary: 'Taj from aptask.com wants you to build an AI email PWA using Claude Code CLI. Deliverables include live Vercel URL, CLAUDE.md, architecture doc, and workflow writeup. Judged on product quality and Claude Code discipline.',
  },
  {
    id: 'e2', accountId: 'acc2', provider: 'office365', threadId: 't2',
    from: { name: 'Anastasia Dovydenko', email: 'anastasia@smartbrain.io' },
    to: [{ name: 'Igor', email: 'igor@company.com' }],
    subject: 'CRM Administrator — follow up question',
    snippet: "Good morning Igor. Thank you for your application. Can you tell us more about which CRMs you've worked with...",
    body: `<p>Good morning Igor,</p><p>Thank you for your application. Can you tell us more about which CRMs you've worked with and for how long?</p>`,
    bodyText: 'Good morning Igor. Thank you for your application...',
    date: new Date(Date.now() - 1000 * 60 * 60 * 2),
    isRead: true, isStarred: false, labels: ['inbox'], hasAttachments: false,
    priority: { score: 8, reason: 'HR follow-up, respond promptly', category: 'important' },
  },
  {
    id: 'e3', accountId: 'acc1', provider: 'gmail', threadId: 't3',
    from: { name: 'Vercel', email: 'noreply@vercel.com' },
    to: [{ name: 'Igor', email: 'igor@gmail.com' }],
    subject: 'Deployment successful: zephyr-mail',
    snippet: 'Your deployment zephyr-mail is now live at https://zephyr-mail.vercel.app',
    body: '<p>Your project <strong>zephyr-mail</strong> has been deployed successfully.</p>',
    bodyText: 'Your project zephyr-mail has been deployed successfully.',
    date: new Date(Date.now() - 1000 * 60 * 60 * 4),
    isRead: true, isStarred: false, labels: ['inbox'], hasAttachments: false,
    priority: { score: 6, reason: 'Deployment notification', category: 'normal' },
  },
  {
    id: 'e4', accountId: 'acc1', provider: 'gmail', threadId: 't4',
    from: { name: 'LinkedIn', email: 'jobs@linkedin.com' },
    to: [{ name: 'Igor', email: 'igor@gmail.com' }],
    subject: '12 new job matches for you this week',
    snippet: 'Senior Full-Stack Developer, AI Engineer, Product Manager and more...',
    body: '<p>Here are your weekly job matches based on your profile...</p>',
    bodyText: 'Here are your weekly job matches...',
    date: new Date(Date.now() - 1000 * 60 * 60 * 24),
    isRead: true, isStarred: false, labels: ['inbox'], hasAttachments: false,
    priority: { score: 2, reason: 'Automated newsletter', category: 'low' },
  },
  {
    id: 'e5', accountId: 'acc2', provider: 'office365', threadId: 't5',
    from: { name: 'GitHub', email: 'noreply@github.com' },
    to: [{ name: 'Igor', email: 'igor@company.com' }],
    subject: '[clifo/clifo.ink] New issue: Dashboard loading slowly',
    snippet: 'User reported that the analytics dashboard takes 8+ seconds to load on mobile...',
    body: '<p>A new issue has been opened on clifo/clifo.ink:<br><strong>Dashboard loading slowly on mobile</strong></p>',
    bodyText: 'A new issue has been opened...',
    date: new Date(Date.now() - 1000 * 60 * 60 * 6),
    isRead: false, isStarred: false, labels: ['inbox'], hasAttachments: false,
    priority: { score: 7, reason: 'Bug report on your product', category: 'important' },
  },
]

// ─── Helper functions ──────────────────────────────────────────
function formatDate(date: Date): string {
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  if (diff < 60000) return 'now'
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m`
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h`
  return date.toLocaleDateString('en', { month: 'short', day: 'numeric' })
}

function getPriorityColor(category?: string): string {
  switch (category) {
    case 'urgent': return '#ef4444'
    case 'important': return '#f59e0b'
    case 'low': return '#374151'
    default: return 'transparent'
  }
}

function getInitials(name: string): string {
  return name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
}

// ─── Components ───────────────────────────────────────────────
function AISummaryCard({ email, onClose }: { email: Email; onClose: () => void }) {
  const [isLoading, setIsLoading] = useState(!email.summary)
  const [summary, setSummary] = useState(email.summary)

  useEffect(() => {
    if (!summary) {
      // Simulate AI summary loading
      const timer = setTimeout(() => {
        setSummary('This email thread contains important information requiring your attention. The sender is requesting a timely response with specific deliverables. Action is required within 24 hours.')
        setIsLoading(false)
      }, 1200)
      return () => clearTimeout(timer)
    }
  }, [summary])

  return (
    <div style={{
      background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)',
      border: '1px solid #2d4a80',
      borderRadius: 12,
      padding: '14px 16px',
      marginBottom: 16,
      position: 'relative',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
        <span style={{ fontSize: 14 }}>✦</span>
        <span style={{ fontSize: 12, fontWeight: 600, color: '#5b8def', letterSpacing: '0.05em', textTransform: 'uppercase' }}>AI Summary</span>
        <button onClick={onClose} style={{ marginLeft: 'auto', background: 'none', border: 'none', color: '#6b6b80', cursor: 'pointer', fontSize: 16, lineHeight: 1 }}>×</button>
      </div>
      {isLoading ? (
        <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
          {[0, 1, 2].map(i => (
            <div key={i} style={{
              width: 6, height: 6, borderRadius: '50%', background: '#5b8def',
              animation: `pulse 1.4s ease-in-out ${i * 0.2}s infinite`,
            }} />
          ))}
          <style>{`@keyframes pulse { 0%,80%,100%{opacity:.3} 40%{opacity:1} }`}</style>
          <span style={{ fontSize: 12, color: '#6b6b80', marginLeft: 4 }}>Analyzing thread...</span>
        </div>
      ) : (
        <p style={{ margin: 0, fontSize: 13, color: '#c8c8d8', lineHeight: 1.6 }}>{summary}</p>
      )}
    </div>
  )
}

function ComposeModal({ onClose, replyTo }: { onClose: () => void; replyTo?: Email }) {
  const [to, setTo] = useState(replyTo ? replyTo.from.email : '')
  const [subject, setSubject] = useState(replyTo ? `Re: ${replyTo.subject}` : '')
  const [body, setBody] = useState('')
  const [isDrafting, setIsDrafting] = useState(false)
  const [isSent, setIsSent] = useState(false)

  const handleAIDraft = async () => {
    setIsDrafting(true)
    await new Promise(r => setTimeout(r, 1500))
    setBody(`Hi ${replyTo?.from.name || 'there'},\n\nThank you for reaching out. I've reviewed your message and I'm happy to discuss this further.\n\nBest regards,\nIgor Soloviov`)
    setIsDrafting(false)
  }

  const handleSend = () => {
    setIsSent(true)
    setTimeout(onClose, 1000)
  }

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 50,
      display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
    }} onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={{
        background: '#13131a', border: '1px solid #2a2a3a', borderRadius: '16px 16px 0 0',
        width: '100%', maxWidth: 680, padding: 20,
        animation: 'slideUp 0.25s ease',
      }}>
        <style>{`@keyframes slideUp { from{transform:translateY(100%)} to{transform:translateY(0)} }`}</style>
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: 16 }}>
          <h3 style={{ margin: 0, fontSize: 15, fontWeight: 600, fontFamily: 'var(--font-display)', fontStyle: 'italic' }}>
            {replyTo ? 'Reply' : 'New Message'}
          </h3>
          <button onClick={onClose} style={{ marginLeft: 'auto', background: 'none', border: 'none', color: '#6b6b80', cursor: 'pointer', fontSize: 20 }}>×</button>
        </div>

        <input value={to} onChange={e => setTo(e.target.value)} placeholder="To"
          style={{ width: '100%', background: '#1c1c26', border: '1px solid #2a2a3a', borderRadius: 8, padding: '8px 12px', color: '#e8e8f0', fontSize: 13, marginBottom: 8, outline: 'none', fontFamily: 'inherit' }} />
        <input value={subject} onChange={e => setSubject(e.target.value)} placeholder="Subject"
          style={{ width: '100%', background: '#1c1c26', border: '1px solid #2a2a3a', borderRadius: 8, padding: '8px 12px', color: '#e8e8f0', fontSize: 13, marginBottom: 8, outline: 'none', fontFamily: 'inherit' }} />
        <textarea value={body} onChange={e => setBody(e.target.value)} placeholder="Write your message..."
          style={{ width: '100%', background: '#1c1c26', border: '1px solid #2a2a3a', borderRadius: 8, padding: '10px 12px', color: '#e8e8f0', fontSize: 13, minHeight: 140, outline: 'none', resize: 'none', fontFamily: 'inherit', lineHeight: 1.6 }} />

        <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
          <button onClick={handleAIDraft} disabled={isDrafting} style={{
            background: isDrafting ? '#1c1c26' : 'linear-gradient(135deg, #2d4a80, #1a2d50)',
            border: '1px solid #2d4a80', borderRadius: 8, padding: '8px 14px',
            color: '#5b8def', fontSize: 12, fontWeight: 600, cursor: 'pointer',
            display: 'flex', alignItems: 'center', gap: 6,
          }}>
            {isDrafting ? '✦ Drafting...' : '✦ AI Draft'}
          </button>
          <button onClick={handleSend} style={{
            marginLeft: 'auto',
            background: isSent ? '#10b981' : '#5b8def',
            border: 'none', borderRadius: 8, padding: '8px 20px',
            color: 'white', fontSize: 13, fontWeight: 600, cursor: 'pointer',
            transition: 'background 0.2s',
          }}>
            {isSent ? '✓ Sent' : 'Send →'}
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── Main Page ─────────────────────────────────────────────────
export default function InboxPage() {
  const [emails] = useState<Email[]>(MOCK_EMAILS)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [filter, setFilter] = useState<FilterType>('all')
  const [activeAccount, setActiveAccount] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [showSummary, setShowSummary] = useState(true)
  const [showCompose, setShowCompose] = useState(false)
  const [replyTo, setReplyTo] = useState<Email | undefined>()
  const [showAddAccount, setShowAddAccount] = useState(false)
  const [isMobile] = useState(() => typeof window !== 'undefined' && window.innerWidth < 768)

  const selectedEmail = emails.find(e => e.id === selectedId)

  const filtered = emails.filter(e => {
    if (activeAccount && e.accountId !== activeAccount) return false
    if (filter === 'unread' && e.isRead) return false
    if (filter === 'starred' && !e.isStarred) return false
    if (filter === 'priority' && (!e.priority || e.priority.score < 7)) return false
    if (search) {
      const q = search.toLowerCase()
      return e.subject.toLowerCase().includes(q) ||
        e.from.name.toLowerCase().includes(q) ||
        e.snippet.toLowerCase().includes(q)
    }
    return true
  })

  const handleReply = () => {
    setReplyTo(selectedEmail)
    setShowCompose(true)
  }

  return (
    <div style={{ display: 'flex', height: '100dvh', background: '#0a0a0f', overflow: 'hidden' }}>

      {/* ── Sidebar ── */}
      <aside style={{
        width: 220, flexShrink: 0, background: '#0d0d14',
        borderRight: '1px solid #1e1e2a', display: 'flex', flexDirection: 'column',
        padding: '20px 12px',
      }}>
        <div style={{ marginBottom: 24 }}>
          <h1 style={{ margin: '0 0 4px', fontSize: 20, fontFamily: 'var(--font-display)', fontStyle: 'italic', color: '#e8e8f0', letterSpacing: '-0.02em' }}>
            Zephyr
          </h1>
          <p style={{ margin: 0, fontSize: 10, color: '#6b6b80', letterSpacing: '0.1em', textTransform: 'uppercase' }}>AI Mail</p>
        </div>

        <button onClick={() => { setShowCompose(true); setReplyTo(undefined) }} style={{
          background: 'linear-gradient(135deg, #3a5fa0, #2d4a80)',
          border: 'none', borderRadius: 10, padding: '10px 14px',
          color: 'white', fontSize: 13, fontWeight: 600, cursor: 'pointer',
          marginBottom: 20, textAlign: 'left', width: '100%',
        }}>
          ✏ Compose
        </button>

        {/* Nav */}
        {[
          { label: 'Inbox', icon: '◈', count: emails.filter(e => !e.isRead).length },
          { label: 'Starred', icon: '◇', count: 0 },
          { label: 'Sent', icon: '◁', count: 0 },
          { label: 'Archive', icon: '▣', count: 0 },
        ].map(({ label, icon, count }) => (
          <button key={label} style={{
            background: label === 'Inbox' ? '#1c1c26' : 'none',
            border: 'none', borderRadius: 8, padding: '8px 10px',
            color: label === 'Inbox' ? '#e8e8f0' : '#6b6b80',
            fontSize: 13, cursor: 'pointer', textAlign: 'left',
            width: '100%', display: 'flex', alignItems: 'center', gap: 8,
            marginBottom: 2,
          }}>
            <span style={{ fontSize: 10 }}>{icon}</span>
            <span style={{ flex: 1 }}>{label}</span>
            {count > 0 && (
              <span style={{ background: '#5b8def', borderRadius: 10, padding: '1px 7px', fontSize: 11, color: 'white', fontWeight: 700 }}>{count}</span>
            )}
          </button>
        ))}

        {/* Accounts */}
        <div style={{ marginTop: 'auto', borderTop: '1px solid #1e1e2a', paddingTop: 16 }}>
          <p style={{ margin: '0 0 10px', fontSize: 10, color: '#6b6b80', letterSpacing: '0.1em', textTransform: 'uppercase', paddingLeft: 10 }}>Accounts</p>
          {MOCK_ACCOUNTS.map(acc => (
            <button key={acc.id} onClick={() => setActiveAccount(activeAccount === acc.id ? null : acc.id)} style={{
              background: activeAccount === acc.id ? '#1c1c26' : 'none',
              border: 'none', borderRadius: 8, padding: '6px 10px',
              color: activeAccount === acc.id ? '#e8e8f0' : '#8888a0',
              fontSize: 12, cursor: 'pointer', textAlign: 'left', width: '100%',
              display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2,
            }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: acc.color, flexShrink: 0 }} />
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>{acc.email}</span>
            </button>
          ))}
          <button onClick={() => setShowAddAccount(true)} style={{
            background: 'none', border: '1px dashed #2a2a3a', borderRadius: 8,
            padding: '6px 10px', color: '#6b6b80', fontSize: 12,
            cursor: 'pointer', width: '100%', textAlign: 'center', marginTop: 4,
          }}>+ Add account</button>
        </div>
      </aside>

      {/* ── Email List ── */}
      <div style={{ width: 380, flexShrink: 0, borderRight: '1px solid #1e1e2a', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

        {/* Search */}
        <div style={{ padding: '16px 16px 12px', borderBottom: '1px solid #1e1e2a' }}>
          <div style={{ position: 'relative' }}>
            <span style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#6b6b80', fontSize: 12 }}>⌕</span>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search mail..."
              style={{ width: '100%', background: '#1c1c26', border: '1px solid #2a2a3a', borderRadius: 8, padding: '8px 12px 8px 28px', color: '#e8e8f0', fontSize: 13, outline: 'none', fontFamily: 'inherit' }} />
          </div>
        </div>

        {/* Filters */}
        <div style={{ padding: '10px 16px', display: 'flex', gap: 6, borderBottom: '1px solid #1e1e2a' }}>
          {(['all', 'unread', 'priority', 'starred'] as FilterType[]).map(f => (
            <button key={f} onClick={() => setFilter(f)} style={{
              background: filter === f ? '#2d4a80' : '#1c1c26',
              border: `1px solid ${filter === f ? '#5b8def' : '#2a2a3a'}`,
              borderRadius: 20, padding: '4px 10px',
              color: filter === f ? '#5b8def' : '#6b6b80',
              fontSize: 11, cursor: 'pointer', fontWeight: 500, textTransform: 'capitalize',
            }}>
              {f === 'all' ? 'All' : f === 'unread' ? 'Unread' : f === 'priority' ? '⚡ Priority' : '★ Starred'}
            </button>
          ))}
        </div>

        {/* Email list */}
        <div style={{ flex: 1, overflowY: 'auto' }}>
          {filtered.length === 0 ? (
            <div style={{ padding: 40, textAlign: 'center', color: '#6b6b80' }}>
              <div style={{ fontSize: 32, marginBottom: 8 }}>◻</div>
              <p style={{ margin: 0, fontSize: 13 }}>No emails found</p>
            </div>
          ) : filtered.map(email => (
            <div key={email.id} onClick={() => setSelectedId(email.id)} style={{
              padding: '14px 16px', borderBottom: '1px solid #1a1a22',
              cursor: 'pointer', transition: 'background 0.1s',
              background: selectedId === email.id ? '#1c1c2e' : 'transparent',
              position: 'relative',
            }} onMouseEnter={e => { if (selectedId !== email.id) (e.currentTarget as HTMLDivElement).style.background = '#13131e' }}
              onMouseLeave={e => { if (selectedId !== email.id) (e.currentTarget as HTMLDivElement).style.background = 'transparent' }}>

              {/* Priority indicator */}
              {email.priority && email.priority.category !== 'normal' && email.priority.category !== 'low' && (
                <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 3, background: getPriorityColor(email.priority.category), borderRadius: '0 2px 2px 0' }} />
              )}

              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                {/* Avatar */}
                <div style={{
                  width: 36, height: 36, borderRadius: '50%', flexShrink: 0,
                  background: `hsl(${email.from.email.charCodeAt(0) * 7 % 360}, 50%, 35%)`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 12, fontWeight: 700, color: 'white',
                }}>
                  {getInitials(email.from.name)}
                </div>

                <div style={{ flex: 1, overflow: 'hidden' }}>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginBottom: 3 }}>
                    <span style={{ fontSize: 13, fontWeight: email.isRead ? 400 : 700, color: email.isRead ? '#8888a0' : '#e8e8f0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>
                      {email.from.name}
                    </span>
                    <span style={{ fontSize: 11, color: '#6b6b80', flexShrink: 0 }}>{formatDate(email.date)}</span>
                  </div>
                  <p style={{ margin: '0 0 3px', fontSize: 12, fontWeight: email.isRead ? 400 : 600, color: email.isRead ? '#8888a0' : '#c8c8d8', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {email.subject}
                  </p>
                  <p style={{ margin: 0, fontSize: 11, color: '#6b6b80', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {email.snippet}
                  </p>
                </div>

                {/* Unread dot */}
                {!email.isRead && (
                  <div style={{ width: 7, height: 7, borderRadius: '50%', background: '#5b8def', flexShrink: 0 }} />
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Thread View ── */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {selectedEmail ? (
          <>
            {/* Thread header */}
            <div style={{ padding: '16px 24px', borderBottom: '1px solid #1e1e2a', display: 'flex', alignItems: 'flex-start', gap: 12 }}>
              <div style={{ flex: 1 }}>
                <h2 style={{ margin: '0 0 6px', fontSize: 18, fontFamily: 'var(--font-display)', fontStyle: 'italic', letterSpacing: '-0.01em', lineHeight: 1.3 }}>
                  {selectedEmail.subject}
                </h2>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{
                    width: 28, height: 28, borderRadius: '50%',
                    background: `hsl(${selectedEmail.from.email.charCodeAt(0) * 7 % 360}, 50%, 35%)`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, color: 'white',
                  }}>
                    {getInitials(selectedEmail.from.name)}
                  </div>
                  <div>
                    <span style={{ fontSize: 13, fontWeight: 600, color: '#e8e8f0' }}>{selectedEmail.from.name}</span>
                    <span style={{ fontSize: 12, color: '#6b6b80', marginLeft: 6 }}>&lt;{selectedEmail.from.email}&gt;</span>
                  </div>
                  {selectedEmail.priority && (
                    <span style={{
                      background: getPriorityColor(selectedEmail.priority.category) + '22',
                      border: `1px solid ${getPriorityColor(selectedEmail.priority.category)}44`,
                      borderRadius: 4, padding: '2px 8px', fontSize: 11,
                      color: getPriorityColor(selectedEmail.priority.category),
                      fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em',
                    }}>
                      {selectedEmail.priority.category}
                    </span>
                  )}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button onClick={handleReply} style={{
                  background: '#1c1c26', border: '1px solid #2a2a3a', borderRadius: 8,
                  padding: '7px 14px', color: '#e8e8f0', fontSize: 12, fontWeight: 600, cursor: 'pointer',
                }}>↩ Reply</button>
                <button style={{
                  background: 'none', border: '1px solid #2a2a3a', borderRadius: 8,
                  padding: '7px 14px', color: '#6b6b80', fontSize: 12, cursor: 'pointer',
                }}>→ Forward</button>
                <button style={{
                  background: 'none', border: '1px solid #2a2a3a', borderRadius: 8,
                  padding: '7px 10px', color: '#6b6b80', fontSize: 14, cursor: 'pointer',
                }}>⋮</button>
              </div>
            </div>

            {/* Thread body */}
            <div style={{ flex: 1, overflowY: 'auto', padding: 24 }}>
              {showSummary && <AISummaryCard email={selectedEmail} onClose={() => setShowSummary(false)} />}

              <div style={{ background: '#13131a', border: '1px solid #1e1e2a', borderRadius: 12, padding: 20, marginBottom: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14, paddingBottom: 12, borderBottom: '1px solid #1e1e2a' }}>
                  <span style={{ fontSize: 12, color: '#6b6b80' }}>{selectedEmail.date.toLocaleString('en', { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                  <span style={{ fontSize: 11, color: '#6b6b80' }}>to {selectedEmail.to[0].email}</span>
                </div>
                <div style={{ fontSize: 14, color: '#d0d0e0', lineHeight: 1.7 }}
                  dangerouslySetInnerHTML={{ __html: selectedEmail.body }} />
              </div>

              {/* Quick reply */}
              <div style={{ background: '#13131a', border: '1px solid #2a2a3a', borderRadius: 12, padding: 16 }}>
                <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
                  {['Thanks!', 'Got it.', 'On it!', 'Let me check.'].map(quick => (
                    <button key={quick} onClick={() => { setReplyTo(selectedEmail); setShowCompose(true) }} style={{
                      background: '#1c1c26', border: '1px solid #2a2a3a', borderRadius: 16,
                      padding: '5px 12px', color: '#8888a0', fontSize: 12, cursor: 'pointer',
                      transition: 'all 0.1s',
                    }} onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = '#5b8def'; (e.currentTarget as HTMLButtonElement).style.color = '#5b8def' }}
                      onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = '#2a2a3a'; (e.currentTarget as HTMLButtonElement).style.color = '#8888a0' }}>
                      {quick}
                    </button>
                  ))}
                </div>
                <button onClick={handleReply} style={{
                  width: '100%', background: '#1c1c26', border: '1px dashed #2a2a3a',
                  borderRadius: 8, padding: '10px 14px', color: '#6b6b80',
                  fontSize: 13, cursor: 'pointer', textAlign: 'left',
                }}>
                  Click to reply...
                </button>
              </div>
            </div>
          </>
        ) : (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#6b6b80' }}>
            <div style={{ fontSize: 48, marginBottom: 16, opacity: 0.3 }}>◈</div>
            <p style={{ margin: '0 0 6px', fontSize: 16, fontFamily: 'var(--font-display)', fontStyle: 'italic', color: '#4a4a60' }}>Select an email</p>
            <p style={{ margin: 0, fontSize: 12, color: '#4a4a60' }}>to read and reply</p>
          </div>
        )}
      </div>

      {/* ── Modals ── */}
      {showCompose && <ComposeModal onClose={() => { setShowCompose(false); setReplyTo(undefined) }} replyTo={replyTo} />}

      {showAddAccount && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center' }} onClick={() => setShowAddAccount(false)}>
          <div style={{ background: '#13131a', border: '1px solid #2a2a3a', borderRadius: 16, padding: 28, width: 360 }} onClick={e => e.stopPropagation()}>
            <h3 style={{ margin: '0 0 20px', fontFamily: 'var(--font-display)', fontStyle: 'italic' }}>Add Email Account</h3>
            {[
              { name: 'Gmail', icon: '◉', color: '#ea4335', desc: 'Google OAuth2' },
              { name: 'Office 365', icon: '◉', color: '#0078d4', desc: 'Microsoft OAuth2' },
              { name: 'IMAP / Other', icon: '◉', color: '#6b6b80', desc: 'Yahoo, AOL, custom' },
            ].map(p => (
              <button key={p.name} style={{
                width: '100%', background: '#1c1c26', border: '1px solid #2a2a3a',
                borderRadius: 10, padding: '12px 16px', marginBottom: 8,
                display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer',
                color: '#e8e8f0', textAlign: 'left',
              }}>
                <span style={{ color: p.color, fontSize: 16 }}>{p.icon}</span>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{p.name}</div>
                  <div style={{ fontSize: 11, color: '#6b6b80' }}>{p.desc}</div>
                </div>
                <span style={{ marginLeft: 'auto', color: '#6b6b80' }}>→</span>
              </button>
            ))}
            <button onClick={() => setShowAddAccount(false)} style={{ width: '100%', background: 'none', border: '1px solid #2a2a3a', borderRadius: 10, padding: '10px', color: '#6b6b80', fontSize: 13, cursor: 'pointer', marginTop: 4 }}>Cancel</button>
          </div>
        </div>
      )}
    </div>
  )
}
