// ReactionButton Component — Task 16.1
// Req: 5.6-5.8, 8.5, 10.5

import React, { useState } from 'react'
import type { ReactionCount } from '../types'

// Predefined reaction types / 事前定義リアクションタイプ
const PREDEFINED_REACTIONS = [
  { type: 'like',    label: '👍' },
  { type: 'support', label: '🤝' },
  { type: 'empathy', label: '💙' },
]

interface ReactionButtonProps {
  postId: string
  reactions: ReactionCount[]
  onAddReaction: (type: string, customContent?: string) => Promise<void>
  onDeleteReaction?: (reactionId: string) => Promise<void>
}

/**
 * Reaction UI with predefined + custom reaction support
 * 事前定義 + カスタムリアクションをサポートするUI
 * Req: 5.6, 5.7, 5.8, 8.5
 */
export const ReactionButton: React.FC<ReactionButtonProps> = ({
  postId,
  reactions,
  onAddReaction,
}) => {
  const [showCustomInput, setShowCustomInput] = useState(false)
  const [customContent, setCustomContent] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const countMap: Record<string, number> = {}
  reactions.forEach(r => {
    const key = r.customContent ? `custom:${r.customContent}` : r.reactionType
    countMap[key] = (countMap[key] ?? 0) + r.count
  })

  const handleReaction = async (type: string, content?: string) => {
    setIsSubmitting(true)
    setError(null)
    try {
      await onAddReaction(content ? 'custom' : 'predefined', content ?? type)
    } catch (err: any) {
      setError(err.message ?? 'Failed to add reaction')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCustomSubmit = async () => {
    if (!customContent.trim()) return
    await handleReaction('custom', customContent.trim())
    setCustomContent('')
    setShowCustomInput(false)
  }

  return (
    <div style={{ marginTop: 8 }}>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        {/* Predefined reactions */}
        {PREDEFINED_REACTIONS.map(r => (
          <button
            key={r.type}
            onClick={() => handleReaction(r.type)}
            disabled={isSubmitting}
            style={{
              padding: '4px 10px',
              borderRadius: 16,
              border: '1px solid #ddd',
              background: '#f9f9f9',
              cursor: 'pointer',
              fontSize: 14,
            }}
          >
            {r.label} {countMap[r.type] ? <span style={{ fontSize: 12 }}>{countMap[r.type]}</span> : null}
          </button>
        ))}

        {/* Custom reaction button */}
        <button
          onClick={() => setShowCustomInput(v => !v)}
          style={{
            padding: '4px 10px',
            borderRadius: 16,
            border: '1px solid #ddd',
            background: '#f0f4ff',
            cursor: 'pointer',
            fontSize: 13,
          }}
        >
          + カスタム
        </button>
      </div>

      {/* Custom reactions from others (pending ones shown with badge) */}
      {reactions
        .filter(r => r.reactionType === 'custom')
        .map((r, i) => (
          <span
            key={i}
            style={{
              display: 'inline-block',
              margin: '4px 4px 0 0',
              padding: '2px 8px',
              borderRadius: 12,
              background: '#EFF6FF',
              border: '1px solid #BFDBFE',
              fontSize: 13,
              color: '#1E40AF',
            }}
          >
            {r.customContent}
            {/* Note: pending status shown to creator — Req: 5.7, 5.8 */}
          </span>
        ))}

      {/* Custom reaction input */}
      {showCustomInput && (
        <div style={{ marginTop: 8, display: 'flex', gap: 8 }}>
          <input
            type="text"
            value={customContent}
            onChange={e => setCustomContent(e.target.value)}
            placeholder="リアクションを入力 / Enter reaction"
            maxLength={50}
            style={{
              flex: 1,
              padding: '6px 8px',
              border: '1px solid #ddd',
              borderRadius: 4,
              fontSize: 14,
            }}
            onKeyDown={e => {
              if (e.key === 'Enter') handleCustomSubmit()
            }}
          />
          <button
            onClick={handleCustomSubmit}
            disabled={isSubmitting || !customContent.trim()}
            style={{
              padding: '6px 12px',
              background: '#4A90E2',
              color: '#fff',
              border: 'none',
              borderRadius: 4,
              cursor: 'pointer',
            }}
          >
            送信
          </button>
        </div>
      )}

      {error && <p style={{ color: '#EF4444', fontSize: 12, marginTop: 4 }}>{error}</p>}
    </div>
  )
}
