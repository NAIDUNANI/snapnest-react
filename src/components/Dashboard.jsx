// src/components/Dashboard.jsx
import React, { useState, useEffect } from 'react'
import {
  listenEvents, createEvent as fbCreateEvent,
  deleteEvent as fbDeleteEvent, fetchEvent,
} from '../services/firebase'
import { fmtDate, EVENT_EMOJIS, EVENT_BADGE, EVENT_THUMB } from '../utils/helpers'
import { Gallery } from './Gallery'

export function Dashboard({ user, initialEventId, toast }) {
  const [events, setEvents]       = useState([])
  const [loading, setLoading]     = useState(true)
  const [activeEvent, setActive]  = useState(null)
  const [showCreate, setCreate]   = useState(false)
  const [creating, setCreating]   = useState(false)
  const [search, setSearch]       = useState('')
  const [filter, setFilter]       = useState('all')

  // Load QR event if opened via hash link
  useEffect(() => {
    if (initialEventId) {
      fetchEvent(initialEventId).then(ev => { if (ev) setActive(ev) })
    }
  }, [initialEventId])

  // Real-time events listener
  useEffect(() => {
    const unsub = listenEvents(
      user.uid,
      evts => { setEvents(evts); setLoading(false) },
      err  => { toast('Error: ' + err.message, 'error'); setLoading(false) }
    )
    return unsub
  }, [user.uid])

  const handleCreate = async (formData) => {
    setCreating(true)
    try {
      const ev = await fbCreateEvent({
        ...formData,
        ownerId:   user.uid,
        ownerName: user.displayName || user.email,
      })
      toast('Event created! 🎉', 'success')
      setCreate(false)
      setActive(ev)
    } catch (e) {
      toast('Error: ' + e.message, 'error')
    }
    setCreating(false)
  }

  const handleDelete = async (eventId) => {
    if (!confirm('Delete this event and ALL its photos?')) return
    try {
      await fbDeleteEvent(eventId)
      toast('Event deleted', 'success')
      if (activeEvent?.id === eventId) setActive(null)
    } catch (e) {
      toast('Error: ' + e.message, 'error')
    }
  }

  // ── Gallery view ──
  if (activeEvent) {
    return (
      <Gallery
        event={activeEvent}
        user={user}
        toast={toast}
        onBack={() => { setActive(null); window.location.hash = '' }}
      />
    )
  }

  // ── Dashboard view ──
  const shown = events.filter(e =>
    (filter === 'all' || e.type === filter) &&
    e.name.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="dashboard">
      <div className="dash-header">
        <div>
          <div className="dash-title">My Events</div>
          <div className="dash-sub">All events sync across every device in real-time ☁️</div>
        </div>
        <button className="btn btn-amber" onClick={() => setCreate(true)}>+ New Event</button>
      </div>

      <div className="dash-body">
        {/* Stats */}
        <div className="stats-row">
          <div className="stat-card s1">
            <div className="stat-icon">📁</div>
            <div className="stat-val">{events.length}</div>
            <div className="stat-lbl">My Events</div>
          </div>
          <div className="stat-card s2">
            <div className="stat-icon">🖼️</div>
            <div className="stat-val">{events.reduce((a, e) => a + (e.photoCount || 0), 0)}</div>
            <div className="stat-lbl">Photos</div>
          </div>
          <div className="stat-card s3">
            <div className="stat-icon">💍</div>
            <div className="stat-val">{events.filter(e => e.type === 'wedding').length}</div>
            <div className="stat-lbl">Weddings</div>
          </div>
          <div className="stat-card s4">
            <div className="stat-icon">☁️</div>
            <div className="stat-val" style={{ fontSize: '1.1rem', paddingTop: '0.3rem' }}>Live</div>
            <div className="stat-lbl">Cloud Sync</div>
          </div>
        </div>

        {/* Filters */}
        <div className="section-header">
          <div className="section-title">All Events</div>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <input
              className="search-input"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search…"
              style={{ width: 140 }}
            />
            <select className="filter-select" value={filter} onChange={e => setFilter(e.target.value)}>
              <option value="all">All Types</option>
              <option value="wedding">💍 Wedding</option>
              <option value="birthday">🎂 Birthday</option>
              <option value="corporate">💼 Corporate</option>
              <option value="college">🎓 College</option>
              <option value="festival">🎉 Festival</option>
              <option value="other">📸 Other</option>
            </select>
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '4rem' }}>
            <div className="loading-spinner" style={{ margin: '0 auto' }} />
            <p style={{ color: 'var(--ink3)', marginTop: '1rem' }}>Loading your events...</p>
          </div>
        ) : shown.length === 0 && !search ? (
          <div className="empty-state">
            <div className="empty-icon">🌟</div>
            <h3>No events yet</h3>
            <p>Create your first event to start capturing cloud-synced memories</p>
            <button className="btn btn-amber" style={{ marginTop: '1.25rem' }} onClick={() => setCreate(true)}>
              + Create First Event
            </button>
          </div>
        ) : (
          <div className="events-grid">
            {shown.map((ev, i) => (
              <div
                key={ev.id}
                className="event-card"
                style={{ animationDelay: `${i * 0.06}s` }}
                onClick={() => setActive(ev)}
              >
                <div className={`event-thumb ${EVENT_THUMB[ev.type]}`}>
                  <span style={{ fontSize: '2.8rem' }}>{EVENT_EMOJIS[ev.type]}</span>
                  {(ev.photoCount || 0) > 0 && (
                    <div className="event-thumb-count">
                      {ev.photoCount} photo{ev.photoCount !== 1 ? 's' : ''}
                    </div>
                  )}
                </div>
                <div className="event-info">
                  <span className={`type-badge ${EVENT_BADGE[ev.type]}`}>{ev.type}</span>
                  <div className="event-name" title={ev.name}>{ev.name}</div>
                  <div className="event-meta">📅 {fmtDate(ev.date)}</div>
                </div>
                <div className="event-actions" onClick={e => e.stopPropagation()}>
                  <button className="btn btn-ghost btn-sm" style={{ flex: 1 }} onClick={() => setActive(ev)}>Open</button>
                  <button className="btn btn-danger btn-sm" onClick={() => handleDelete(ev.id)}>🗑</button>
                </div>
              </div>
            ))}

            {/* New event card */}
            <div className="new-card" onClick={() => setCreate(true)}>
              <div className="new-card-icon">+</div>
              <span style={{ fontSize: '0.875rem', fontWeight: 600 }}>New Event</span>
              <span style={{ fontSize: '0.75rem' }}>Create a cloud photo folder</span>
            </div>
          </div>
        )}
      </div>

      {showCreate && (
        <CreateEventModal
          loading={creating}
          onClose={() => setCreate(false)}
          onCreate={handleCreate}
        />
      )}
    </div>
  )
}

// ── Create Event Modal ──────────────────────────────────────────
function CreateEventModal({ loading, onClose, onCreate }) {
  const [form, setForm] = useState({ name: '', type: 'wedding', date: '', description: '' })
  const [err,  setErr]  = useState('')
  const set = k => e => setForm(p => ({ ...p, [k]: e.target.value }))

  const submit = async () => {
    if (!form.name.trim()) { setErr('Event name is required'); return }
    if (!form.date)        { setErr('Please pick a date'); return }
    await onCreate(form)
  }

  return (
    <div className="overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <h2>New Event 🎉</h2>
        <p className="modal-sub">Create a cloud photo folder for your event</p>
        <div className="form-group">
          <label>Event Name</label>
          <input value={form.name} onChange={set('name')} placeholder="e.g. Rohit & Priya Wedding" />
        </div>
        <div className="form-group">
          <label>Type</label>
          <select value={form.type} onChange={set('type')}>
            <option value="wedding">💍 Wedding / Marriage</option>
            <option value="birthday">🎂 Birthday Party</option>
            <option value="corporate">💼 Corporate Meeting</option>
            <option value="college">🎓 College Event</option>
            <option value="festival">🎉 Festival</option>
            <option value="other">📸 Other</option>
          </select>
        </div>
        <div className="form-group">
          <label>Date</label>
          <input type="date" value={form.date} onChange={set('date')} />
        </div>
        <div className="form-group">
          <label>Description</label>
          <textarea value={form.description} onChange={set('description')} placeholder="Optional notes..." />
        </div>
        {err && <p className="form-err">⚠ {err}</p>}
        <button className="btn btn-amber" style={{ width: '100%', marginTop: '0.5rem' }} onClick={submit} disabled={loading}>
          {loading ? '◌ Creating...' : 'Create Event Folder'}
        </button>
        <button className="btn btn-ghost" style={{ width: '100%', marginTop: '0.5rem' }} onClick={onClose} disabled={loading}>
          Cancel
        </button>
      </div>
    </div>
  )
}
