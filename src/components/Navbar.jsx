// src/components/Navbar.jsx
import React from 'react'
import { logout } from '../services/firebase'

export function Navbar({ user, onShowAuth, onLogoClick }) {
  const handleLogout = async () => {
    await logout()
    onLogoClick()
  }

  return (
    <nav className="navbar">
      <div className="logo" onClick={onLogoClick}>
        <span className="logo-dot" />SnapNest
      </div>
      <div className="nav-right">
        {user ? (
          <>
            <div className="user-avatar">
              {(user.displayName || user.email || 'U')[0].toUpperCase()}
            </div>
            <span className="nav-username">
              {user.displayName || user.email}
            </span>
            <button className="btn btn-ghost btn-sm" onClick={handleLogout}>
              Sign Out
            </button>
          </>
        ) : (
          <>
            <button className="btn btn-ghost btn-sm" onClick={() => onShowAuth('login')}>
              Sign In
            </button>
            <button className="btn btn-amber btn-sm" onClick={() => onShowAuth('signup')}>
              Get Started
            </button>
          </>
        )}
      </div>
    </nav>
  )
}
