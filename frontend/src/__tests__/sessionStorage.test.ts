// Property 3: Session Persistence Round-Trip (LocalStorage) — Req 2.2
// Property 4: Cookie Session Persistence Round-Trip — Req 2.3

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { saveSession, loadSession, clearSession } from '../utils/sessionStorage'

describe('Property 3: Session Persistence (LocalStorage)', () => {
  beforeEach(() => {
    localStorage.clear()
    // Remove cookie
    document.cookie = 'matter_reson_sid=; path=/; max-age=0'
    vi.restoreAllMocks()
  })

  it('saves and loads session via LocalStorage round-trip', () => {
    saveSession('test-session-id-123')
    expect(loadSession()).toBe('test-session-id-123')
  })

  it('clearSession removes from LocalStorage', () => {
    saveSession('test-session-id')
    clearSession()
    expect(loadSession()).toBeNull()
  })

  it('overwrites previous session on save', () => {
    saveSession('session-1')
    saveSession('session-2')
    expect(loadSession()).toBe('session-2')
  })
})

describe('Property 4: Cookie Session Persistence Round-Trip', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    localStorage.clear()
  })

  it('falls back to Cookie when LocalStorage throws', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('localStorage unavailable')
    })
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('localStorage unavailable')
    })

    saveSession('cookie-session-id')
    const loaded = loadSession()
    expect(loaded).toBe('cookie-session-id')
  })
})
