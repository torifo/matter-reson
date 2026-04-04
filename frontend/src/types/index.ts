// Shared TypeScript type definitions / 共通TypeScript型定義
// Mirrors the backend models

export type SecurityLevel = 'lv1' | 'lv2' | 'lv3'
export type ModerationStatus = 'pending' | 'approved' | 'rejected'
export type PostCategory = 'social_issue' | 'personal_concern'
export type LocationDetailLevel = 'municipality' | 'detailed'
export type ReactionType = 'predefined' | 'custom'

export interface User {
  userId: string
  uid: string
  securityLevel?: SecurityLevel
  isGuest: boolean
  createdAt: string
  lastLogin: string
}

export interface Session {
  sessionId: string
  userId: string
  expiresAt: string
  createdAt: string
}

export interface FlaggedRange {
  startIndex: number
  endIndex: number
  reason: string
}

export interface Post {
  postId: string
  userId: string
  content: string
  category: PostCategory
  locationJisCode?: string
  locationStoreName?: string
  locationLatitude?: number
  locationLongitude?: number
  locationDetailLevel?: LocationDetailLevel
  moderationStatus: ModerationStatus
  flaggedRanges?: FlaggedRange[]
  createdAt: string
  updatedAt: string
}

export interface Reaction {
  reactionId: string
  postId: string
  userId: string
  reactionType: ReactionType
  customContent?: string
  moderationStatus: ModerationStatus
  createdAt: string
}

export interface ReactionCount {
  reactionType: string
  customContent?: string
  count: number
}

export interface LocationInput {
  latitude: number
  longitude: number
  detailLevel: LocationDetailLevel
  storeName?: string
}

export interface ValidationError {
  field: string
  messageEn: string
  messageJa: string
}

export interface APIError {
  code: string
  message: string
}
