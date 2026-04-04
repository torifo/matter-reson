// HomePage — Task 17.1
// Req: 2.5, 7.2

import React, { useEffect, useState } from 'react'
import { PostCard } from '../components/PostCard'
import { AdBanner } from '../components/AdBanner'
import { usePosts } from '../hooks/usePosts'
import type { APIClient } from '../utils/apiClient'
import type { PostCategory } from '../types'

interface HomePageProps {
  apiClient: APIClient
  currentUserId: string
}

export const HomePage: React.FC<HomePageProps> = ({ apiClient, currentUserId }) => {
  const { posts, isLoading, error, fetchPosts } = usePosts(apiClient)
  const [categoryFilter, setCategoryFilter] = useState<PostCategory | ''>('')

  useEffect(() => {
    fetchPosts(categoryFilter ? { category: categoryFilter } : undefined)
  }, [categoryFilter])

  return (
    <div style={{ maxWidth: 640, margin: '0 auto', padding: '16px 12px' }}>
      <h1 style={{ fontSize: 22, marginBottom: 16 }}>Matter-Reson</h1>

      {/* Category filter — Req: 7.2 */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        {(['', 'social_issue', 'personal_concern'] as const).map(cat => (
          <button
            key={cat}
            onClick={() => setCategoryFilter(cat)}
            style={{
              padding: '6px 14px',
              borderRadius: 16,
              border: '1px solid #ddd',
              background: categoryFilter === cat ? '#4A90E2' : '#fff',
              color: categoryFilter === cat ? '#fff' : '#333',
              cursor: 'pointer',
              fontSize: 13,
            }}
          >
            {cat === '' ? 'すべて / All' : cat === 'social_issue' ? '社会問題' : '個人の悩み'}
          </button>
        ))}
      </div>

      {isLoading && <p style={{ color: '#666' }}>読み込み中... / Loading...</p>}
      {error && <p style={{ color: '#EF4444' }}>{error}</p>}

      {/* Guest access without registration prompts — Req: 2.5 */}
      {!isLoading && posts.length === 0 && (
        <p style={{ color: '#999', textAlign: 'center', marginTop: 48 }}>
          投稿がありません / No posts yet
        </p>
      )}

      {/* Ad banner at top of feed — Req: 9.4 */}
      <AdBanner placement="feed_top" apiClient={apiClient} />

      {posts.map((post, i) => (
        <React.Fragment key={post.postId}>
          <PostCard post={post} currentUserId={currentUserId} />
          {/* Ad between every 5th post — Req: 9.4 */}
          {(i + 1) % 5 === 0 && <AdBanner placement="feed_between" apiClient={apiClient} />}
        </React.Fragment>
      ))}
    </div>
  )
}
