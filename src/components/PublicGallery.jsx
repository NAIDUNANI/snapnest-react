// src/components/PublicGallery.jsx  — Guest view via QR (no login needed)
import React, { useState, useEffect } from 'react'
import { fetchEvent, listenPhotos }   from '../services/firebase'
import { fmtDate, EVENT_EMOJIS, downloadDataUrl } from '../utils/helpers'
import { Lightbox } from './Lightbox'
import { QRModal }  from './QRModal'

export function PublicGallery({ eventId, onLogin }) {
  const [event, setEvent]     = useState(null)
  const [photos, setPhotos]   = useState([])
  const [loading, setLoading] = useState(true)
  const [lightbox, setLb]     = useState(null)
  const [showQR, setShowQR]   = useState(false)

  useEffect(() => {
    fetchEvent(eventId)
      .then(ev => { setEvent(ev); setLoading(false) })
      .catch(err => { console.error(err); setEvent(null); setLoading(false) })

    const unsub = listenPhotos(
      eventId,
      pts => setPhotos(pts),
      err => console.error('Photos:', err)
    )
    return unsub
  }, [eventId])

  const dl    = p  => downloadDataUrl(p.dataUrl, `snapnest_${p.id}.jpg`)
  const dlAll = () => photos.forEach((p, i) => setTimeout(() => dl(p), i * 250))

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loading-spinner" />
        <p style={{ color: 'var(--ink3)', fontFamily: 'Fraunces,serif', fontSize: '1.1rem' }}>
          Loading event photos...
        </p>
      </div>
    )
  }

  if (!event) {
    return (
      <div className="empty-state" style={{ padding: '6rem 2rem' }}>
        <div className="empty-icon">😕</div>
        <h3>Event not found</h3>
        <p>This link may have expired or the event was deleted.</p>
        <button className="btn btn-amber" style={{ marginTop: '1rem' }} onClick={onLogin}>
          Go to SnapNest
        </button>
      </div>
    )
  }

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
      <div className="gallery-header">
        <div style={{ flex: 1 }}>
          <div className="gallery-title">{EVENT_EMOJIS[event.type]} {event.name}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--ink3)' }}>
            {fmtDate(event.date)} · {photos.length} photo{photos.length !== 1 ? 's' : ''} · by {event.ownerName || 'Host'}
          </div>
        </div>
        <button className="btn btn-ghost btn-sm" onClick={() => setShowQR(true)}>📲 Share</button>
        {photos.length > 0 && (
          <button className="btn btn-amber btn-sm" onClick={dlAll}>⬇ Download All</button>
        )}
      </div>

      <div className="gallery-body">
        {photos.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🖼️</div>
            <h3>No photos yet</h3>
            <p>The host hasn't uploaded photos yet — this page updates live!</p>
          </div>
        ) : (
          <div className="photo-grid">
            {photos.map((p, i) => (
              <div key={p.id} className="photo-item" onClick={() => setLb(i)}>
                <img src={p.dataUrl} alt="" />
                <div className="photo-overlay">
                  <button className="photo-dl" onClick={e => { e.stopPropagation(); dl(p) }}>⬇</button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* CTA */}
        <div style={{ textAlign:'center', marginTop:'2rem', padding:'1.25rem', background:'rgba(255,255,255,0.8)', borderRadius:14, border:'1.5px solid var(--border)' }}>
          <p style={{ fontSize:'0.85rem', color:'var(--ink3)', marginBottom:'0.75rem' }}>
            Want to create your own event album?
          </p>
          <button className="btn btn-amber" onClick={onLogin}>
            Create Free Account on SnapNest →
          </button>
        </div>
      </div>

      {showQR              && <QRModal event={event} onClose={() => setShowQR(false)} />}
      {lightbox !== null   && <Lightbox photos={photos} index={lightbox} onClose={() => setLb(null)} />}
    </div>
  )
}
