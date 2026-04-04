// Property 13: Under Review Badge Display — Req 5.2
// Property 24: Personal Concern Location Display — Req 6.9
// Property 25: Social Issue Detailed Location Display — Req 6.10
// Property 26: Social Issue Municipality Location Display — Req 6.11
// Property 27: No Location Indicator Display — Req 6.12
// Property 28: Map Link Conditional Display — Req 6.13
// Property 32: Wavy Underline Display for Post Author — Req 5.11
// Property 33: Flagged Content Hidden from Other Users — Req 5.12

import { describe, it, expect } from 'vitest'
import {
  buildContentSegments,
  buildLocationDisplay,
  shouldShowUnderReviewBadge,
} from '../utils/postUtils'
import type { Post, FlaggedRange } from '../types'

// ── helpers ──────────────────────────────────────────────

const basePost = (): Post => ({
  postId: 'p1',
  userId: 'author',
  content: 'Hello world test content',
  category: 'social_issue',
  moderationStatus: 'approved',
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt: '2024-01-01T00:00:00Z',
})

// ── Property 13 ──────────────────────────────────────────

describe('Property 13: Under Review Badge', () => {
  it('shows badge when moderationStatus is pending', () => {
    expect(shouldShowUnderReviewBadge({ ...basePost(), moderationStatus: 'pending' })).toBe(true)
  })

  it('does not show badge for approved posts', () => {
    expect(shouldShowUnderReviewBadge({ ...basePost(), moderationStatus: 'approved' })).toBe(false)
  })

  it('does not show badge for rejected posts', () => {
    expect(shouldShowUnderReviewBadge({ ...basePost(), moderationStatus: 'rejected' })).toBe(false)
  })
})

// ── Property 32 ──────────────────────────────────────────

describe('Property 32: Author sees flagged ranges with wavy underline', () => {
  const flaggedRanges: FlaggedRange[] = [
    { startIndex: 6, endIndex: 11, reason: 'inappropriate' },
  ]

  it('author gets segments where flagged portions are marked', () => {
    const segments = buildContentSegments('Hello world test content', flaggedRanges, true)
    const flaggedSegment = segments.find(s => s.flagged)
    expect(flaggedSegment).toBeDefined()
    expect(flaggedSegment?.text).toBe('world')
    expect(flaggedSegment?.reason).toBe('inappropriate')
  })

  it('non-flagged parts remain normal for author', () => {
    const segments = buildContentSegments('Hello world test content', flaggedRanges, true)
    const normalBefore = segments.find(s => !s.flagged && s.text.startsWith('Hello'))
    expect(normalBefore).toBeDefined()
  })
})

// ── Property 33 ──────────────────────────────────────────

describe('Property 33: Flagged content hidden from non-author', () => {
  const flaggedRanges: FlaggedRange[] = [
    { startIndex: 6, endIndex: 11, reason: 'inappropriate' },
  ]

  it('non-author sees [審議中] instead of flagged text', () => {
    const segments = buildContentSegments('Hello world test content', flaggedRanges, false)
    expect(segments).toHaveLength(1)
    expect(segments[0].text).toContain('[審議中]')
    expect(segments[0].text).not.toContain('world')
  })

  it('non-author output has no flagged segments', () => {
    const segments = buildContentSegments('Hello world', flaggedRanges, false)
    expect(segments.every(s => !s.flagged)).toBe(true)
  })

  it('content without flags is shown as-is to all', () => {
    const segments = buildContentSegments('Clean content', [], false)
    expect(segments[0].text).toBe('Clean content')
    expect(segments[0].flagged).toBe(false)
  })
})

// ── Property 24 ──────────────────────────────────────────

describe('Property 24: Personal Concern shows municipality-only', () => {
  it('returns municipality mode for personal_concern', () => {
    const post: Post = {
      ...basePost(),
      category: 'personal_concern',
      locationJisCode: '13101',
      locationDetailLevel: 'municipality',
    }
    const display = buildLocationDisplay(post)
    expect(display.mode).toBe('municipality')
    expect(display.hasMapLink).toBe(false)
    expect(display.jisCode).toBe('13101')
  })
})

// ── Property 25 ──────────────────────────────────────────

describe('Property 25: Social Issue detailed location shows store + map', () => {
  it('returns detailed mode with map link when lat/lon present', () => {
    const post: Post = {
      ...basePost(),
      category: 'social_issue',
      locationJisCode: '13101',
      locationDetailLevel: 'detailed',
      locationStoreName: 'Test Store',
      locationLatitude: 35.68,
      locationLongitude: 139.76,
    }
    const display = buildLocationDisplay(post)
    expect(display.mode).toBe('detailed')
    expect(display.storeName).toBe('Test Store')
    expect(display.hasMapLink).toBe(true) // Req 6.13
  })
})

// ── Property 26 ──────────────────────────────────────────

describe('Property 26: Social Issue municipality-level shows only municipality', () => {
  it('returns municipality mode without map link', () => {
    const post: Post = {
      ...basePost(),
      category: 'social_issue',
      locationJisCode: '13101',
      locationDetailLevel: 'municipality',
    }
    const display = buildLocationDisplay(post)
    expect(display.mode).toBe('municipality')
    expect(display.hasMapLink).toBe(false)
  })
})

// ── Property 27 ──────────────────────────────────────────

describe('Property 27: No location indicator when location is null', () => {
  it('returns mode=none when no location data', () => {
    const post: Post = { ...basePost() } // no location fields
    const display = buildLocationDisplay(post)
    expect(display.mode).toBe('none')
    expect(display.hasMapLink).toBe(false)
  })
})

// ── Property 28 ──────────────────────────────────────────

describe('Property 28: Map link only when lat/lon available', () => {
  it('no map link when lat/lon missing for detailed social_issue', () => {
    const post: Post = {
      ...basePost(),
      category: 'social_issue',
      locationJisCode: '13101',
      locationDetailLevel: 'detailed',
      locationStoreName: 'Test Store',
      // no locationLatitude / locationLongitude
    }
    const display = buildLocationDisplay(post)
    expect(display.hasMapLink).toBe(false)
  })

  it('has map link when lat/lon present', () => {
    const post: Post = {
      ...basePost(),
      category: 'social_issue',
      locationJisCode: '13101',
      locationDetailLevel: 'detailed',
      locationStoreName: 'Test Store',
      locationLatitude: 35.68,
      locationLongitude: 139.76,
    }
    const display = buildLocationDisplay(post)
    expect(display.hasMapLink).toBe(true)
  })
})
