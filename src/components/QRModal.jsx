// src/components/QRModal.jsx
import React, { useRef, useEffect } from 'react'
import QRCode from 'qrcode'

export function QRModal({ event, onClose }) {
  const canvasRef = useRef()
  const shareUrl  = `${window.location.origin}${window.location.pathname}#gallery/${event.id}`

  useEffect(() => {
    if (canvasRef.current) {
      QRCode.toCanvas(canvasRef.current, shareUrl, {
        width: 200,
        color: { dark: '#1a1410', light: '#ffffff' },
      })
    }
  }, [shareUrl])

  const copyLink = () => {
    navigator.clipboard.writeText(shareUrl)
      .then(() => alert('Link copied! Share with your guests 🎉'))
      .catch(() => prompt('Copy this link:', shareUrl))
  }

  return (
    <div className="overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <h2>Share Event 📲</h2>
        <p className="modal-sub">
          Guests scan this QR to instantly view &amp; download all photos — no login needed!
        </p>
        <div className="qr-box">
          <div style={{ background: '#fff', padding: '1rem', borderRadius: 14, boxShadow: 'var(--shadow)' }}>
            <canvas ref={canvasRef} />
          </div>
          <div className="qr-url">{shareUrl}</div>
          <button className="btn btn-primary" style={{ width: '100%' }} onClick={copyLink}>
            📋 Copy Share Link
          </button>
        </div>
        <button className="btn btn-ghost" style={{ width: '100%', marginTop: '0.75rem' }} onClick={onClose}>
          Close
        </button>
      </div>
    </div>
  )
}
