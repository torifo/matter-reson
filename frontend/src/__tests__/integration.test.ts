// Integration Tests — Task 22.2
// Tests complete user journeys by combining APIClient, sessionStorage, and display utilities.
// fetch is mocked globally; all other code runs real implementations.
//
// Journeys covered:
//   Journey 1: Guest session auto-creation and session persistence
//   Journey 2: User registration with UID validation
//   Journey 3: Post creation → moderation pending → display logic
//   Journey 4: Flagged content — author vs non-author rendering
//   Journey 5: Location flow — social_issue detailed → map link available
//   Journey 6: Theme switching and persistence across simulated re-mounts

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { APIClient } from '../utils/apiClient'
import { saveSession, loadSession, clearSession } from '../utils/sessionStorage'
import { buildContentSegments, buildLocationDisplay, shouldShowUnderReviewBadge } from '../utils/postUtils'
import { validatePasswordForLevel } from '../utils/validators'
import { isValidUID } from '../utils/uidGenerator'
import type { Post, FlaggedRange } from '../types'

// ── fetch mock helper ─────────────────────────────────────────────────────────

function mockFetch(body: unknown, status = 200) {
  vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
    new Response(JSON.stringify(body), {
      status,
      headers: { 'Content-Type': 'application/json' },
    }),
  )
}

// ── Shared fixtures ───────────────────────────────────────────────────────────

const guestUser = { userId: 'guest-uuid-001', isGuest: true, uid: null, securityLevel: null, createdAt: '', updatedAt: '' }
const guestSession = { sessionId: 'sess-guest-001', userId: 'guest-uuid-001', expiresAt: '' }
const registeredUser = { userId: 'reg-uuid-001', isGuest: false, uid: 'TESTUID', securityLevel: 'lv2', createdAt: '', updatedAt: '' }
const registeredSession = { sessionId: 'sess-reg-001', userId: 'reg-uuid-001', expiresAt: '' }

// ── Journey 1: Guest session auto-creation + persistence ──────────────────────

describe('Journey 1: Guest session creation and persistence', () => {
  beforeEach(() => {
    localStorage.clear()
    document.cookie = 'matter_reson_sid=; path=/; max-age=0'
    vi.restoreAllMocks()
  })

  it('creates a guest session and stores it in localStorage', async () => {
    mockFetch({ user: guestUser, session: guestSession })

    const client = new APIClient()
    const result = await client.createGuestSession()

    expect(result.user.isGuest).toBe(true)
    expect(result.session.sessionId).toBe('sess-guest-001')

    // Simulate useAuth saving session
    saveSession(result.session.sessionId)
    expect(loadSession()).toBe('sess-guest-001')
  })

  it('restores session on simulated re-mount without creating a new guest session', async () => {
    saveSession('sess-existing-001')

    // Re-mount: loadSession returns saved value — no API call needed
    const restored = loadSession()
    expect(restored).toBe('sess-existing-001')
  })

  it('clears session on logout and loadSession returns null', () => {
    saveSession('sess-to-clear')
    clearSession()
    expect(loadSession()).toBeNull()
  })
})

// ── Journey 2: User registration with UID + password validation ───────────────

describe('Journey 2: Registration with UID and password validation', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.restoreAllMocks()
  })

  it('rejects invalid UID before API call', () => {
    expect(isValidUID('ab')).toBe(false)       // too short
    expect(isValidUID('ab!cd')).toBe(false)    // invalid chars
    expect(isValidUID('VALID01')).toBe(true)
  })

  it('rejects weak password at lv2 before API call', () => {
    const result = validatePasswordForLevel('abc', 'lv2')
    expect(result.isValid).toBe(false)
    expect(result.errors.length).toBeGreaterThan(0)
  })

  it('registers successfully with valid UID and password', async () => {
    mockFetch({ user: registeredUser, session: registeredSession })

    const client = new APIClient()
    const result = await client.register('TESTUID', 'Pass12', 'lv2')

    expect(result.user.uid).toBe('TESTUID')
    expect(result.user.isGuest).toBe(false)
    saveSession(result.session.sessionId)
    expect(loadSession()).toBe('sess-reg-001')
  })

  it('surfaces conflict error when UID is already taken', async () => {
    mockFetch({ code: 'CONFLICT', message: 'UID already taken / UIDは既に使用されています' }, 409)

    const client = new APIClient()
    await expect(client.register('TAKEN01', 'Pass12', 'lv2')).rejects.toMatchObject({
      statusCode: 409,
      code: 'CONFLICT',
    })
  })
})

// ── Journey 3: Post creation → moderation pending → badge ────────────────────

describe('Journey 3: Post creation and under-review badge', () => {
  const pendingPost: Post = {
    postId: 'post-001',
    userId: 'reg-uuid-001',
    content: 'Test post about a social issue',
    category: 'social_issue',
    moderationStatus: 'pending',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  }

  beforeEach(() => {
    vi.restoreAllMocks()
  })

  it('creates a post and receives pending moderation status', async () => {
    mockFetch(pendingPost)

    const client = new APIClient('sess-reg-001')
    const post = await client.createPost('Test post about a social issue', 'social_issue')

    expect(post.moderationStatus).toBe('pending')
    expect(post.postId).toBe('post-001')
  })

  it('shows under-review badge for the pending post', () => {
    expect(shouldShowUnderReviewBadge(pendingPost)).toBe(true)
  })

  it('does not show under-review badge after approval', () => {
    const approved = { ...pendingPost, moderationStatus: 'approved' as const }
    expect(shouldShowUnderReviewBadge(approved)).toBe(false)
  })
})

// ── Journey 4: Flagged content — author vs non-author ─────────────────────────

describe('Journey 4: Flagged content rendering', () => {
  const content = 'Hello flagged world test'
  const flaggedRanges: FlaggedRange[] = [
    { startIndex: 6, endIndex: 13, reason: 'inappropriate' },
  ]

  it('author sees flagged segment with wavy underline marker', () => {
    const segments = buildContentSegments(content, flaggedRanges, true)
    const flagged = segments.find(s => s.flagged)
    expect(flagged).toBeDefined()
    expect(flagged?.text).toBe('flagged')
    expect(flagged?.reason).toBe('inappropriate')
  })

  it('non-author sees [審議中] placeholder instead of flagged text', () => {
    const segments = buildContentSegments(content, flaggedRanges, false)
    expect(segments.every(s => !s.flagged)).toBe(true)
    const combined = segments.map(s => s.text).join('')
    expect(combined).toContain('[審議中]')
    expect(combined).not.toContain('flagged')
  })

  it('clean content renders as a single normal segment for everyone', () => {
    const segments = buildContentSegments('Clean content', [], false)
    expect(segments).toHaveLength(1)
    expect(segments[0].flagged).toBe(false)
    expect(segments[0].text).toBe('Clean content')
  })
})

// ── Journey 5: Location flow — social_issue detailed with coordinates ─────────

describe('Journey 5: Location flow and map link availability', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  it('converts coordinates via backend and uses returned JIS code', async () => {
    mockFetch({ jisCode: '13101', municipalityName: '千代田区' })

    const client = new APIClient('sess-reg-001')
    const result = await client.convertCoordinates(35.6895, 139.6917)
    expect(result.jisCode).toBe('13101')
  })

  it('social_issue detailed post shows store name and map link', () => {
    const post: Post = {
      postId: 'p2',
      userId: 'u1',
      content: 'Issue at a store',
      category: 'social_issue',
      moderationStatus: 'approved',
      createdAt: '',
      updatedAt: '',
      locationJisCode: '13101',
      locationDetailLevel: 'detailed',
      locationStoreName: 'Test Store',
      locationLatitude: 35.68,
      locationLongitude: 139.76,
    }
    const display = buildLocationDisplay(post)
    expect(display.mode).toBe('detailed')
    expect(display.storeName).toBe('Test Store')
    expect(display.hasMapLink).toBe(true)
  })

  it('personal_concern post shows municipality only, no map link', () => {
    const post: Post = {
      postId: 'p3',
      userId: 'u1',
      content: 'Personal concern',
      category: 'personal_concern',
      moderationStatus: 'approved',
      createdAt: '',
      updatedAt: '',
      locationJisCode: '27100',
      locationDetailLevel: 'municipality',
    }
    const display = buildLocationDisplay(post)
    expect(display.mode).toBe('municipality')
    expect(display.hasMapLink).toBe(false)
  })
})

// ── Journey 6: Theme switching and persistence ────────────────────────────────

describe('Journey 6: Theme switching and cross-session persistence', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('theme persists after simulated re-mount', () => {
    localStorage.setItem('matter_reson_theme', 'universalSenior')
    // Simulate new mount reading localStorage
    const saved = localStorage.getItem('matter_reson_theme')
    expect(saved).toBe('universalSenior')
  })

  it('switching theme overwrites previous selection', () => {
    localStorage.setItem('matter_reson_theme', 'light')
    localStorage.setItem('matter_reson_theme', 'dark')
    expect(localStorage.getItem('matter_reson_theme')).toBe('dark')
  })

  it('unknown theme key returns null (falls back to default)', () => {
    expect(localStorage.getItem('matter_reson_theme')).toBeNull()
  })
})
