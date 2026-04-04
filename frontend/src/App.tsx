// App.tsx — Task 17.4 Routing
// Req: All requirements (navigation infrastructure)

import React from 'react'
import { BrowserRouter, Routes, Route, Link, useLocation as useRouterLocation } from 'react-router-dom'
import { HomePage } from './pages/HomePage'
import { PostPage } from './pages/PostPage'
import { ProfilePage } from './pages/ProfilePage'
import { useAuth } from './hooks/useAuth'
import { useTheme } from './hooks/useTheme'

// Navigation bar
const Nav: React.FC = () => {
  const location = useRouterLocation()

  const linkStyle = (path: string): React.CSSProperties => ({
    padding: '8px 16px',
    textDecoration: 'none',
    color: location.pathname === path ? '#4A90E2' : '#333',
    fontWeight: location.pathname === path ? 'bold' : 'normal',
  })

  return (
    <nav
      style={{
        display: 'flex',
        justifyContent: 'center',
        gap: 8,
        borderBottom: '1px solid #eee',
        padding: '10px 0',
        background: '#fff',
        position: 'sticky',
        top: 0,
        zIndex: 100,
      }}
    >
      <Link to="/" style={linkStyle('/')}>🏠 ホーム</Link>
      <Link to="/post" style={linkStyle('/post')}>✏️ 投稿</Link>
      <Link to="/profile" style={linkStyle('/profile')}>👤 プロフィール</Link>
    </nav>
  )
}

export const App: React.FC = () => {
  const { user, session, isLoading, apiClient } = useAuth()
  const { theme, setTheme } = useTheme()

  if (isLoading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <p style={{ color: '#666' }}>読み込み中... / Loading...</p>
      </div>
    )
  }

  const currentUserId = user?.userId ?? ''
  const isGuest = user?.isGuest ?? true

  return (
    <BrowserRouter>
      <div
        style={{
          minHeight: '100vh',
          background: theme === 'dark' ? '#1A1A1A' : theme === 'universalChildren' ? '#FFF9E6' : '#FAFAFA',
          color: theme === 'dark' ? '#F5F5F5' : '#111111',
          fontFamily: theme === 'universalSenior' ? 'sans-serif' : 'inherit',
          fontSize: theme === 'universalSenior' ? 18 : 15,
        }}
      >
        <Nav />
        <Routes>
          <Route
            path="/"
            element={<HomePage apiClient={apiClient} currentUserId={currentUserId} />}
          />
          <Route
            path="/post"
            element={<PostPage apiClient={apiClient} />}
          />
          <Route
            path="/profile"
            element={
              <ProfilePage
                userId={currentUserId}
                isGuest={isGuest}
                currentTheme={theme}
                onThemeChange={setTheme}
                apiClient={apiClient}
              />
            }
          />
        </Routes>
      </div>
    </BrowserRouter>
  )
}
