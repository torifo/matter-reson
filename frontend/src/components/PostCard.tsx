// PostCard Component — Task 15.2
// Req: 1.8, 1.9, 5.2, 5.11, 5.12, 6.9-6.13, 10.5

import React from 'react'
import type { Post, FlaggedRange } from '../types'

interface PostCardProps {
  post: Post
  currentUserId: string
}

// Category color hues — Req: 1.8, 1.9
const CATEGORY_COLORS: Record<string, string> = {
  social_issue: '#4A90E2',
  personal_concern: '#E27B4A',
}

const CATEGORY_LABELS: Record<string, { en: string; ja: string }> = {
  social_issue: { en: 'Social Issue', ja: '社会問題' },
  personal_concern: { en: 'Personal Concern', ja: '個人の悩み' },
}

/**
 * Render content with wavy underline on AI-flagged ranges (for post author)
 * or with redacted markers (for other users when post is under review)
 * Req: 5.11, 5.12
 */
function renderContent(
  content: string,
  flaggedRanges: FlaggedRange[] | undefined,
  isAuthor: boolean,
): React.ReactNode {
  if (!flaggedRanges || flaggedRanges.length === 0) {
    return <span>{content}</span>
  }

  if (!isAuthor) {
    // Redact flagged portions for non-authors — Req: 5.12
    let result = content
    const sorted = [...flaggedRanges].sort((a, b) => b.startIndex - a.startIndex)
    for (const range of sorted) {
      result = result.substring(0, range.startIndex) + '[審議中]' + result.substring(range.endIndex)
    }
    return <span>{result}</span>
  }

  // Author sees wavy underline on flagged portions — Req: 5.11
  const sorted = [...flaggedRanges].sort((a, b) => a.startIndex - b.startIndex)
  const segments: React.ReactNode[] = []
  let lastIdx = 0

  sorted.forEach((range, i) => {
    if (range.startIndex > lastIdx) {
      segments.push(<span key={`n-${i}`}>{content.substring(lastIdx, range.startIndex)}</span>)
    }
    segments.push(
      <span
        key={`f-${i}`}
        title={range.reason}
        style={{
          textDecoration: 'underline wavy red',
          backgroundColor: '#FEE2E2',
        }}
      >
        {content.substring(range.startIndex, range.endIndex)}
      </span>,
    )
    lastIdx = range.endIndex
  })

  if (lastIdx < content.length) {
    segments.push(<span key="tail">{content.substring(lastIdx)}</span>)
  }

  return <>{segments}</>
}

/**
 * Render location information based on category and detail level
 * Req: 6.9-6.13
 */
function renderLocation(post: Post): React.ReactNode {
  if (!post.locationJisCode && !post.locationDetailLevel) {
    // No location — Req: 6.12
    return <span style={{ color: '#999' }}>📍 場所なし / No location</span>
  }

  if (post.category === 'personal_concern') {
    // Municipality only — Req: 6.9
    return <span>📍 {post.locationJisCode ?? '—'}</span>
  }

  if (post.locationDetailLevel === 'municipality') {
    // Social issue, municipality-level — Req: 6.11
    return <span>📍 {post.locationJisCode ?? '—'}</span>
  }

  // Social issue, detailed — Req: 6.10, 6.13
  return (
    <span>
      📍 {post.locationStoreName ?? post.locationJisCode ?? '—'}
      {post.locationLatitude != null && post.locationLongitude != null && (
        <>
          {' '}
          <a
            href={`https://maps.google.com/?q=${post.locationLatitude},${post.locationLongitude}`}
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: '#4A90E2' }}
          >
            地図 / Map
          </a>
        </>
      )}
    </span>
  )
}

export const PostCard: React.FC<PostCardProps> = ({ post, currentUserId }) => {
  const isAuthor = post.userId === currentUserId
  const isPending = post.moderationStatus === 'pending'
  const categoryColor = CATEGORY_COLORS[post.category] ?? '#666'
  const categoryLabel = CATEGORY_LABELS[post.category]

  return (
    <div
      style={{
        padding: 16,
        borderRadius: 8,
        border: `1px solid ${categoryColor}44`,
        borderLeft: `4px solid ${categoryColor}`,
        background: '#fff',
        marginBottom: 12,
      }}
    >
      {/* Under review badge — Req: 5.2 */}
      {isPending && (
        <div style={{ marginBottom: 8 }}>
          <span
            style={{
              background: '#FEF3C7',
              color: '#92400E',
              fontSize: 12,
              fontWeight: 'bold',
              padding: '2px 8px',
              borderRadius: 12,
            }}
          >
            審査中 / Under Review
          </span>
        </div>
      )}

      {/* Post content with flagged range rendering */}
      <div style={{ marginBottom: 12, lineHeight: 1.6 }}>
        {renderContent(post.content, post.flaggedRanges, isAuthor)}
      </div>

      {/* Category label — Req: 1.8, 1.9 */}
      <div style={{ marginBottom: 8 }}>
        <span
          style={{
            fontSize: 12,
            color: categoryColor,
            fontWeight: 'bold',
            padding: '2px 8px',
            borderRadius: 12,
            border: `1px solid ${categoryColor}`,
          }}
        >
          {categoryLabel?.ja} / {categoryLabel?.en}
        </span>
      </div>

      {/* Location display — Req: 6.9-6.13 */}
      <div style={{ fontSize: 12, color: '#666' }}>
        {renderLocation(post)}
      </div>
    </div>
  )
}
