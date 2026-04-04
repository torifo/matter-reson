// API Client — Task 18.1
// Req: All requirements (API communication)

import type {
  User, Session, Post, ReactionCount, Reaction,
  LocationInput, ModerationStatus, PostCategory,
} from '../types'

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080'

// ============================================================
// APIError class / APIエラークラス
// ============================================================
export class APIError extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly statusCode: number,
  ) {
    super(message)
    this.name = 'APIError'
  }
}

// ============================================================
// Core fetch with retry logic / リトライロジック付きfetch
// ============================================================
interface FetchOptions extends RequestInit {
  sessionId?: string
  retries?: number
  retryDelay?: number // ms base delay (exponential backoff)
}

async function apiFetch<T>(path: string, options: FetchOptions = {}): Promise<T> {
  const { sessionId, retries = 2, retryDelay = 300, ...fetchOpts } = options

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(fetchOpts.headers as Record<string, string>),
  }
  if (sessionId) {
    headers['X-Session-ID'] = sessionId
  }

  let lastError: Error = new Error('Unknown error')

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const response = await fetch(`${API_BASE}${path}`, { ...fetchOpts, headers })

      if (!response.ok) {
        const body = await response.json().catch(() => ({}))
        throw new APIError(
          body.code ?? 'UNKNOWN',
          body.message ?? response.statusText,
          response.status,
        )
      }

      if (response.status === 204) return undefined as T
      return response.json() as Promise<T>
    } catch (err) {
      lastError = err as Error
      // Don't retry on client errors (4xx)
      if (err instanceof APIError && err.statusCode >= 400 && err.statusCode < 500) {
        throw err
      }
      if (attempt < retries) {
        await sleep(retryDelay * Math.pow(2, attempt))
      }
    }
  }

  throw lastError
}

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}

// ============================================================
// APIClient class / APIクライアントクラス
// ============================================================
export class APIClient {
  private sessionId: string | undefined

  constructor(sessionId?: string) {
    this.sessionId = sessionId
  }

  setSession(sessionId: string): void {
    this.sessionId = sessionId
  }

  private opts(extra?: FetchOptions): FetchOptions {
    return { sessionId: this.sessionId, ...extra }
  }

  // Auth endpoints / 認証エンドポイント

  async createGuestSession(): Promise<{ user: User; session: Session }> {
    return apiFetch('/api/v1/auth/guest', { method: 'POST', ...this.opts() })
  }

  async register(uid: string, password: string, securityLevel: string): Promise<{ user: User; session: Session }> {
    return apiFetch('/api/v1/auth/register', {
      method: 'POST',
      body: JSON.stringify({ uid, password, securityLevel }),
      ...this.opts(),
    })
  }

  async login(uid: string, password: string): Promise<{ user: User; session: Session }> {
    return apiFetch('/api/v1/auth/login', {
      method: 'POST',
      body: JSON.stringify({ uid, password }),
      ...this.opts(),
    })
  }

  async getSession(): Promise<{ userId: string; isGuest: boolean }> {
    return apiFetch('/api/v1/auth/session', this.opts())
  }

  // Post endpoints / 投稿エンドポイント

  async createPost(content: string, category: PostCategory, location?: LocationInput): Promise<Post> {
    return apiFetch('/api/v1/posts', {
      method: 'POST',
      body: JSON.stringify({ content, category, location }),
      ...this.opts(),
    })
  }

  async listPosts(filters?: { category?: PostCategory; jisCode?: string }): Promise<Post[]> {
    const params = new URLSearchParams()
    if (filters?.category) params.set('category', filters.category)
    if (filters?.jisCode) params.set('jisCode', filters.jisCode)
    const query = params.toString() ? `?${params}` : ''
    return apiFetch(`/api/v1/posts${query}`, this.opts())
  }

  async getPost(postId: string): Promise<Post> {
    return apiFetch(`/api/v1/posts/${postId}`, this.opts())
  }

  async updatePost(postId: string, content: string): Promise<Post> {
    return apiFetch(`/api/v1/posts/${postId}`, {
      method: 'PUT',
      body: JSON.stringify({ content }),
      ...this.opts(),
    })
  }

  async deletePost(postId: string): Promise<void> {
    return apiFetch(`/api/v1/posts/${postId}`, { method: 'DELETE', ...this.opts() })
  }

  // Reaction endpoints / リアクションエンドポイント

  async addReaction(postId: string, reactionType: string, customContent?: string): Promise<Reaction> {
    return apiFetch(`/api/v1/posts/${postId}/reactions`, {
      method: 'POST',
      body: JSON.stringify({ reactionType, customContent }),
      ...this.opts(),
    })
  }

  async listReactions(postId: string): Promise<ReactionCount[]> {
    return apiFetch(`/api/v1/posts/${postId}/reactions`, this.opts())
  }

  async deleteReaction(reactionId: string): Promise<void> {
    return apiFetch(`/api/v1/reactions/${reactionId}`, { method: 'DELETE', ...this.opts() })
  }

  // Moderation endpoints / モデレーションエンドポイント

  async getModerationStatus(postId: string): Promise<{ moderationStatus: ModerationStatus }> {
    return apiFetch(`/api/v1/moderation/status/${postId}`, this.opts())
  }

  // Location endpoints / 位置情報エンドポイント

  async convertCoordinates(latitude: number, longitude: number): Promise<{ jisCode: string }> {
    return apiFetch('/api/v1/location/convert', {
      method: 'POST',
      body: JSON.stringify({ latitude, longitude }),
      ...this.opts(),
    })
  }

  // Analytics endpoints / 分析エンドポイント

  async getAggregatedData(filters?: { jisCode?: string; category?: PostCategory; period?: string }) {
    const params = new URLSearchParams()
    if (filters?.jisCode) params.set('jisCode', filters.jisCode)
    if (filters?.category) params.set('category', filters.category)
    if (filters?.period) params.set('period', filters.period)
    const query = params.toString() ? `?${params}` : ''
    return apiFetch(`/api/v1/analytics/aggregated${query}`, this.opts())
  }

  // Ad impression logging — Req: 9.6 (no user identity sent)
  async logAdImpression(placement: string): Promise<void> {
    return apiFetch('/api/v1/ads/impression', {
      method: 'POST',
      body: JSON.stringify({ placement }),
      ...this.opts(),
    })
  }
}
