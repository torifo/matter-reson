// PostPage — Task 17.2
// Req: 5.1, 6.1, 6.4, 7.1

import React, { useState } from 'react'
import { LocationPicker } from '../components/LocationPicker'
import { useLocation } from '../hooks/useLocation'
import { usePosts } from '../hooks/usePosts'
import { validatePostContent } from '../utils/validators'
import type { APIClient } from '../utils/apiClient'
import type { PostCategory, LocationDetailLevel } from '../types'

interface PostPageProps {
  apiClient: APIClient
  onSuccess?: () => void
}

export const PostPage: React.FC<PostPageProps> = ({ apiClient, onSuccess }) => {
  const [content, setContent] = useState('')
  const [category, setCategory] = useState<PostCategory>('social_issue')
  const [locationData, setLocationData] = useState<{
    detailLevel: LocationDetailLevel
    storeName?: string
  } | null>(null)
  const [errors, setErrors] = useState<string[]>([])
  const [isSubmitting, setIsSubmitting] = useState(false)

  const { captureLocation, buildLocationInput, jisCode, isLoading: locationLoading, error: locationError } = useLocation(apiClient)
  const { createPost } = usePosts(apiClient)

  const handleSubmit = async () => {
    const validationErrors = validatePostContent(content)
    if (validationErrors.length > 0) {
      setErrors(validationErrors.map(e => e.messageJa))
      return
    }

    setErrors([])
    setIsSubmitting(true)
    try {
      const location = locationData
        ? buildLocationInput(category, locationData.detailLevel, locationData.storeName)
        : undefined

      await createPost(content, category, location)
      setContent('')
      setLocationData(null)
      onSuccess?.()
    } catch (err: any) {
      setErrors([err.message ?? '投稿に失敗しました'])
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div style={{ maxWidth: 640, margin: '0 auto', padding: '16px 12px' }}>
      <h2 style={{ fontSize: 20, marginBottom: 16 }}>投稿する / Create Post</h2>

      {/* Category selection */}
      <div style={{ marginBottom: 12 }}>
        <p style={{ fontWeight: 'bold', marginBottom: 8 }}>カテゴリ / Category</p>
        <div style={{ display: 'flex', gap: 8 }}>
          {(['social_issue', 'personal_concern'] as PostCategory[]).map(cat => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              style={{
                padding: '8px 16px',
                borderRadius: 8,
                border: category === cat ? '2px solid #4A90E2' : '1px solid #ddd',
                background: category === cat ? '#EFF6FF' : '#fff',
                fontWeight: category === cat ? 'bold' : 'normal',
                cursor: 'pointer',
              }}
            >
              {cat === 'social_issue' ? '社会問題' : '個人の悩み'}
            </button>
          ))}
        </div>
      </div>

      {/* Content input */}
      <div style={{ marginBottom: 12 }}>
        <textarea
          value={content}
          onChange={e => setContent(e.target.value)}
          placeholder="内容を入力 / Enter content"
          maxLength={1000}
          rows={5}
          style={{
            width: '100%',
            padding: 10,
            border: '1px solid #ddd',
            borderRadius: 8,
            fontSize: 15,
            resize: 'vertical',
            boxSizing: 'border-box',
          }}
        />
        <p style={{ fontSize: 12, color: '#999', textAlign: 'right' }}>
          {content.length} / 1000
        </p>
      </div>

      {/* Location picker */}
      <div style={{ marginBottom: 16 }}>
        <LocationPicker
          category={category}
          onLocationChange={setLocationData}
          onCaptureLocation={captureLocation}
          jisCode={jisCode}
          isLoading={locationLoading}
          error={locationError}
        />
      </div>

      {/* Validation errors */}
      {errors.map((e, i) => (
        <p key={i} style={{ color: '#EF4444', fontSize: 13, marginBottom: 4 }}>{e}</p>
      ))}

      <button
        onClick={handleSubmit}
        disabled={isSubmitting || content.trim().length === 0}
        style={{
          width: '100%',
          padding: '12px',
          background: '#4A90E2',
          color: '#fff',
          border: 'none',
          borderRadius: 8,
          fontSize: 16,
          fontWeight: 'bold',
          cursor: isSubmitting ? 'not-allowed' : 'pointer',
          opacity: isSubmitting ? 0.7 : 1,
        }}
      >
        {isSubmitting ? '投稿中...' : '投稿する / Post'}
      </button>
    </div>
  )
}
