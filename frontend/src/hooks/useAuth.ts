// useAuth Hook — Task 12.1
// Req: 2.1-2.5, 3.1-3.6, 10.1, 10.2

import { useState, useCallback, useEffect } from 'react'
import { APIClient, APIError } from '../utils/apiClient'
import { saveSession, loadSession, clearSession } from '../utils/sessionStorage'
import type { User, Session, SecurityLevel } from '../types'

// ============================================================
// useAuth hook
// ============================================================
interface AuthState {
  user: User | null
  session: Session | null
  isLoading: boolean
  error: string | null
}

interface UseAuthReturn extends AuthState {
  register: (uid: string, password: string, securityLevel: SecurityLevel) => Promise<void>
  login: (uid: string, password: string) => Promise<void>
  logout: () => void
  apiClient: APIClient
}

export const useAuth = (): UseAuthReturn => {
  const [state, setState] = useState<AuthState>({
    user: null,
    session: null,
    isLoading: true,
    error: null,
  })

  const [apiClient] = useState(() => new APIClient())

  // On mount: restore or create guest session — Req: 2.1, 2.4
  useEffect(() => {
    const init = async () => {
      const savedSessionId = loadSession()

      if (savedSessionId) {
        apiClient.setSession(savedSessionId)
        try {
          // Validate existing session
          await apiClient.getSession()
          setState(prev => ({ ...prev, isLoading: false }))
          return
        } catch {
          // Session expired or invalid — clear and create new guest session
          clearSession()
        }
      }

      // Create new guest session
      try {
        const { user, session } = await apiClient.createGuestSession()
        apiClient.setSession(session.sessionId)
        saveSession(session.sessionId)
        setState({ user, session, isLoading: false, error: null })
      } catch (err) {
        setState({ user: null, session: null, isLoading: false, error: 'Failed to initialize session' })
      }
    }

    init()
  }, [])

  // Register — Req: 3.4, 3.5, 3.6
  const register = useCallback(async (uid: string, password: string, securityLevel: SecurityLevel) => {
    setState(prev => ({ ...prev, isLoading: true, error: null }))
    try {
      const { user, session } = await apiClient.register(uid, password, securityLevel)
      apiClient.setSession(session.sessionId)
      saveSession(session.sessionId)
      setState({ user, session, isLoading: false, error: null })
    } catch (err) {
      const message = err instanceof APIError ? err.message : 'Registration failed'
      setState(prev => ({ ...prev, isLoading: false, error: message }))
      throw err
    }
  }, [apiClient])

  // Login — Req: 2.1, 2.2
  const login = useCallback(async (uid: string, password: string) => {
    setState(prev => ({ ...prev, isLoading: true, error: null }))
    try {
      const { user, session } = await apiClient.login(uid, password)
      apiClient.setSession(session.sessionId)
      saveSession(session.sessionId)
      setState({ user, session, isLoading: false, error: null })
    } catch (err) {
      const message = err instanceof APIError ? err.message : 'Login failed'
      setState(prev => ({ ...prev, isLoading: false, error: message }))
      throw err
    }
  }, [apiClient])

  // Logout
  const logout = useCallback(() => {
    clearSession()
    apiClient.setSession('')
    setState({ user: null, session: null, isLoading: false, error: null })
  }, [apiClient])

  return { ...state, register, login, logout, apiClient }
}
