// src/components/Camera.jsx
import React, { useRef, useState, useEffect } from 'react'
import { addPhoto }       from '../services/firebase'
import { compressImage }  from '../utils/helpers'

export function Camera({ event, user, onClose, toast }) {
  const videoRef              = useRef()
  const [stream, setStream]   = useState(null)
  const [facing, setFacing]   = useState('environment')
  const [count, setCount]     = useState(0)
  const [flash, setFlash]     = useState(false)
  const [saving, setSaving]   = useState(false)
  const [error, setError]     = useState('')

  const startCamera = async (facingMode) => {
    if (stream) stream.getTracks().forEach(t => t.stop())
    try {
      const s = await navigator.mediaDevices.getUserMedia({
        video: { facingMode, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      })
      setStream(s)
      if (videoRef.current) videoRef.current.srcObject = s
    } catch {
      setError('Camera access denied. Please allow camera permissions in your browser settings.')
    }
  }

  useEffect(() => {
    startCamera(facing)
    return () => { if (stream) stream.getTracks().forEach(t => t.stop()) }
  }, [])

  const flipCamera = () => {
    const next = facing === 'environment' ? 'user' : 'environment'
    setFacing(next)
    startCamera(next)
  }

  const capturePhoto = async () => {
    if (!videoRef.current || saving) return
    const canvas    = document.createElement('canvas')
    canvas.width    = videoRef.current.videoWidth
    canvas.height   = videoRef.current.videoHeight
    canvas.getContext('2d').drawImage(videoRef.current, 0, 0)
    const dataUrl   = compressImage(canvas, 200_000)
    setFlash(true)
    setTimeout(() => setFlash(false), 150)
    setSaving(true)
    try {
      await addPhoto({ eventId: event.id, ownerId: user.uid, dataUrl })
      setCount(n => n + 1)
      toast('Photo saved to cloud! ☁️', 'success')
    } catch (e) {
      toast('Failed to save: ' + e.message, 'error')
    }
    setSaving(false)
  }

  const close = () => {
    if (stream) stream.getTracks().forEach(t => t.stop())
    onClose()
  }

  return (
    <div className="camera-overlay">
      <div className="camera-feed">
        {error ? (
          <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'100%', flexDirection:'column', gap:'1rem', padding:'2rem', textAlign:'center' }}>
            <div style={{ fontSize: '3rem' }}>📷</div>
            <p style={{ color: '#ccc' }}>{error}</p>
            <button className="btn btn-ghost" onClick={close}>Go Back</button>
          </div>
        ) : (
          <>
            <video ref={videoRef} autoPlay playsInline style={{ width:'100%', height:'100%', objectFit:'cover' }} />
            <div className="flash" style={{ opacity: flash ? 1 : 0 }} />
            <div className="cam-count">📸 {count} captured{saving ? ' · Saving...' : ''}</div>
            <div className="camera-ui">
              <button className="cam-flip" onClick={flipCamera} title="Flip camera">🔄</button>
              <button className="shutter-btn" onClick={capturePhoto} disabled={saving}>
                <div className="shutter-inner" style={{ background: saving ? '#ccc' : '#fff' }} />
              </button>
              <button
                className="btn btn-ghost btn-sm"
                style={{ color:'#fff', background:'rgba(255,255,255,0.15)', border:'1.5px solid rgba(255,255,255,0.3)' }}
                onClick={close}
              >
                Done ✓
              </button>
            </div>
          </>
        )}
      </div>
      <button className="cam-close" onClick={close}>✕</button>
    </div>
  )
}
