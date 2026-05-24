// src/components/Gallery.jsx
import React, { useState, useEffect } from 'react'
import { listenPhotos, deletePhoto }  from '../services/firebase'
import { fmtDate, EVENT_EMOJIS, downloadDataUrl } from '../utils/helpers'
import { Lightbox }   from './Lightbox'
import { QRModal }    from './QRModal'
import { Camera }     from './Camera'

export function Gallery({ event, user, onBack, toast }) {
  const [photos, setPhotos]     = useState([])
  const [loading, setLoading]   = useState(true)
  const [lightbox, setLightbox] = useState(null)
  const [showQR, setShowQR]     = useState(false)
  const [cameraOpen, setCam]    = useState(false)
  const [search, setSearch]     = useState('')

  const isOwner = user && event.ownerId === user.uid

  useEffect(() => {
    const unsub = listenPhotos(
      event.id,
      pts => { setPhotos(pts); setLoading(false) },
      err => { console.error(err); setLoading(false); toast('Error loading photos', 'error') }
    )
    return unsub
  }, [event.id])

  const dl    = p  => downloadDataUrl(p.dataUrl, `snap_${event.name}_${p.id}.jpg`)
  const dlAll = () => photos.forEach((p, i) => setTimeout(() => dl(p), i * 250))

  const handleDelete = async (photoId) => {
    if (!confirm('Delete this photo?')) return
    try   { await deletePhoto(photoId, event.id); toast('Photo deleted') }
    catch (e) { toast('Error: ' + e.message, 'error') }
  }

  const shown = photos.filter(p =>
    !search || fmtDate(p.createdAt).toLowerCase().includes(search.toLowerCase())
  )

  if (cameraOpen) {
    return <Camera event={event} user={user} onClose={() => setCam(false)} toast={toast} />
  }

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <div className="gallery-header">
        <span className="gallery-back" onClick={onBack}>← Back</span>
        <div style={{ flex: 1 }}>
          <div className="gallery-title">{EVENT_EMOJIS[event.type]} {event.name}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--ink3)' }}>
            {fmtDate(event.date)} · {photos.length} photo{photos.length !== 1 ? 's' : ''} · ☁️ Live sync
          </div>
        </div>
        <button className="btn btn-ghost btn-sm" onClick={() => setShowQR(true)}>📲 Share QR</button>
        {isOwner && (
          <button className="btn btn-amber btn-sm" onClick={() => setCam(true)}>📷 Add Photos</button>
        )}
      </div>

      {/* Body */}
      <div className="gallery-body">
        {loading ? (
          <div className="empty-state">
            <div className="loading-spinner" style={{ margin: '0 auto' }} />
            <p style={{ color: 'var(--ink3)', marginTop: '1rem' }}>Loading photos from cloud...</p>
          </div>
        ) : (
          <>
            <div className="gallery-toolbar">
              <input
                className="search-input"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search by date…"
                style={{ width: 180 }}
              />
              {photos.length > 0 && (
                <button className="btn btn-ghost btn-sm" onClick={dlAll}>⬇ Download All</button>
              )}
            </div>

            {shown.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">🖼️</div>
                <h3>No photos yet</h3>
                <p>{isOwner ? 'Open the camera to capture your first memory!' : 'No photos yet — check back soon!'}</p>
                {isOwner && (
                  <button className="btn btn-amber" style={{ marginTop: '1rem' }} onClick={() => setCam(true)}>
                    📷 Open Camera
                  </button>
                )}
              </div>
            ) : (
              <div className="photo-grid">
                {shown.map((p, i) => (
                  <div key={p.id} className="photo-item" onClick={() => setLightbox(i)}>
                    <img src={p.dataUrl} alt="" />
                    <div className="photo-overlay">
                      <button
                        className="photo-dl"
                        onClick={e => { e.stopPropagation(); dl(p) }}
                      >⬇</button>
                    </div>
                    {isOwner && (
                      <button
                        style={{ position:'absolute', top:5, left:5, background:'rgba(224,85,85,0.85)', border:'none', borderRadius:6, color:'#fff', width:24, height:24, cursor:'pointer', fontSize:'0.65rem', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:'bold' }}
                        onClick={e => { e.stopPropagation(); handleDelete(p.id) }}
                      >✕</button>
                    )}
                  </div>
                ))}
                {isOwner && (
                  <div
                    className="add-more-tile"
                    onClick={() => setCam(true)}
                    onMouseEnter={e => { e.currentTarget.style.borderColor='var(--amber)'; e.currentTarget.style.color='var(--amber)' }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor='var(--border)'; e.currentTarget.style.color='var(--ink3)' }}
                    style={{ aspectRatio:'1', border:'2px dashed var(--border)', borderRadius:14, display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', flexDirection:'column', gap:'0.4rem', color:'var(--ink3)', fontSize:'0.8rem', transition:'all 0.2s', background:'rgba(255,255,255,0.5)' }}
                  >
                    <span style={{ fontSize: '1.5rem' }}>+</span>
                    <span>Add more</span>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>

      {showQR   && <QRModal event={event} onClose={() => setShowQR(false)} />}
      {lightbox !== null && <Lightbox photos={shown} index={lightbox} onClose={() => setLightbox(null)} />}
    </div>
  )
}
