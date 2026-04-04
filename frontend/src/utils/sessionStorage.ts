// sessionStorage.ts — session persistence utilities
// Req: 2.2, 2.3
// Property 3: LocalStorage, Property 4: Cookie fallback

const SESSION_STORAGE_KEY = 'matter_reson_session'
const SESSION_COOKIE_NAME = 'matter_reson_sid'
const COOKIE_MAX_AGE = 7 * 24 * 3600 // 7 days in seconds

/**
 * Persist session ID — LocalStorage with Cookie fallback
 * Req: 2.2, 2.3
 */
export function saveSession(sessionId: string): void {
  try {
    localStorage.setItem(SESSION_STORAGE_KEY, sessionId)
  } catch {
    // LocalStorage unavailable — fall back to Cookie — Req: 2.3
    document.cookie = `${SESSION_COOKIE_NAME}=${encodeURIComponent(sessionId)}; path=/; SameSite=Strict; max-age=${COOKIE_MAX_AGE}`
  }
}

/**
 * Load session ID — LocalStorage first, then Cookie fallback
 */
export function loadSession(): string | null {
  try {
    return localStorage.getItem(SESSION_STORAGE_KEY)
  } catch {
    return parseCookie(SESSION_COOKIE_NAME)
  }
}

/**
 * Clear session from all storage mechanisms
 */
export function clearSession(): void {
  try {
    localStorage.removeItem(SESSION_STORAGE_KEY)
  } catch {
    // ignore
  }
  // Also clear cookie
  document.cookie = `${SESSION_COOKIE_NAME}=; path=/; max-age=0`
}

function parseCookie(name: string): string | null {
  const match = document.cookie.match(
    new RegExp('(?:^|;)\\s*' + name + '=([^;]+)'),
  )
  return match ? decodeURIComponent(match[1]) : null
}
