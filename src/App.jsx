// src/App.jsx
import React, { useState }    from 'react'
import { useAuth }            from './hooks/useAuth'
import { useToast }           from './hooks/useToast'
import { Navbar }             from './components/Navbar'
import { Landing }            from './components/Landing'
import { AuthModal }          from './components/AuthModal'
import { Dashboard }          from './components/Dashboard'
import { PublicGallery }      from './components/PublicGallery'
import { Toasts }             from './components/Toast'

export default function App() {
  const { user, loading }       = useAuth()
  const { toasts, toast }       = useToast()
  const [authMode, setAuthMode] = useState(null) // 'login' | 'signup' | null

  // Parse QR hash: #gallery/<eventId>
  const hash      = window.location.hash
  const qrEventId = hash.startsWith('#gallery/') ? hash.replace('#gallery/', '') : null

  const handleLogoClick = () => {
    window.location.hash = ''
    window.location.reload()
  }

  // ── Loading ──
  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loading-spinner" />
        <p style={{ color: 'var(--ink3)', fontFamily: 'Fraunces,serif', fontSize: '1.1rem' }}>
          Loading SnapNest...
        </p>
      </div>
    )
  }

  return (
    <div className="app">
      {/* Background blobs */}
      <div className="bg-blobs">
        <div className="blob blob1" />
        <div className="blob blob2" />
        <div className="blob blob3" />
      </div>

      {/* Navbar */}
      <Navbar
        user={user}
        onShowAuth={mode => setAuthMode(mode)}
        onLogoClick={handleLogoClick}
      />

      {/* ── Page Routing ── */}

      {/* QR link + guest (not logged in) → public gallery */}
      {qrEventId && !user && (
        <PublicGallery eventId={qrEventId} onLogin={() => setAuthMode('login')} />
      )}

      {/* QR link + logged in → dashboard opens that event */}
      {qrEventId && user && (
        <Dashboard user={user} initialEventId={qrEventId} toast={toast} />
      )}

      {/* Normal: logged in → dashboard */}
      {!qrEventId && user && (
        <Dashboard user={user} initialEventId={null} toast={toast} />
      )}

      {/* Normal: not logged in → landing */}
      {!qrEventId && !user && (
        <Landing onShowAuth={mode => setAuthMode(mode)} />
      )}

      {/* Auth modal */}
      {authMode && !user && (
        <AuthModal initialMode={authMode} onClose={() => setAuthMode(null)} />
      )}

      {/* Toast notifications */}
      <Toasts toasts={toasts} />

      <footer className="site-footer">
        <p>Developed by Narasimhanaidu</p>
      </footer>
    </div>
  )
}
