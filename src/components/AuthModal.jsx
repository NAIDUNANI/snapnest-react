// src/components/AuthModal.jsx
import React, { useState } from 'react'
import { signUpWithEmail, signInWithEmail, signInWithGoogle } from '../services/firebase'

export function AuthModal({ initialMode = 'login', onClose }) {
  const [mode, setMode]       = useState(initialMode)
  const [form, setForm]       = useState({ name: '', email: '', password: '' })
  const [error, setError]     = useState('')
  const [loading, setLoading] = useState(false)

  const set = key => e => setForm(p => ({ ...p, [key]: e.target.value }))

  const handleGoogle = async () => {
    setLoading(true); setError('')
    try { await signInWithGoogle(); onClose() }
    catch (e) { setError(e.message); setLoading(false) }
  }

  const handleEmail = async () => {
    if (!form.email || !form.password) { setError('Please fill all fields'); return }
    if (mode === 'signup' && !form.name) { setError('Name is required'); return }
    setLoading(true); setError('')
    try {
      mode === 'signup'
        ? await signUpWithEmail(form)
        : await signInWithEmail(form)
      onClose()
    } catch (e) {
      const msg =
        e.code === 'auth/user-not-found'      ? 'No account with this email' :
        e.code === 'auth/wrong-password'       ? 'Incorrect password' :
        e.code === 'auth/email-already-in-use' ? 'Email already registered' :
        e.code === 'auth/weak-password'        ? 'Password needs 6+ characters' :
        e.message
      setError(msg); setLoading(false)
    }
  }

  return (
    <div className="overlay">
      <div className="modal">
        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>📸</div>
          <h2>{mode === 'login' ? 'Welcome back!' : 'Join SnapNest'}</h2>
          <p className="modal-sub">
            {mode === 'login'
              ? 'Sign in to access your events from any device'
              : 'Create a free account — photos sync across all devices'}
          </p>
        </div>

        {/* Google */}
        <button
          className="btn btn-google"
          style={{ width: '100%', justifyContent: 'center', marginBottom: '0.75rem' }}
          onClick={handleGoogle}
          disabled={loading}
        >
          <GoogleIcon /> Continue with Google
        </button>
        <div className="form-divider">or with email</div>

        {mode === 'signup' && (
          <div className="form-group">
            <label>Full Name</label>
            <input value={form.name} onChange={set('name')} placeholder="Your name" />
          </div>
        )}
        <div className="form-group">
          <label>Email</label>
          <input type="email" value={form.email} onChange={set('email')} placeholder="you@example.com" />
        </div>
        <div className="form-group">
          <label>Password</label>
          <input
            type="password"
            value={form.password}
            onChange={set('password')}
            placeholder="••••••••"
            onKeyDown={e => e.key === 'Enter' && handleEmail()}
          />
        </div>
        {error && <p className="form-err">⚠ {error}</p>}

        <button
          className="btn btn-amber"
          style={{ width: '100%', marginTop: '0.5rem' }}
          onClick={handleEmail}
          disabled={loading}
        >
          {loading ? '◌ Please wait...' : mode === 'login' ? 'Sign In →' : 'Create Account →'}
        </button>
        <span className="form-link" onClick={() => { setMode(m => m === 'login' ? 'signup' : 'login'); setError('') }}>
          {mode === 'login' ? 'No account? Sign up free →' : 'Already have an account? Sign in'}
        </span>
      </div>
    </div>
  )
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.18 1.48-4.97 2.29-8.16 2.29-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
    </svg>
  )
}
