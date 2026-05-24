// src/components/Lightbox.jsx
import React, { useState, useEffect } from 'react'
import { downloadDataUrl } from '../utils/helpers'

export function Lightbox({ photos, index, onClose }) {
  const [cur, setCur] = useState(index)

  useEffect(() => {
    const fn = e => {
      if (e.key === 'ArrowLeft')  setCur(c => Math.max(0, c - 1))
      if (e.key === 'ArrowRight') setCur(c => Math.min(photos.length - 1, c + 1))
      if (e.key === 'Escape')     onClose()
    }
    window.addEventListener('keydown', fn)
    return () => window.removeEventListener('keydown', fn)
  }, [photos.length])

  const download = () => downloadDataUrl(photos[cur].dataUrl, `snapnest_photo_${cur + 1}.jpg`)

  return (
    <div className="lightbox" onClick={e => e.target === e.currentTarget && onClose()}>
      <button className="lb-close" onClick={onClose}>✕</button>
      {cur > 0               && <button className="lb-nav lb-prev" onClick={() => setCur(c => c - 1)}>‹</button>}
      {cur < photos.length-1 && <button className="lb-nav lb-next" onClick={() => setCur(c => c + 1)}>›</button>}
      <img src={photos[cur].dataUrl} alt={`Photo ${cur + 1}`} />
      <div style={{ display:'flex', gap:'0.75rem', alignItems:'center' }}>
        <button className="lb-dl" onClick={download}>⬇ Download</button>
        <span style={{ color:'rgba(255,255,255,0.4)', fontSize:'0.85rem' }}>
          {cur + 1} / {photos.length}
        </span>
      </div>
    </div>
  )
}
