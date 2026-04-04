// postUtils.ts — pure display logic extracted from PostCard for testability
// Req: 5.2, 5.11, 5.12, 6.9-6.13

import type { Post, FlaggedRange } from '../types'

export interface ContentSegment {
  text: string
  flagged: boolean
  reason?: string
}

/**
 * Build content segments with flagged range metadata.
 * Author: flagged segments marked with flagged=true (wavy underline in UI)
 * Non-author on pending post: flagged text replaced with "[審議中]"
 *
 * Property 32: author sees wavy underlines — Req 5.11
 * Property 33: non-author sees redacted text — Req 5.12
 */
export function buildContentSegments(
  content: string,
  flaggedRanges: FlaggedRange[] | undefined,
  isAuthor: boolean,
): ContentSegment[] {
  if (!flaggedRanges || flaggedRanges.length === 0) {
    return [{ text: content, flagged: false }]
  }

  if (!isAuthor) {
    // Redact flagged portions for non-authors — Req: 5.12
    const sorted = [...flaggedRanges].sort((a, b) => b.startIndex - a.startIndex)
    let result = content
    for (const range of sorted) {
      result =
        result.substring(0, range.startIndex) +
        '[審議中]' +
        result.substring(range.endIndex)
    }
    return [{ text: result, flagged: false }]
  }

  // Author: split content into normal and flagged segments — Req: 5.11
  const sorted = [...flaggedRanges].sort((a, b) => a.startIndex - b.startIndex)
  const segments: ContentSegment[] = []
  let lastIdx = 0

  for (const range of sorted) {
    if (range.startIndex > lastIdx) {
      segments.push({ text: content.substring(lastIdx, range.startIndex), flagged: false })
    }
    segments.push({
      text: content.substring(range.startIndex, range.endIndex),
      flagged: true,
      reason: range.reason,
    })
    lastIdx = range.endIndex
  }

  if (lastIdx < content.length) {
    segments.push({ text: content.substring(lastIdx), flagged: false })
  }

  return segments
}

export type LocationDisplayMode =
  | 'none'            // no location — Req 6.12
  | 'municipality'    // municipality only — Req 6.9, 6.11
  | 'detailed'        // store name + map link — Req 6.10

export interface LocationDisplay {
  mode: LocationDisplayMode
  jisCode?: string
  storeName?: string
  hasMapLink: boolean  // Req 6.13
  latitude?: number
  longitude?: number
}

/**
 * Derive how location should be displayed based on post category + detail level
 * Property 24: personal concern shows municipality — Req 6.9
 * Property 25: social issue detailed shows store + map — Req 6.10
 * Property 26: social issue municipality shows municipality — Req 6.11
 * Property 27: no location shows indicator — Req 6.12
 * Property 28: map link only when lat/lon available — Req 6.13
 */
export function buildLocationDisplay(post: Post): LocationDisplay {
  const hasLocation = post.locationJisCode || post.locationDetailLevel

  if (!hasLocation) {
    return { mode: 'none', hasMapLink: false }
  }

  if (post.category === 'personal_concern') {
    // Req 6.9: municipality only
    return {
      mode: 'municipality',
      jisCode: post.locationJisCode,
      hasMapLink: false,
    }
  }

  if (post.locationDetailLevel === 'detailed') {
    // Req 6.10: store name + map link if lat/lon available
    return {
      mode: 'detailed',
      jisCode: post.locationJisCode,
      storeName: post.locationStoreName,
      hasMapLink: post.locationLatitude != null && post.locationLongitude != null, // Req 6.13
      latitude: post.locationLatitude,
      longitude: post.locationLongitude,
    }
  }

  // social_issue municipality level — Req 6.11
  return {
    mode: 'municipality',
    jisCode: post.locationJisCode,
    hasMapLink: false,
  }
}

/**
 * Returns whether the "under review" badge should be shown
 * Property 13: under review badge for pending posts — Req 5.2
 */
export function shouldShowUnderReviewBadge(post: Post): boolean {
  return post.moderationStatus === 'pending'
}
