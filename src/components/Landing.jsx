// src/components/Landing.jsx
import React from 'react'

const FEATURES = [
  { icon: '📷', bg: '#fef3e2', title: 'Live Camera',     desc: 'Capture directly from browser — front & back camera.' },
  { icon: '☁️', bg: '#e0f5ee', title: 'Cloud Storage',   desc: 'Photos saved instantly and synced across all devices.' },
  { icon: '📲', bg: '#e8f4ff', title: 'QR Sharing',      desc: 'One QR code — guests view & download on any device.' },
  { icon: '🗂️', bg: '#fde8e8', title: 'Event Folders',   desc: 'Weddings, birthdays, corporate, festivals & more.' },
  { icon: '🔒', bg: '#f5e8ff', title: 'Private & Secure', desc: 'Your folders are private. Share only what you want.' },
  { icon: '🖼️', bg: '#f0ede8', title: 'Gallery View',    desc: 'Full-screen lightbox, search and bulk download.' },
]

export function Landing({ onShowAuth }) {
  return (
    <div className="landing">
      <div className="hero-eyebrow">☁️ Cloud-Powered Event Photo Platform</div>

      <h1 className="hero-title">
        Capture. Store.<br />Share <em>Instantly.</em>
      </h1>

      <p className="hero-sub">
        SnapNest keeps all your event photos in the cloud — access from any device,
        share via QR code, and never lose a memory again.
      </p>

      <div className="hero-cta">
        <button
          className="btn btn-amber"
          style={{ fontSize: '1rem', padding: '0.75rem 2rem' }}
          onClick={() => onShowAuth('signup')}
        >
          Get Started Free →
        </button>
        <button
          className="btn btn-ghost"
          style={{ fontSize: '1rem', padding: '0.75rem 2rem' }}
          onClick={() => onShowAuth('login')}
        >
          Sign In
        </button>
      </div>

      <div className="features-row">
        {FEATURES.map((f, i) => (
          <div key={f.title} className="feat" style={{ animationDelay: `${0.5 + i * 0.07}s` }}>
            <div className="feat-icon" style={{ background: f.bg }}>{f.icon}</div>
            <h4>{f.title}</h4>
            <p>{f.desc}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
