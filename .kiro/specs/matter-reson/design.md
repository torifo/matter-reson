# Design Document / 設計書

## Overview / 概要

Matter-Reson is an anonymous sharing platform built with React Native for Web + Tamagui on the frontend and Go + PostgreSQL on the backend. The platform enables users to share real-world facts ("Matter") and create resonance among community members while maintaining anonymity and ensuring content safety through AI-hybrid moderation.

Matter-Resonは、フロントエンドにReact Native for Web + Tamagui、バックエンドにGo + PostgreSQLを使用して構築された匿名共有プラットフォームです。このプラットフォームは、ユーザーが現実世界の事実（「Matter」）を共有し、匿名性を維持しながらAI-ハイブリッドモデレーションによってコンテンツの安全性を確保しつつ、コミュニティメンバー間で共鳴を生み出すことを可能にします。

### Key Design Principles / 主要な設計原則

1. **Guest-First Experience**: Users can access all core features without registration
   - **ゲスト優先体験**: ユーザーは登録なしですべてのコア機能にアクセス可能
2. **Universal Accessibility**: Four distinct themes supporting diverse user needs
   - **ユニバーサルアクセシビリティ**: 多様なユーザーニーズをサポートする4つの異なるテーマ
3. **Privacy by Design**: Location data granularity based on post category
   - **プライバシーバイデザイン**: 投稿カテゴリに基づく位置データの粒度
4. **Cross-Platform Ready**: Business logic separated for future React Native mobile port
   - **クロスプラットフォーム対応**: 将来のReact Nativeモバイル移植のためにビジネスロジックを分離
5. **Monetization Foundation**: Data structure designed for future analytics and revenue streams
   - **収益化基盤**: 将来の分析と収益源のために設計されたデータ構造

## Architecture / アーキテクチャ

### High-Level Architecture / ハイレベルアーキテクチャ

```mermaid
graph TB
    subgraph "Client Layer / クライアント層"
        Web[Web Browser<br/>Webブラウザ]
        Future[Future: Mobile App<br/>将来: モバイルアプリ]
    end
    
    subgraph "Frontend Layer / フロントエンド層"
        RNW[React Native for Web<br/>+ Tamagui]
        Hooks[Custom Hooks<br/>カスタムフック]
        Utils[Utility Functions<br/>ユーティリティ関数]
        Theme[Theme System<br/>テーマシステム]
    end
    
    subgraph "Backend Layer / バックエンド層"
        API[Go REST API<br/>Go RESTful API]
        Auth[Authentication Service<br/>認証サービス]
        Mod[Moderation Service<br/>モデレーションサービス]
        Loc[Location Service<br/>位置情報サービス]
    end
    
    subgraph "Data Layer / データ層"
        DB[(PostgreSQL<br/>Database)]
        Cache[Session Storage<br/>セッションストレージ]
    end
    
    subgraph "External Services / 外部サービス"
        AI[AI Moderation API<br/>AIモデレーションAPI]
        Geo[Geocoding Service<br/>ジオコーディングサービス]
    end
    
    Web --> RNW
    Future -.-> RNW
    RNW --> Hooks
    RNW --> Utils
    RNW --> Theme
    RNW --> API
    API --> Auth
    API --> Mod
    API --> Loc
    Auth --> DB
    Mod --> DB
    Mod --> AI
    Loc --> DB
    Loc --> Geo
    RNW --> Cache
    Auth --> Cache
```

### System Components / システムコンポーネント

#### Frontend Components / フロントエンドコンポーネント

1. **Theme System (Tamagui-based)**
   - Manages four distinct visual themes
   - Provides responsive design tokens
   - Supports real-time theme switching
   - **テーマシステム（Tamaguiベース）**
   - 4つの異なる視覚テーマを管理
   - レスポンシブデザイントークンを提供
   - リアルタイムテーマ切り替えをサポート

2. **Custom Hooks Layer**
   - `usePasswordPolicy`: Password validation logic
   - `useAuth`: Authentication state management
   - `useTheme`: Theme selection and persistence
   - `useLocation`: Location data handling
   - **カスタムフック層**
   - `usePasswordPolicy`: パスワード検証ロジック
   - `useAuth`: 認証状態管理
   - `useTheme`: テーマ選択と永続化
   - `useLocation`: 位置データ処理

3. **Utility Functions**
   - UID generation
   - Data validation
   - Format conversion
   - **ユーティリティ関数**
   - UID生成
   - データ検証
   - フォーマット変換

#### Backend Components / バックエンドコンポーネント

1. **Authentication Service**
   - Guest session management
   - User registration and login
   - Session persistence
   - **認証サービス**
   - ゲストセッション管理
   - ユーザー登録とログイン
   - セッション永続化

2. **Moderation Service**
   - Post content review queue
   - Custom tag/reaction review
   - AI moderation integration
   - **モデレーションサービス**
   - 投稿コンテンツレビューキュー
   - カスタムタグ/リアクションレビュー
   - AIモデレーション統合

3. **Location Service**
   - Coordinate to JIS code conversion
   - Address parsing
   - Location detail level management
   - **位置情報サービス**
   - 座標からJISコードへの変換
   - 住所解析
   - 位置詳細レベル管理

### Low-Level Architecture / ローレベルアーキテクチャ

```mermaid
graph TB
    subgraph "Frontend Structure / フロントエンド構造"
        direction TB
        App[App.tsx]
        Routes[Routes]
        
        subgraph "Pages / ページ"
            Home[HomePage]
            Post[PostPage]
            Profile[ProfilePage]
        end
        
        subgraph "Components / コンポーネント"
            PostCard[PostCard]
            ReactionButton[ReactionButton]
            ThemeSelector[ThemeSelector]
            LocationPicker[LocationPicker]
        end
        
        subgraph "Hooks / フック"
            useAuth[useAuth]
            usePasswordPolicy[usePasswordPolicy]
            useTheme[useTheme]
            useLocation[useLocation]
            usePosts[usePosts]
        end
        
        subgraph "Utils / ユーティリティ"
            uidGen[uidGenerator]
            validators[validators]
            formatters[formatters]
        end
        
        subgraph "Config / 設定"
            TamaguiConfig[tamagui.config.ts]
        end
    end
    
    App --> Routes
    Routes --> Home
    Routes --> Post
    Routes --> Profile
    Home --> PostCard
    Post --> LocationPicker
    PostCard --> ReactionButton
    Profile --> ThemeSelector
    
    PostCard --> usePosts
    ReactionButton --> usePosts
    ThemeSelector --> useTheme
    LocationPicker --> useLocation
    Home --> useAuth
    Post --> useAuth
    
    useAuth --> validators
    usePasswordPolicy --> validators
    useAuth --> uidGen
    
    useTheme --> TamaguiConfig
    ThemeSelector --> TamaguiConfig
```

## Components and Interfaces / コンポーネントとインターフェース

### Frontend Component Specifications / フロントエンドコンポーネント仕様

#### 1. Theme System Configuration / テーマシステム設定

**File**: `tamagui.config.ts`

```typescript
import { createTamagui, createTokens } from '@tamagui/core'

// Base tokens / 基本トークン
const tokens = createTokens({
  color: {
    // Standard themes / 標準テーマ
    lightBackground: '#FFFFFF',
    lightForeground: '#000000',
    darkBackground: '#1A1A1A',
    darkForeground: '#FFFFFF',
    
    // Post category colors / 投稿カテゴリ色
    socialIssueHue: '#4A90E2',      // Blue tone / 青系
    personalConcernHue: '#E27B4A',  // Orange tone / オレンジ系
    
    // Universal Senior high contrast / ユニバーサルシニア高コントラスト
    seniorBackground: '#FFFFFF',
    seniorForeground: '#000000',
    seniorAccent: '#0066CC',
    
    // Universal Children / ユニバーサル子供向け
    childrenBackground: '#FFF9E6',
    childrenForeground: '#2C3E50',
    childrenAccent: '#FF6B6B',
  },
  
  size: {
    // Standard sizes / 標準サイズ
    small: 12,
    medium: 16,
    large: 20,
    xlarge: 24,
    
    // Senior sizes (1.5x scaling) / シニアサイズ（1.5倍スケーリング）
    seniorSmall: 18,
    seniorMedium: 24,
    seniorLarge: 30,
    seniorXlarge: 36,
    
    // Tap targets / タップターゲット
    tapTarget: 44,
    seniorTapTarget: 48,
  },
  
  space: {
    // Standard spacing / 標準スペーシング
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    
    // Senior spacing / シニアスペーシング
    seniorXs: 6,
    seniorSm: 12,
    seniorMd: 24,
    seniorLg: 36,
    seniorXl: 48,
  },
})

// Theme definitions / テーマ定義
const themes = {
  light: {
    background: tokens.color.lightBackground,
    foreground: tokens.color.lightForeground,
    socialIssue: tokens.color.socialIssueHue,
    personalConcern: tokens.color.personalConcernHue,
  },
  
  dark: {
    background: tokens.color.darkBackground,
    foreground: tokens.color.darkForeground,
    socialIssue: tokens.color.socialIssueHue,
    personalConcern: tokens.color.personalConcernHue,
  },
  
  universalSenior: {
    background: tokens.color.seniorBackground,
    foreground: tokens.color.seniorForeground,
    accent: tokens.color.seniorAccent,
    socialIssue: tokens.color.socialIssueHue,
    personalConcern: tokens.color.personalConcernHue,
    // WCAG AAA contrast ratio: 7:1 minimum
  },
  
  universalChildren: {
    background: tokens.color.childrenBackground,
    foreground: tokens.color.childrenForeground,
    accent: tokens.color.childrenAccent,
    socialIssue: tokens.color.socialIssueHue,
    personalConcern: tokens.color.personalConcernHue,
  },
}

export const config = createTamagui({
  tokens,
  themes,
})

export type AppConfig = typeof config
```

#### 2. usePasswordPolicy Hook / usePasswordPolicyフック

**File**: `src/hooks/usePasswordPolicy.ts`

```typescript
import { useState, useCallback } from 'react'

export type SecurityLevel = 'lv1' | 'lv2' | 'lv3'

export interface PasswordValidation {
  isValid: boolean
  errors: string[]
  securityLevel: SecurityLevel
}

export interface UsePasswordPolicyReturn {
  validatePassword: (password: string, level: SecurityLevel) => PasswordValidation
  securityLevel: SecurityLevel
  setSecurityLevel: (level: SecurityLevel) => void
  getRequirements: (level: SecurityLevel) => string
}

/**
 * Custom hook for password policy validation
 * カスタムフックでパスワードポリシー検証
 * 
 * Platform-agnostic implementation for React Native Web and React Native
 * React Native WebとReact Nativeのプラットフォーム非依存実装
 */
export const usePasswordPolicy = (): UsePasswordPolicyReturn => {
  const [securityLevel, setSecurityLevel] = useState<SecurityLevel>('lv2')
  
  const validatePassword = useCallback(
    (password: string, level: SecurityLevel): PasswordValidation => {
      const errors: string[] = []
      
      switch (level) {
        case 'lv1':
          // Exactly 4 numeric digits / 正確に4桁の数字
          if (!/^\d{4}$/.test(password)) {
            errors.push('Password must be exactly 4 numeric digits')
            errors.push('パスワードは正確に4桁の数字である必要があります')
          }
          break
          
        case 'lv2':
          // Exactly 6 alphanumeric characters / 正確に6文字の英数字
          if (!/^[a-zA-Z0-9]{6}$/.test(password)) {
            errors.push('Password must be exactly 6 alphanumeric characters')
            errors.push('パスワードは正確に6文字の英数字である必要があります')
          }
          break
          
        case 'lv3':
          // At least 8 characters including symbols / 記号を含む少なくとも8文字
          if (password.length < 8) {
            errors.push('Password must be at least 8 characters')
            errors.push('パスワードは少なくとも8文字である必要があります')
          }
          if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
            errors.push('Password must include at least one symbol')
            errors.push('パスワードは少なくとも1つの記号を含む必要があります')
          }
          break
      }
      
      return {
        isValid: errors.length === 0,
        errors,
        securityLevel: level,
      }
    },
    []
  )
  
  const getRequirements = useCallback((level: SecurityLevel): string => {
    switch (level) {
      case 'lv1':
        return 'Exactly 4 numeric digits / 正確に4桁の数字'
      case 'lv2':
        return 'Exactly 6 alphanumeric characters / 正確に6文字の英数字'
      case 'lv3':
        return 'At least 8 characters including symbols / 記号を含む少なくとも8文字'
    }
  }, [])
  
  return {
    validatePassword,
    securityLevel,
    setSecurityLevel,
    getRequirements,
  }
}
```

#### 3. UID Generator Utility / UID生成ユーティリティ

**File**: `src/utils/uidGenerator.ts`

```typescript
/**
 * Generate a cryptographically secure random UID
 * 暗号学的に安全なランダムUIDを生成
 * 
 * Platform-agnostic implementation
 * プラットフォーム非依存実装
 */
export const generateUID = (): string => {
  // Use crypto.getRandomValues for secure random generation
  // 安全な乱数生成のためにcrypto.getRandomValuesを使用
  const array = new Uint8Array(16)
  
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(array)
  } else {
    // Fallback for environments without crypto
    // cryptoがない環境のフォールバック
    for (let i = 0; i < array.length; i++) {
      array[i] = Math.floor(Math.random() * 256)
    }
  }
  
  // Convert to base36 string (alphanumeric)
  // base36文字列（英数字）に変換
  return Array.from(array)
    .map(byte => byte.toString(36))
    .join('')
    .substring(0, 12)
    .toUpperCase()
}

/**
 * Validate UID format
 * UID形式を検証
 */
export const isValidUID = (uid: string): boolean => {
  // UID should be alphanumeric and between 6-20 characters
  // UIDは英数字で6-20文字である必要がある
  return /^[A-Z0-9]{6,20}$/.test(uid)
}
```

#### 4. PostCard Component with Wavy Underline / 波線付きPostCardコンポーネント

**File**: `src/components/PostCard.tsx`

```typescript
import React from 'react'
import { YStack, XStack, Text, styled } from 'tamagui'
import { Post, FlaggedRange } from '../types'

interface PostCardProps {
  post: Post
  currentUserId: string
}

// Styled component for wavy underline decoration
// 波線装飾用のスタイル付きコンポーネント
const WavyText = styled(Text, {
  textDecorationLine: 'underline',
  textDecorationStyle: 'wavy',
  textDecorationColor: '$red10',
  backgroundColor: '$red2',
})

/**
 * Render post content with wavy underlines for flagged portions
 * フラグが立てられた部分に波線を付けて投稿コンテンツをレンダリング
 */
const renderContentWithFlags = (
  content: string,
  flaggedRanges: FlaggedRange[] | undefined,
  isAuthor: boolean
): React.ReactNode => {
  // If no flagged ranges or not author, show content as-is or redacted
  // フラグ付き範囲がないか作成者でない場合、コンテンツをそのまままたは編集して表示
  if (!flaggedRanges || flaggedRanges.length === 0) {
    return <Text>{content}</Text>
  }
  
  if (!isAuthor) {
    // For non-authors, redact flagged portions
    // 作成者以外の場合、フラグが立てられた部分を編集
    let redactedContent = content
    const sortedRanges = [...flaggedRanges].sort((a, b) => b.startIndex - a.startIndex)
    
    for (const range of sortedRanges) {
      const before = redactedContent.substring(0, range.startIndex)
      const after = redactedContent.substring(range.endIndex)
      redactedContent = before + '[審議中]' + after
    }
    
    return <Text>{redactedContent}</Text>
  }
  
  // For authors, show wavy underlines on flagged portions
  // 作成者の場合、フラグが立てられた部分に波線を表示
  const sortedRanges = [...flaggedRanges].sort((a, b) => a.startIndex - b.startIndex)
  const segments: React.ReactNode[] = []
  let lastIndex = 0
  
  for (let i = 0; i < sortedRanges.length; i++) {
    const range = sortedRanges[i]
    
    // Add normal text before flagged range
    // フラグ付き範囲の前の通常テキストを追加
    if (range.startIndex > lastIndex) {
      segments.push(
        <Text key={`normal-${i}`}>
          {content.substring(lastIndex, range.startIndex)}
        </Text>
      )
    }
    
    // Add flagged text with wavy underline
    // 波線付きのフラグ付きテキストを追加
    segments.push(
      <WavyText key={`flagged-${i}`} title={range.reason}>
        {content.substring(range.startIndex, range.endIndex)}
      </WavyText>
    )
    
    lastIndex = range.endIndex
  }
  
  // Add remaining normal text
  // 残りの通常テキストを追加
  if (lastIndex < content.length) {
    segments.push(
      <Text key="normal-end">{content.substring(lastIndex)}</Text>
    )
  }
  
  return <Text>{segments}</Text>
}

export const PostCard: React.FC<PostCardProps> = ({ post, currentUserId }) => {
  const isAuthor = post.userId === currentUserId
  const isPending = post.moderationStatus === 'pending'
  const hasFlaggedContent = post.flaggedRanges && post.flaggedRanges.length > 0
  
  return (
    <YStack
      padding="$4"
      backgroundColor="$background"
      borderRadius="$4"
      borderWidth={1}
      borderColor="$borderColor"
      space="$2"
    >
      {/* Under review badge */}
      {isPending && (
        <XStack>
          <Text fontSize="$2" color="$orange10" fontWeight="bold">
            審査中 / Under Review
          </Text>
        </XStack>
      )}
      
      {/* Post content with wavy underlines for flagged portions */}
      {renderContentWithFlags(post.content, post.flaggedRanges, isAuthor)}
      
      {/* Category indicator */}
      <Text
        fontSize="$2"
        color={post.category === 'social_issue' ? '$socialIssue' : '$personalConcern'}
      >
        {post.category === 'social_issue' ? '社会問題' : '個人の悩み'}
      </Text>
      
      {/* Location display logic would go here */}
    </YStack>
  )
}
```

### Backend API Specifications / バックエンドAPI仕様

#### API Endpoints / APIエンドポイント

```
POST   /api/v1/auth/guest              - Create guest session / ゲストセッション作成
POST   /api/v1/auth/register           - Register user account / ユーザーアカウント登録
POST   /api/v1/auth/login              - User login / ユーザーログイン
GET    /api/v1/auth/session            - Get current session / 現在のセッション取得

POST   /api/v1/posts                   - Create post / 投稿作成
GET    /api/v1/posts                   - List posts / 投稿一覧
GET    /api/v1/posts/:id               - Get post detail / 投稿詳細取得
PUT    /api/v1/posts/:id               - Update post / 投稿更新
DELETE /api/v1/posts/:id               - Delete post / 投稿削除

POST   /api/v1/posts/:id/reactions     - Add reaction / リアクション追加
GET    /api/v1/posts/:id/reactions     - List reactions / リアクション一覧
DELETE /api/v1/reactions/:id           - Delete reaction / リアクション削除

POST   /api/v1/moderation/queue        - Submit for moderation / モデレーション送信
GET    /api/v1/moderation/status/:id   - Check moderation status / モデレーション状態確認

POST   /api/v1/location/convert        - Convert coordinates to JIS code / 座標をJISコードに変換
GET    /api/v1/location/municipality/:jis - Get municipality info / 市区町村情報取得

GET    /api/v1/analytics/aggregated    - Get aggregated data / 集約データ取得
```

#### Request/Response Examples / リクエスト/レスポンス例

**Create Post / 投稿作成**

```json
// Request
POST /api/v1/posts
{
  "content": "Example post content",
  "category": "social_issue",
  "location": {
    "latitude": 35.6812,
    "longitude": 139.7671,
    "detailLevel": "detailed",
    "storeName": "Example Store"
  }
}

// Response
{
  "postId": "550e8400-e29b-41d4-a716-446655440000",
  "userId": "USER123ABC",
  "content": "Example post content",
  "category": "social_issue",
  "location": {
    "jisCode": "13101",
    "storeName": "Example Store",
    "latitude": 35.6812,
    "longitude": 139.7671,
    "detailLevel": "detailed"
  },
  "moderationStatus": "pending",
  "createdAt": "2024-01-15T10:30:00Z",
  "updatedAt": "2024-01-15T10:30:00Z"
}
```

**Add Reaction / リアクション追加**

```json
// Request
POST /api/v1/posts/550e8400-e29b-41d4-a716-446655440000/reactions
{
  "reactionType": "custom",
  "customContent": "共感します"
}

// Response
{
  "reactionId": "660e8400-e29b-41d4-a716-446655440001",
  "postId": "550e8400-e29b-41d4-a716-446655440000",
  "userId": "USER123ABC",
  "reactionType": "custom",
  "customContent": "共感します",
  "moderationStatus": "pending",
  "createdAt": "2024-01-15T10:35:00Z"
}
```

## Data Models / データモデル

### Database Schema / データベーススキーマ

```mermaid
erDiagram
    USERS ||--o{ POSTS : creates
    USERS ||--o{ REACTIONS : creates
    POSTS ||--o{ REACTIONS : receives
    POSTS ||--o{ TAGS : has
    
    USERS {
        varchar user_id PK
        varchar uid UK "Unique user identifier"
        varchar password_hash
        varchar security_level "lv1, lv2, or lv3"
        boolean is_guest
        timestamp created_at
        timestamp last_login
    }
    
    POSTS {
        uuid post_id PK
        varchar user_id FK
        text content
        varchar category "social_issue or personal_concern"
        varchar location_jis_code "Nullable"
        varchar location_store_name "Nullable"
        decimal location_latitude "Nullable"
        decimal location_longitude "Nullable"
        varchar location_detail_level "Nullable"
        varchar moderation_status "pending, approved, rejected"
        timestamp created_at
        timestamp updated_at
    }
    
    REACTIONS {
        uuid reaction_id PK
        uuid post_id FK
        varchar user_id FK
        varchar reaction_type "predefined or custom"
        text custom_reaction_content "Nullable"
        varchar moderation_status "pending, approved, rejected"
        timestamp created_at
    }
    
    TAGS {
        uuid tag_id PK
        varchar tag_name UK
        varchar tag_type "system or custom"
        varchar moderation_status "pending, approved, rejected"
        varchar created_by_user_id FK "Nullable for system tags"
        timestamp created_at
    }
    
    POST_TAGS {
        uuid post_id FK
        uuid tag_id FK
        timestamp created_at
    }
    
    SESSIONS {
        varchar session_id PK
        varchar user_id FK
        json session_data
        timestamp expires_at
        timestamp created_at
    }
```

### PostgreSQL Schema Definition / PostgreSQLスキーマ定義

```sql
-- Users table / ユーザーテーブル
CREATE TABLE users (
    user_id VARCHAR(255) PRIMARY KEY,
    uid VARCHAR(20) UNIQUE NOT NULL,
    password_hash VARCHAR(255),
    security_level VARCHAR(10) CHECK (security_level IN ('lv1', 'lv2', 'lv3')),
    is_guest BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_uid ON users(uid);
CREATE INDEX idx_users_is_guest ON users(is_guest);

-- Posts table / 投稿テーブル
CREATE TABLE posts (
    post_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id VARCHAR(255) NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    category VARCHAR(50) NOT NULL CHECK (category IN ('social_issue', 'personal_concern')),
    location_jis_code VARCHAR(5), -- 5-digit zero-padded format for Project B integration
    location_store_name VARCHAR(255),
    location_latitude DECIMAL(10, 8),
    location_longitude DECIMAL(11, 8),
    location_detail_level VARCHAR(20) CHECK (location_detail_level IN ('municipality', 'detailed')),
    moderation_status VARCHAR(20) DEFAULT 'pending' CHECK (moderation_status IN ('pending', 'approved', 'rejected')),
    flagged_ranges JSONB, -- Array of {startIndex, endIndex, reason} for AI-flagged content
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Constraint: personal_concern posts cannot have detailed location
    -- 制約: personal_concern投稿は詳細な位置情報を持てない
    CONSTRAINT check_personal_concern_location 
        CHECK (
            category != 'personal_concern' OR 
            (location_store_name IS NULL AND location_latitude IS NULL AND location_longitude IS NULL)
        )
);

CREATE INDEX idx_posts_user_id ON posts(user_id);
CREATE INDEX idx_posts_category ON posts(category);
CREATE INDEX idx_posts_location_jis_code ON posts(location_jis_code);
CREATE INDEX idx_posts_created_at ON posts(created_at);
CREATE INDEX idx_posts_moderation_status ON posts(moderation_status);

-- Reactions table / リアクションテーブル
CREATE TABLE reactions (
    reaction_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id UUID NOT NULL REFERENCES posts(post_id) ON DELETE CASCADE,
    user_id VARCHAR(255) NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    reaction_type VARCHAR(50) NOT NULL CHECK (reaction_type IN ('predefined', 'custom')),
    custom_reaction_content TEXT,
    moderation_status VARCHAR(20) DEFAULT 'pending' CHECK (moderation_status IN ('pending', 'approved', 'rejected')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Constraint: custom reactions must have content
    -- 制約: カスタムリアクションはコンテンツが必要
    CONSTRAINT check_custom_reaction_content 
        CHECK (
            reaction_type != 'custom' OR 
            custom_reaction_content IS NOT NULL
        )
);

CREATE INDEX idx_reactions_post_id ON reactions(post_id);
CREATE INDEX idx_reactions_user_id ON reactions(user_id);
CREATE INDEX idx_reactions_reaction_type ON reactions(reaction_type);
CREATE INDEX idx_reactions_moderation_status ON reactions(moderation_status);

-- Unique constraint for guest users to prevent reaction spam
-- ゲストユーザーのリアクションスパムを防ぐための一意制約
CREATE UNIQUE INDEX idx_reactions_guest_unique 
    ON reactions(post_id, user_id, reaction_type) 
    WHERE user_id IN (SELECT user_id FROM users WHERE is_guest = true);

-- Tags table / タグテーブル
CREATE TABLE tags (
    tag_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tag_name VARCHAR(100) UNIQUE NOT NULL,
    tag_type VARCHAR(20) NOT NULL CHECK (tag_type IN ('system', 'custom')),
    moderation_status VARCHAR(20) DEFAULT 'approved' CHECK (moderation_status IN ('pending', 'approved', 'rejected')),
    created_by_user_id VARCHAR(255) REFERENCES users(user_id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_tags_tag_name ON tags(tag_name);
CREATE INDEX idx_tags_tag_type ON tags(tag_type);
CREATE INDEX idx_tags_moderation_status ON tags(moderation_status);

-- Post-Tags junction table / 投稿-タグ中間テーブル
CREATE TABLE post_tags (
    post_id UUID NOT NULL REFERENCES posts(post_id) ON DELETE CASCADE,
    tag_id UUID NOT NULL REFERENCES tags(tag_id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (post_id, tag_id)
);

CREATE INDEX idx_post_tags_post_id ON post_tags(post_id);
CREATE INDEX idx_post_tags_tag_id ON post_tags(tag_id);

-- Sessions table / セッションテーブル
CREATE TABLE sessions (
    session_id VARCHAR(255) PRIMARY KEY,
    user_id VARCHAR(255) NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    session_data JSONB,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_sessions_user_id ON sessions(user_id);
CREATE INDEX idx_sessions_expires_at ON sessions(expires_at);

-- Trigger to update updated_at on posts
-- 投稿のupdated_atを更新するトリガー
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_posts_updated_at BEFORE UPDATE ON posts
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
```

### Data Model Interfaces / データモデルインターフェース

**TypeScript Type Definitions / TypeScript型定義**

```typescript
// User types / ユーザー型
export interface User {
  userId: string
  uid: string
  passwordHash?: string
  securityLevel: 'lv1' | 'lv2' | 'lv3'
  isGuest: boolean
  createdAt: Date
  lastLogin: Date
}

// Post types / 投稿型
export type PostCategory = 'social_issue' | 'personal_concern'
export type ModerationStatus = 'pending' | 'approved' | 'rejected'
export type LocationDetailLevel = 'municipality' | 'detailed'

export interface Location {
  jisCode?: string
  storeName?: string
  latitude?: number
  longitude?: number
  detailLevel?: LocationDetailLevel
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
  location?: Location
  moderationStatus: ModerationStatus
  flaggedRanges?: FlaggedRange[] // Ranges of content flagged during AI review
  createdAt: Date
  updatedAt: Date
}

// Reaction types / リアクション型
export type ReactionType = 'predefined' | 'custom'

export interface Reaction {
  reactionId: string
  postId: string
  userId: string
  reactionType: ReactionType
  customContent?: string
  moderationStatus: ModerationStatus
  createdAt: Date
}

// Tag types / タグ型
export type TagType = 'system' | 'custom'

export interface Tag {
  tagId: string
  tagName: string
  tagType: TagType
  moderationStatus: ModerationStatus
  createdByUserId?: string
  createdAt: Date
}

// Session types / セッション型
export interface Session {
  sessionId: string
  userId: string
  sessionData: Record<string, any>
  expiresAt: Date
  createdAt: Date
}
```


### Go Backend Type Definitions / Goバックエンド型定義

```go
package models

import (
    "time"
    "github.com/google/uuid"
)

// User represents a platform user
// ユーザーはプラットフォームユーザーを表す
type User struct {
    UserID        string    `json:"userId" db:"user_id"`
    UID           string    `json:"uid" db:"uid"`
    PasswordHash  string    `json:"-" db:"password_hash"`
    SecurityLevel string    `json:"securityLevel" db:"security_level"`
    IsGuest       bool      `json:"isGuest" db:"is_guest"`
    CreatedAt     time.Time `json:"createdAt" db:"created_at"`
    LastLogin     time.Time `json:"lastLogin" db:"last_login"`
}

// Post represents a user post
// 投稿はユーザー投稿を表す
type Post struct {
    PostID              uuid.UUID  `json:"postId" db:"post_id"`
    UserID              string     `json:"userId" db:"user_id"`
    Content             string     `json:"content" db:"content"`
    Category            string     `json:"category" db:"category"`
    LocationJISCode     *string    `json:"locationJisCode,omitempty" db:"location_jis_code"`
    LocationStoreName   *string    `json:"locationStoreName,omitempty" db:"location_store_name"`
    LocationLatitude    *float64   `json:"locationLatitude,omitempty" db:"location_latitude"`
    LocationLongitude   *float64   `json:"locationLongitude,omitempty" db:"location_longitude"`
    LocationDetailLevel *string    `json:"locationDetailLevel,omitempty" db:"location_detail_level"`
    ModerationStatus    string     `json:"moderationStatus" db:"moderation_status"`
    FlaggedRanges       []FlaggedRange `json:"flaggedRanges,omitempty" db:"flagged_ranges"` // JSONB field for flagged content ranges
    CreatedAt           time.Time  `json:"createdAt" db:"created_at"`
    UpdatedAt           time.Time  `json:"updatedAt" db:"updated_at"`
}

// FlaggedRange represents a range of text flagged during moderation
// FlaggedRangeはモデレーション中にフラグが立てられたテキストの範囲を表す
type FlaggedRange struct {
    StartIndex int    `json:"startIndex"`
    EndIndex   int    `json:"endIndex"`
    Reason     string `json:"reason"`
}

// Reaction represents a user reaction to a post
// リアクションは投稿に対するユーザーリアクションを表す
type Reaction struct {
    ReactionID      uuid.UUID  `json:"reactionId" db:"reaction_id"`
    PostID          uuid.UUID  `json:"postId" db:"post_id"`
    UserID          string     `json:"userId" db:"user_id"`
    ReactionType    string     `json:"reactionType" db:"reaction_type"`
    CustomContent   *string    `json:"customContent,omitempty" db:"custom_reaction_content"`
    ModerationStatus string    `json:"moderationStatus" db:"moderation_status"`
    CreatedAt       time.Time  `json:"createdAt" db:"created_at"`
}

// Tag represents a post tag
// タグは投稿タグを表す
type Tag struct {
    TagID            uuid.UUID  `json:"tagId" db:"tag_id"`
    TagName          string     `json:"tagName" db:"tag_name"`
    TagType          string     `json:"tagType" db:"tag_type"`
    ModerationStatus string     `json:"moderationStatus" db:"moderation_status"`
    CreatedByUserID  *string    `json:"createdByUserId,omitempty" db:"created_by_user_id"`
    CreatedAt        time.Time  `json:"createdAt" db:"created_at"`
}

// Session represents a user session
// セッションはユーザーセッションを表す
type Session struct {
    SessionID   string                 `json:"sessionId" db:"session_id"`
    UserID      string                 `json:"userId" db:"user_id"`
    SessionData map[string]interface{} `json:"sessionData" db:"session_data"`
    ExpiresAt   time.Time              `json:"expiresAt" db:"expires_at"`
    CreatedAt   time.Time              `json:"createdAt" db:"created_at"`
}
```

## Service Layer Design / サービス層設計

### Location Service Implementation / 位置情報サービス実装

```go
package services

import (
    "context"
    "errors"
    "fmt"
)

// LocationService handles location data conversion
// LocationServiceは位置データ変換を処理する
type LocationService struct {
    geocodingClient GeocodingClient
    logger          Logger
}

// GeocodingClient interface for external geocoding service
// 外部ジオコーディングサービスのインターフェース
type GeocodingClient interface {
    CoordinatesToAddress(ctx context.Context, lat, lon float64) (*Address, error)
}

// Address represents a geocoded address
// Addressはジオコード化された住所を表す
type Address struct {
    JISCode        string
    Prefecture     string
    Municipality   string
    StreetAddress  string
}

// ConvertToJISCode converts coordinates to JIS municipality code
// ConvertToJISCodeは座標をJIS市区町村コードに変換する
func (s *LocationService) ConvertToJISCode(ctx context.Context, lat, lon float64) (string, error) {
    // Call external geocoding service
    // 外部ジオコーディングサービスを呼び出す
    address, err := s.geocodingClient.CoordinatesToAddress(ctx, lat, lon)
    if err != nil {
        s.logger.Error("Failed to geocode coordinates", "error", err)
        
        // Attempt fallback methods
        // フォールバック方法を試みる
        jisCode, fallbackErr := s.fallbackJISCodeLookup(ctx, lat, lon)
        if fallbackErr != nil {
            s.logger.Error("Fallback JIS code lookup failed", "error", fallbackErr)
            return "", errors.New("failed to convert coordinates to JIS code")
        }
        
        return jisCode, nil
    }
    
    return address.JISCode, nil
}

// fallbackJISCodeLookup attempts alternative methods to determine JIS code
// fallbackJISCodeLookupはJISコードを決定する代替方法を試みる
func (s *LocationService) fallbackJISCodeLookup(ctx context.Context, lat, lon float64) (string, error) {
    // Implementation would include:
    // 実装には以下が含まれる:
    // 1. Local JIS code boundary database lookup
    //    ローカルJISコード境界データベース検索
    // 2. Reverse geocoding with alternative providers
    //    代替プロバイダーでの逆ジオコーディング
    // 3. Approximate JIS code based on coordinate ranges
    //    座標範囲に基づく近似JISコード
    
    return "", errors.New("fallback not implemented")
}

// ValidateLocationData validates location data based on post category
// ValidateLocationDataは投稿カテゴリに基づいて位置データを検証する
func (s *LocationService) ValidateLocationData(
    category string,
    jisCode *string,
    storeName *string,
    lat, lon *float64,
    detailLevel *string,
) error {
    // Personal concern posts cannot have detailed location
    // 個人の悩み投稿は詳細な位置情報を持てない
    if category == "personal_concern" {
        if storeName != nil || lat != nil || lon != nil {
            return errors.New("personal concern posts cannot include detailed location data")
        }
    }
    
    // If location is provided, JIS code is required
    // 位置情報が提供される場合、JISコードが必要
    if (storeName != nil || lat != nil || lon != nil || detailLevel != nil) && jisCode == nil {
        return errors.New("JIS code is required when location data is provided")
    }
    
    // Detailed location requires all fields
    // 詳細な位置情報はすべてのフィールドが必要
    if detailLevel != nil && *detailLevel == "detailed" {
        if storeName == nil || lat == nil || lon == nil {
            return errors.New("detailed location requires store name and coordinates")
        }
    }
    
    return nil
}
```

### Moderation Service Implementation / モデレーションサービス実装

```go
package services

import (
    "context"
    "time"
)

// ModerationService handles content moderation
// ModerationServiceはコンテンツモデレーションを処理する
type ModerationService struct {
    aiClient AIClient
    db       Database
    logger   Logger
}

// AIClient interface for AI moderation service
// AIモデレーションサービスのインターフェース
type AIClient interface {
    ModerateContent(ctx context.Context, content string) (*ModerationResult, error)
}

// ModerationResult represents AI moderation output
// ModerationResultはAIモデレーション出力を表す
type ModerationResult struct {
    IsApproved bool
    Confidence float64
    Reason     string
    FlaggedRanges []FlaggedRange // Ranges of inappropriate content
}

// FlaggedRange represents a range of text flagged as inappropriate
// FlaggedRangeは不適切としてフラグが立てられたテキストの範囲を表す
type FlaggedRange struct {
    StartIndex int    `json:"startIndex"`
    EndIndex   int    `json:"endIndex"`
    Reason     string `json:"reason"`
}

// QueuePostForModeration queues a post for AI moderation
// QueuePostForModerationは投稿をAIモデレーションのキューに入れる
func (s *ModerationService) QueuePostForModeration(ctx context.Context, postID string) error {
    // Post is already published with "pending" status
    // 投稿は既に"pending"ステータスで公開されている
    
    // Queue for async AI moderation
    // 非同期AIモデレーションのキューに入れる
    go s.moderatePostAsync(postID)
    
    return nil
}

// moderatePostAsync performs asynchronous post moderation
// moderatePostAsyncは非同期投稿モデレーションを実行する
func (s *ModerationService) moderatePostAsync(postID string) {
    ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
    defer cancel()
    
    // Fetch post content
    // 投稿コンテンツを取得
    post, err := s.db.GetPost(ctx, postID)
    if err != nil {
        s.logger.Error("Failed to fetch post for moderation", "postID", postID, "error", err)
        return
    }
    
    // Call AI moderation
    // AIモデレーションを呼び出す
    result, err := s.aiClient.ModerateContent(ctx, post.Content)
    if err != nil {
        s.logger.Error("AI moderation failed", "postID", postID, "error", err)
        return
    }
    
    // Update moderation status
    // モデレーションステータスを更新
    status := "rejected"
    if result.IsApproved {
        status = "approved"
    }
    
    err = s.db.UpdatePostModerationStatus(ctx, postID, status)
    if err != nil {
        s.logger.Error("Failed to update moderation status", "postID", postID, "error", err)
        return
    }
    
    s.logger.Info("Post moderation completed", "postID", postID, "status", status)
}

// QueueCustomReactionForModeration queues a custom reaction for moderation
// QueueCustomReactionForModerationはカスタムリアクションをモデレーションのキューに入れる
func (s *ModerationService) QueueCustomReactionForModeration(ctx context.Context, reactionID string) error {
    go s.moderateReactionAsync(reactionID)
    return nil
}

// moderateReactionAsync performs asynchronous reaction moderation
// moderateReactionAsyncは非同期リアクションモデレーションを実行する
func (s *ModerationService) moderateReactionAsync(reactionID string) {
    ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
    defer cancel()
    
    reaction, err := s.db.GetReaction(ctx, reactionID)
    if err != nil {
        s.logger.Error("Failed to fetch reaction for moderation", "reactionID", reactionID, "error", err)
        return
    }
    
    if reaction.CustomContent == nil {
        s.logger.Warn("Reaction has no custom content", "reactionID", reactionID)
        return
    }
    
    result, err := s.aiClient.ModerateContent(ctx, *reaction.CustomContent)
    if err != nil {
        s.logger.Error("AI moderation failed", "reactionID", reactionID, "error", err)
        return
    }
    
    status := "rejected"
    if result.IsApproved {
        status = "approved"
    }
    
    err = s.db.UpdateReactionModerationStatus(ctx, reactionID, status)
    if err != nil {
        s.logger.Error("Failed to update reaction moderation status", "reactionID", reactionID, "error", err)
        return
    }
    
    s.logger.Info("Reaction moderation completed", "reactionID", reactionID, "status", status)
}
```

### Authentication Service Implementation / 認証サービス実装

```go
package services

import (
    "context"
    "crypto/rand"
    "encoding/base64"
    "errors"
    "time"
    
    "golang.org/x/crypto/bcrypt"
)

// AuthService handles authentication operations
// AuthServiceは認証操作を処理する
type AuthService struct {
    db     Database
    logger Logger
}

// CreateGuestSession creates a new guest user session
// CreateGuestSessionは新しいゲストユーザーセッションを作成する
func (s *AuthService) CreateGuestSession(ctx context.Context) (*Session, error) {
    // Generate unique guest user ID
    // 一意のゲストユーザーIDを生成
    guestID := s.generateGuestID()
    
    // Create guest user
    // ゲストユーザーを作成
    user := &User{
        UserID:        guestID,
        UID:           guestID,
        IsGuest:       true,
        SecurityLevel: "lv1",
        CreatedAt:     time.Now(),
        LastLogin:     time.Now(),
    }
    
    err := s.db.CreateUser(ctx, user)
    if err != nil {
        return nil, err
    }
    
    // Create session
    // セッションを作成
    session := &Session{
        SessionID:   s.generateSessionID(),
        UserID:      guestID,
        SessionData: make(map[string]interface{}),
        ExpiresAt:   time.Now().Add(30 * 24 * time.Hour), // 30 days
        CreatedAt:   time.Now(),
    }
    
    err = s.db.CreateSession(ctx, session)
    if err != nil {
        return nil, err
    }
    
    return session, nil
}

// RegisterUser registers a new user account
// RegisterUserは新しいユーザーアカウントを登録する
func (s *AuthService) RegisterUser(ctx context.Context, uid, password, securityLevel string) (*User, error) {
    // Validate UID uniqueness
    // UID一意性を検証
    exists, err := s.db.UIDExists(ctx, uid)
    if err != nil {
        return nil, err
    }
    if exists {
        return nil, errors.New("UID already exists")
    }
    
    // Hash password
    // パスワードをハッシュ化
    passwordHash, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
    if err != nil {
        return nil, err
    }
    
    // Create user
    // ユーザーを作成
    user := &User{
        UserID:        s.generateUserID(),
        UID:           uid,
        PasswordHash:  string(passwordHash),
        SecurityLevel: securityLevel,
        IsGuest:       false,
        CreatedAt:     time.Now(),
        LastLogin:     time.Now(),
    }
    
    err = s.db.CreateUser(ctx, user)
    if err != nil {
        return nil, err
    }
    
    return user, nil
}

// Login authenticates a user
// Loginはユーザーを認証する
func (s *AuthService) Login(ctx context.Context, uid, password string) (*Session, error) {
    // Fetch user by UID
    // UIDでユーザーを取得
    user, err := s.db.GetUserByUID(ctx, uid)
    if err != nil {
        return nil, errors.New("invalid credentials")
    }
    
    // Verify password
    // パスワードを検証
    err = bcrypt.CompareHashAndPassword([]byte(user.PasswordHash), []byte(password))
    if err != nil {
        return nil, errors.New("invalid credentials")
    }
    
    // Update last login
    // 最終ログインを更新
    err = s.db.UpdateLastLogin(ctx, user.UserID)
    if err != nil {
        s.logger.Warn("Failed to update last login", "userID", user.UserID, "error", err)
    }
    
    // Create session
    // セッションを作成
    session := &Session{
        SessionID:   s.generateSessionID(),
        UserID:      user.UserID,
        SessionData: make(map[string]interface{}),
        ExpiresAt:   time.Now().Add(30 * 24 * time.Hour),
        CreatedAt:   time.Now(),
    }
    
    err = s.db.CreateSession(ctx, session)
    if err != nil {
        return nil, err
    }
    
    return session, nil
}

// generateGuestID generates a unique guest user ID
// generateGuestIDは一意のゲストユーザーIDを生成する
func (s *AuthService) generateGuestID() string {
    b := make([]byte, 16)
    rand.Read(b)
    return "GUEST_" + base64.URLEncoding.EncodeToString(b)[:16]
}

// generateUserID generates a unique user ID
// generateUserIDは一意のユーザーIDを生成する
func (s *AuthService) generateUserID() string {
    b := make([]byte, 16)
    rand.Read(b)
    return "USER_" + base64.URLEncoding.EncodeToString(b)[:16]
}

// generateSessionID generates a unique session ID
// generateSessionIDは一意のセッションIDを生成する
func (s *AuthService) generateSessionID() string {
    b := make([]byte, 32)
    rand.Read(b)
    return base64.URLEncoding.EncodeToString(b)
}
```

### Reaction Service Implementation / リアクションサービス実装

```go
package services

import (
    "context"
    "errors"
    "github.com/google/uuid"
)

// ReactionService handles reaction operations
// ReactionServiceはリアクション操作を処理する
type ReactionService struct {
    db     Database
    logger Logger
}

// AddReaction adds a reaction to a post
// AddReactionは投稿にリアクションを追加する
func (s *ReactionService) AddReaction(ctx context.Context, postID uuid.UUID, userID string, reactionType string, customContent *string) (*Reaction, error) {
    // Check if user is a guest
    // ユーザーがゲストかどうかを確認
    user, err := s.db.GetUser(ctx, userID)
    if err != nil {
        return nil, err
    }
    
    // For guest users, check for duplicate reactions
    // ゲストユーザーの場合、重複リアクションをチェック
    if user.IsGuest {
        exists, err := s.db.ReactionExists(ctx, postID, userID, reactionType)
        if err != nil {
            return nil, err
        }
        if exists {
            return nil, errors.New("guest users can only add one reaction of each type per post")
        }
    }
    
    // Determine moderation status
    // モデレーションステータスを決定
    moderationStatus := "approved"
    if reactionType == "custom" {
        moderationStatus = "pending"
    }
    
    // Create reaction
    // リアクションを作成
    reaction := &Reaction{
        ReactionID:       uuid.New(),
        PostID:           postID,
        UserID:           userID,
        ReactionType:     reactionType,
        CustomContent:    customContent,
        ModerationStatus: moderationStatus,
        CreatedAt:        time.Now(),
    }
    
    err = s.db.CreateReaction(ctx, reaction)
    if err != nil {
        // Check if it's a unique constraint violation for guest users
        // ゲストユーザーの一意制約違反かどうかを確認
        if isUniqueViolation(err) {
            return nil, errors.New("reaction already exists")
        }
        return nil, err
    }
    
    // Queue custom reactions for moderation
    // カスタムリアクションをモデレーションのキューに入れる
    if reactionType == "custom" {
        // Queue for async moderation
        // 非同期モデレーションのキューに入れる
        go s.queueForModeration(reaction.ReactionID)
    }
    
    return reaction, nil
}

// GetReactions retrieves reactions for a post
// GetReactionsは投稿のリアクションを取得する
func (s *ReactionService) GetReactions(ctx context.Context, postID uuid.UUID, requestingUserID string) ([]Reaction, error) {
    // Get all reactions for the post
    // 投稿のすべてのリアクションを取得
    reactions, err := s.db.GetReactionsByPostID(ctx, postID)
    if err != nil {
        return nil, err
    }
    
    // Filter reactions based on moderation status and user
    // モデレーションステータスとユーザーに基づいてリアクションをフィルタリング
    filtered := make([]Reaction, 0)
    for _, reaction := range reactions {
        // Show approved reactions to everyone
        // 承認されたリアクションはすべての人に表示
        if reaction.ModerationStatus == "approved" {
            filtered = append(filtered, reaction)
            continue
        }
        
        // Show pending reactions only to the creator
        // 保留中のリアクションは作成者にのみ表示
        if reaction.ModerationStatus == "pending" && reaction.UserID == requestingUserID {
            filtered = append(filtered, reaction)
        }
    }
    
    return filtered, nil
}

// queueForModeration queues a reaction for moderation
// queueForModerationはリアクションをモデレーションのキューに入れる
func (s *ReactionService) queueForModeration(reactionID uuid.UUID) {
    // Implementation would queue the reaction for AI moderation
    // 実装はリアクションをAIモデレーションのキューに入れる
    s.logger.Info("Reaction queued for moderation", "reactionID", reactionID)
}

// isUniqueViolation checks if the error is a unique constraint violation
// isUniqueViolationはエラーが一意制約違反かどうかを確認する
func isUniqueViolation(err error) bool {
    // Check for PostgreSQL unique violation error code 23505
    // PostgreSQL一意違反エラーコード23505をチェック
    if pqErr, ok := err.(*pq.Error); ok {
        return pqErr.Code == "23505"
    }
    return false
}
```

## Frontend-Backend Integration / フロントエンド-バックエンド統合

### API Client Implementation / APIクライアント実装

```typescript
// src/api/client.ts

export class APIClient {
  private baseURL: string
  private sessionToken: string | null = null
  
  constructor(baseURL: string) {
    this.baseURL = baseURL
    this.loadSessionToken()
  }
  
  private loadSessionToken(): void {
    // Load from LocalStorage or Cookie
    // LocalStorageまたはCookieから読み込む
    if (typeof window !== 'undefined') {
      this.sessionToken = localStorage.getItem('session_token') || null
    }
  }
  
  private async request<T>(
    method: string,
    endpoint: string,
    body?: any
  ): Promise<T> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    }
    
    if (this.sessionToken) {
      headers['Authorization'] = `Bearer ${this.sessionToken}`
    }
    
    const response = await fetch(`${this.baseURL}${endpoint}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    })
    
    if (!response.ok) {
      throw new Error(`API request failed: ${response.statusText}`)
    }
    
    return response.json()
  }
  
  // Authentication endpoints / 認証エンドポイント
  async createGuestSession(): Promise<Session> {
    const session = await this.request<Session>('POST', '/api/v1/auth/guest')
    this.sessionToken = session.sessionId
    localStorage.setItem('session_token', session.sessionId)
    return session
  }
  
  async register(uid: string, password: string, securityLevel: SecurityLevel): Promise<User> {
    return this.request<User>('POST', '/api/v1/auth/register', {
      uid,
      password,
      securityLevel,
    })
  }
  
  async login(uid: string, password: string): Promise<Session> {
    const session = await this.request<Session>('POST', '/api/v1/auth/login', {
      uid,
      password,
    })
    this.sessionToken = session.sessionId
    localStorage.setItem('session_token', session.sessionId)
    return session
  }
  
  // Post endpoints / 投稿エンドポイント
  async createPost(post: CreatePostRequest): Promise<Post> {
    return this.request<Post>('POST', '/api/v1/posts', post)
  }
  
  async getPosts(filters?: PostFilters): Promise<Post[]> {
    const queryParams = new URLSearchParams(filters as any).toString()
    return this.request<Post[]>('GET', `/api/v1/posts?${queryParams}`)
  }
  
  async getPost(postId: string): Promise<Post> {
    return this.request<Post>('GET', `/api/v1/posts/${postId}`)
  }
  
  // Reaction endpoints / リアクションエンドポイント
  async addReaction(postId: string, reaction: CreateReactionRequest): Promise<Reaction> {
    return this.request<Reaction>('POST', `/api/v1/posts/${postId}/reactions`, reaction)
  }
  
  async getReactions(postId: string): Promise<Reaction[]> {
    return this.request<Reaction[]>('GET', `/api/v1/posts/${postId}/reactions`)
  }
  
  // Location endpoints / 位置情報エンドポイント
  async convertCoordinatesToJIS(lat: number, lon: number): Promise<{ jisCode: string }> {
    return this.request<{ jisCode: string }>('POST', '/api/v1/location/convert', {
      latitude: lat,
      longitude: lon,
    })
  }
}
```

### Custom Hooks for API Integration / API統合用カスタムフック

```typescript
// src/hooks/usePosts.ts

import { useState, useEffect, useCallback } from 'react'
import { APIClient } from '../api/client'

export const usePosts = (apiClient: APIClient) => {
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)
  
  const fetchPosts = useCallback(async (filters?: PostFilters) => {
    setLoading(true)
    setError(null)
    
    try {
      const fetchedPosts = await apiClient.getPosts(filters)
      setPosts(fetchedPosts)
    } catch (err) {
      setError(err as Error)
    } finally {
      setLoading(false)
    }
  }, [apiClient])
  
  const createPost = useCallback(async (post: CreatePostRequest) => {
    setLoading(true)
    setError(null)
    
    try {
      const newPost = await apiClient.createPost(post)
      setPosts(prev => [newPost, ...prev])
      return newPost
    } catch (err) {
      setError(err as Error)
      throw err
    } finally {
      setLoading(false)
    }
  }, [apiClient])
  
  return {
    posts,
    loading,
    error,
    fetchPosts,
    createPost,
  }
}
```


## Correctness Properties / 正確性プロパティ

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

*プロパティとは、システムのすべての有効な実行において真であるべき特性または動作であり、本質的にはシステムが何をすべきかについての形式的な記述です。プロパティは、人間が読める仕様と機械検証可能な正確性保証との橋渡しとなります。*

### Property 1: Theme Selection Persistence / テーマ選択の永続性

*For any* theme selection made by a user, when the session is saved and then restored, the theme selection should be preserved and match the originally selected theme.

*任意の*ユーザーによるテーマ選択について、セッションが保存されてから復元されたとき、テーマ選択は保持され、元々選択されたテーマと一致する必要があります。

**Validates: Requirements 1.3**

### Property 2: Post Category Color Application / 投稿カテゴリ色の適用

*For any* post with category "social_issue", the rendered output should include the social issue hue color token, and *for any* post with category "personal_concern", the rendered output should include the personal concern hue color token.

*任意の*カテゴリが"social_issue"の投稿について、レンダリングされた出力は社会問題色相カラートークンを含む必要があり、*任意の*カテゴリが"personal_concern"の投稿について、レンダリングされた出力は個人的懸念色相カラートークンを含む必要があります。

**Validates: Requirements 1.8, 1.9**

### Property 3: Session Persistence Round-Trip / セッション永続化ラウンドトリップ

*For any* session data, saving it to LocalStorage and then retrieving it should produce equivalent session data (round-trip property).

*任意の*セッションデータについて、LocalStorageに保存してから取得すると、同等のセッションデータが生成される必要があります（ラウンドトリッププロパティ）。

**Validates: Requirements 2.2**

### Property 4: Cookie Session Persistence Round-Trip / Cookieセッション永続化ラウンドトリップ

*For any* session data, saving it to Cookie storage and then retrieving it should produce equivalent session data (round-trip property).

*任意の*セッションデータについて、Cookieストレージに保存してから取得すると、同等のセッションデータが生成される必要があります（ラウンドトリッププロパティ）。

**Validates: Requirements 2.3**

### Property 5: Guest Content Association / ゲストコンテンツの関連付け

*For any* guest user and any content created by that guest user, the content's user_id field should match the guest user's session user_id.

*任意の*ゲストユーザーとそのゲストユーザーによって作成された任意のコンテンツについて、コンテンツのuser_idフィールドはゲストユーザーのセッションuser_idと一致する必要があります。

**Validates: Requirements 2.4**

### Property 6: UID Generation Uniqueness / UID生成の一意性

*For any* set of generated UIDs (using the auto-generate function), all UIDs in the set should be unique (no duplicates).

*任意の*生成されたUIDのセット（自動生成機能を使用）について、セット内のすべてのUIDは一意である必要があります（重複なし）。

**Validates: Requirements 3.3**

### Property 7: UID Uniqueness Validation / UID一意性検証

*For any* UID that already exists in the database, attempting to create a new user account with that UID should fail with an error.

*任意の*データベースに既に存在するUIDについて、そのUIDで新しいユーザーアカウントを作成しようとすると、エラーで失敗する必要があります。

**Validates: Requirements 3.4**

### Property 8: Password Policy Level 1 Validation / パスワードポリシーレベル1検証

*For any* string, the password validation function with security level Lv.1 should return valid if and only if the string is exactly 4 numeric digits.

*任意の*文字列について、セキュリティレベルLv.1のパスワード検証関数は、文字列が正確に4桁の数字である場合にのみ有効を返す必要があります。

**Validates: Requirements 4.2**

### Property 9: Password Policy Level 2 Validation / パスワードポリシーレベル2検証

*For any* string, the password validation function with security level Lv.2 should return valid if and only if the string is exactly 6 alphanumeric characters.

*任意の*文字列について、セキュリティレベルLv.2のパスワード検証関数は、文字列が正確に6文字の英数字である場合にのみ有効を返す必要があります。

**Validates: Requirements 4.3**

### Property 10: Password Policy Level 3 Validation / パスワードポリシーレベル3検証

*For any* string, the password validation function with security level Lv.3 should return valid if and only if the string is at least 8 characters long and includes at least one symbol.

*任意の*文字列について、セキュリティレベルLv.3のパスワード検証関数は、文字列が少なくとも8文字で少なくとも1つの記号を含む場合にのみ有効を返す必要があります。

**Validates: Requirements 4.4**

### Property 11: Password Validation Error Messages / パスワード検証エラーメッセージ

*For any* invalid password and security level combination, the validation result should include specific error messages indicating what requirements were not met.

*任意の*無効なパスワードとセキュリティレベルの組み合わせについて、検証結果は満たされなかった要件を示す具体的なエラーメッセージを含む必要があります。

**Validates: Requirements 4.6**

### Property 12: Immediate Post Publication / 即時投稿公開

*For any* post submission, the post should be immediately queryable from the database (even with "pending" moderation status) without delay.

*任意の*投稿送信について、投稿は遅延なく即座にデータベースから照会可能である必要があります（「pending」モデレーションステータスであっても）。

**Validates: Requirements 5.1**

### Property 13: Under Review Badge Display / 審査中バッジ表示

*For any* post with moderation_status "pending", the rendered output should include an "under review" badge indicator.

*任意の*moderation_statusが"pending"の投稿について、レンダリングされた出力は「審査中」バッジインジケーターを含む必要があります。

**Validates: Requirements 5.2**

### Property 14: Custom Tag Moderation Queue / カスタムタグモデレーションキュー

*For any* custom tag creation, the tag should be added to the moderation queue with status "pending".

*任意の*カスタムタグ作成について、タグはステータス"pending"でモデレーションキューに追加される必要があります。

**Validates: Requirements 5.3**

### Property 15: Pending Tag Visibility to Creator / 作成者への保留中タグの可視性

*For any* tag with status "pending", queries from the tag creator should return the tag, while queries from other users should not return the tag.

*任意の*ステータスが"pending"のタグについて、タグ作成者からのクエリはタグを返す必要があり、他のユーザーからのクエリはタグを返さない必要があります。

**Validates: Requirements 5.4, 5.5**

### Property 16: Custom Reaction Moderation Queue / カスタムリアクションモデレーションキュー

*For any* custom reaction creation, the reaction should be added to the moderation queue with status "pending".

*任意の*カスタムリアクション作成について、リアクションはステータス"pending"でモデレーションキューに追加される必要があります。

**Validates: Requirements 5.6**

### Property 17: Pending Reaction Visibility to Creator / 作成者への保留中リアクションの可視性

*For any* reaction with status "pending", queries from the reaction creator should return the reaction, while queries from other users should not return the reaction.

*任意の*ステータスが"pending"のリアクションについて、リアクション作成者からのクエリはリアクションを返す必要があり、他のユーザーからのクエリはリアクションを返さない必要があります。

**Validates: Requirements 5.7, 5.8**

### Property 18: Moderation Status Update / モデレーションステータス更新

*For any* content that completes AI moderation, the content's moderation_status field should be updated from "pending" to either "approved" or "rejected".

*任意の*AIモデレーションを完了したコンテンツについて、コンテンツのmoderation_statusフィールドは"pending"から"approved"または"rejected"に更新される必要があります。

**Validates: Requirements 5.9**

### Property 19: Approved Content Visibility / 承認されたコンテンツの可視性

*For any* content with moderation_status "approved", queries from all users should return the content.

*任意の*moderation_statusが"approved"のコンテンツについて、すべてのユーザーからのクエリはコンテンツを返す必要があります。

**Validates: Requirements 5.10**

### Property 20: No Location Data Storage / 位置データなしの保存

*For any* post where the user chooses not to provide location information, all location-related fields (location_jis_code, location_store_name, location_latitude, location_longitude) should be null.

*任意の*ユーザーが位置情報を提供しないことを選択した投稿について、すべての位置関連フィールド（location_jis_code、location_store_name、location_latitude、location_longitude）はnullである必要があります。

**Validates: Requirements 6.2, 11.10**

### Property 21: Personal Concern Location Privacy / 個人的懸念の位置プライバシー

*For any* post with category "personal_concern" where location is provided, the stored data should have location_jis_code populated but location_store_name, location_latitude, and location_longitude should all be null.

*任意の*位置情報が提供されるカテゴリ"personal_concern"の投稿について、保存されたデータはlocation_jis_codeが入力されている必要がありますが、location_store_name、location_latitude、location_longitudeはすべてnullである必要があります。

**Validates: Requirements 6.3, 6.8, 11.9**

### Property 22: Social Issue Detailed Location Storage / 社会問題の詳細位置保存

*For any* post with category "social_issue" where the user selects detailed location, the stored data should have location_jis_code, location_store_name, location_latitude, and location_longitude all populated.

*任意の*ユーザーが詳細な位置情報を選択したカテゴリ"social_issue"の投稿について、保存されたデータはlocation_jis_code、location_store_name、location_latitude、location_longitudeがすべて入力されている必要があります。

**Validates: Requirements 6.5, 6.6**

### Property 23: Social Issue Municipality-Only Location Storage / 社会問題の市区町村のみの位置保存

*For any* post with category "social_issue" where the user selects municipality level only, the stored data should have location_jis_code populated but location_store_name, location_latitude, and location_longitude should all be null.

*任意の*ユーザーが市区町村レベルのみを選択したカテゴリ"social_issue"の投稿について、保存されたデータはlocation_jis_codeが入力されている必要がありますが、location_store_name、location_latitude、location_longitudeはすべてnullである必要があります。

**Validates: Requirements 6.7**

### Property 24: Personal Concern Location Display / 個人的懸念の位置表示

*For any* post with category "personal_concern" that has location data, the rendered output should display only the municipality name (derived from JIS code) and should not display store name or precise coordinates.

*任意の*位置データを持つカテゴリ"personal_concern"の投稿について、レンダリングされた出力は市区町村名（JISコードから導出）のみを表示し、店舗名や正確な座標を表示しない必要があります。

**Validates: Requirements 6.9**

### Property 25: Social Issue Detailed Location Display / 社会問題の詳細位置表示

*For any* post with category "social_issue" that has detailed location data, the rendered output should display the store name and provide access to precise map coordinates.

*任意の*詳細な位置データを持つカテゴリ"social_issue"の投稿について、レンダリングされた出力は店舗名を表示し、正確な地図座標へのアクセスを提供する必要があります。

**Validates: Requirements 6.10**

### Property 26: Social Issue Municipality Location Display / 社会問題の市区町村位置表示

*For any* post with category "social_issue" that has municipality-level location data only, the rendered output should display only the municipality name and should not display store name or precise coordinates.

*任意の*市区町村レベルの位置データのみを持つカテゴリ"social_issue"の投稿について、レンダリングされた出力は市区町村名のみを表示し、店舗名や正確な座標を表示しない必要があります。

**Validates: Requirements 6.11**

### Property 27: No Location Indicator Display / 位置なしインジケーター表示

*For any* post with all location fields null, the rendered output should include an indicator showing that location information was not provided.

*任意の*すべての位置フィールドがnullの投稿について、レンダリングされた出力は位置情報が提供されなかったことを示すインジケーターを含む必要があります。

**Validates: Requirements 6.12**

### Property 28: Map Link Conditional Display / 地図リンクの条件付き表示

*For any* post, the presence of an external map link in the rendered output should match the presence of location data (link present if and only if location data exists).

*任意の*投稿について、レンダリングされた出力における外部地図リンクの存在は、位置データの存在と一致する必要があります（位置データが存在する場合にのみリンクが存在）。

**Validates: Requirements 6.13**

### Property 29: Aggregated Data User Anonymity / 集約データのユーザー匿名性

*For any* aggregated data query result (grouped by category, location, or time period), the result should not contain individual user_id values.

*任意の*集約データクエリ結果（カテゴリ、位置、または期間でグループ化）について、結果は個々のuser_id値を含まない必要があります。

**Validates: Requirements 7.6**

### Property 30: Reaction Count User Anonymity / リアクション数のユーザー匿名性

*For any* reaction count query for a post, the result should return the count without exposing individual user_id values.

*任意の*投稿のリアクション数クエリについて、結果は個々のuser_id値を公開せずにカウントを返す必要があります。

**Validates: Requirements 8.5**

### Property 31: Ad Impression Logging Anonymity / 広告インプレッションログの匿名性

*For any* advertising impression log entry, the entry should not contain user_id or any other personally identifiable information.

*任意の*広告インプレッションログエントリについて、エントリはuser_idまたはその他の個人を特定できる情報を含まない必要があります。

**Validates: Requirements 9.6**

### Property 32: Wavy Underline Display for Post Author / 投稿者への波線表示

*For any* post with moderation_status "pending" AND flaggedRanges populated, when rendered for the post author, the output should display wavy underlines (nami-sen) or special decoration on the flagged text ranges.

*任意の*moderation_statusが"pending"でflaggedRangesが入力されている投稿について、投稿者に対してレンダリングされるとき、出力はフラグが立てられたテキスト範囲に波線（nami-sen）または特殊な装飾を表示する必要があります。

**Validates: Requirements 5.11**

### Property 33: Flagged Content Hidden from Other Users / 他のユーザーからフラグ付きコンテンツを非表示

*For any* post with moderation_status "pending" AND flaggedRanges populated, when rendered for users other than the post author, the flagged portions should be hidden or redacted.

*任意の*moderation_statusが"pending"でflaggedRangesが入力されている投稿について、投稿者以外のユーザーに対してレンダリングされるとき、フラグが立てられた部分は非表示または編集される必要があります。

**Validates: Requirements 5.12**

### Property 34: Guest User Reaction Uniqueness / ゲストユーザーリアクションの一意性

*For any* guest user and any post, attempting to add the same reaction type more than once should fail with a conflict error.

*任意の*ゲストユーザーと任意の投稿について、同じリアクションタイプを複数回追加しようとすると、競合エラーで失敗する必要があります。

**Validates: Requirements 2.6, 8.6**

### Property 35: Registered User Reaction Freedom / 登録ユーザーリアクションの自由

*For any* registered (non-guest) user and any post, the user should be able to add the same reaction type multiple times without restriction.

*任意の*登録（非ゲスト）ユーザーと任意の投稿について、ユーザーは制限なく同じリアクションタイプを複数回追加できる必要があります。

**Validates: Requirements 2.7**

### Property 36: JIS Code Format Consistency / JISコード形式の一貫性

*For any* location data stored in the database, the JIS code should be exactly 5 characters in zero-padded string format (e.g., "13101").

*任意の*データベースに保存された位置データについて、JISコードはゼロパディング文字列形式で正確に5文字である必要があります（例：「13101」）。

**Validates: Requirements 14.6, 14.7**


## Error Handling / エラー処理

### Frontend Error Handling / フロントエンドエラー処理

#### Network Errors / ネットワークエラー

```typescript
// src/utils/errorHandler.ts

export class APIError extends Error {
  constructor(
    message: string,
    public statusCode?: number,
    public errorCode?: string
  ) {
    super(message)
    this.name = 'APIError'
  }
}

export const handleAPIError = (error: unknown): APIError => {
  if (error instanceof APIError) {
    return error
  }
  
  if (error instanceof Error) {
    return new APIError(error.message)
  }
  
  return new APIError('An unknown error occurred')
}

// Usage in API client
async request<T>(method: string, endpoint: string, body?: any): Promise<T> {
  try {
    const response = await fetch(`${this.baseURL}${endpoint}`, {
      method,
      headers: this.getHeaders(),
      body: body ? JSON.stringify(body) : undefined,
    })
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new APIError(
        errorData.message || 'Request failed',
        response.status,
        errorData.code
      )
    }
    
    return response.json()
  } catch (error) {
    throw handleAPIError(error)
  }
}
```

#### Validation Errors / 検証エラー

```typescript
// src/utils/validators.ts

export interface ValidationError {
  field: string
  message: string
  messageJa: string
}

export const validatePostContent = (content: string): ValidationError[] => {
  const errors: ValidationError[] = []
  
  if (!content || content.trim().length === 0) {
    errors.push({
      field: 'content',
      message: 'Post content cannot be empty',
      messageJa: '投稿内容を入力してください',
    })
  }
  
  if (content.length > 5000) {
    errors.push({
      field: 'content',
      message: 'Post content must be less than 5000 characters',
      messageJa: '投稿内容は5000文字以内である必要があります',
    })
  }
  
  return errors
}

export const validateUID = (uid: string): ValidationError[] => {
  const errors: ValidationError[] = []
  
  if (!uid || uid.trim().length === 0) {
    errors.push({
      field: 'uid',
      message: 'UID cannot be empty',
      messageJa: 'UIDを入力してください',
    })
  }
  
  if (!/^[A-Z0-9]{6,20}$/.test(uid)) {
    errors.push({
      field: 'uid',
      message: 'UID must be 6-20 alphanumeric characters',
      messageJa: 'UIDは6-20文字の英数字である必要があります',
    })
  }
  
  return errors
}
```

#### User-Facing Error Messages / ユーザー向けエラーメッセージ

```typescript
// src/components/ErrorDisplay.tsx

import { Text, YStack } from 'tamagui'

interface ErrorDisplayProps {
  error: APIError | ValidationError[]
  locale?: 'en' | 'ja'
}

export const ErrorDisplay: React.FC<ErrorDisplayProps> = ({ 
  error, 
  locale = 'en' 
}) => {
  if (Array.isArray(error)) {
    // Validation errors
    return (
      <YStack space="$2">
        {error.map((err, index) => (
          <Text key={index} color="$red10">
            {locale === 'ja' ? err.messageJa : err.message}
          </Text>
        ))}
      </YStack>
    )
  }
  
  // API errors
  return (
    <YStack space="$2">
      <Text color="$red10">
        {error.message}
      </Text>
      {error.errorCode && (
        <Text fontSize="$2" color="$gray10">
          Error code: {error.errorCode}
        </Text>
      )}
    </YStack>
  )
}
```

### Backend Error Handling / バックエンドエラー処理

#### Error Types / エラータイプ

```go
package errors

import (
    "fmt"
    "net/http"
)

// AppError represents an application error
// AppErrorはアプリケーションエラーを表す
type AppError struct {
    Message    string `json:"message"`
    Code       string `json:"code"`
    StatusCode int    `json:"-"`
}

func (e *AppError) Error() string {
    return fmt.Sprintf("[%s] %s", e.Code, e.Message)
}

// Common error constructors
// 共通エラーコンストラクタ

func NewValidationError(message string) *AppError {
    return &AppError{
        Message:    message,
        Code:       "VALIDATION_ERROR",
        StatusCode: http.StatusBadRequest,
    }
}

func NewNotFoundError(resource string) *AppError {
    return &AppError{
        Message:    fmt.Sprintf("%s not found", resource),
        Code:       "NOT_FOUND",
        StatusCode: http.StatusNotFound,
    }
}

func NewUnauthorizedError() *AppError {
    return &AppError{
        Message:    "Unauthorized access",
        Code:       "UNAUTHORIZED",
        StatusCode: http.StatusUnauthorized,
    }
}

func NewInternalError(message string) *AppError {
    return &AppError{
        Message:    message,
        Code:       "INTERNAL_ERROR",
        StatusCode: http.StatusInternalServerError,
    }
}

func NewConflictError(message string) *AppError {
    return &AppError{
        Message:    message,
        Code:       "CONFLICT",
        StatusCode: http.StatusConflict,
    }
}
```

#### Error Middleware / エラーミドルウェア

```go
package middleware

import (
    "encoding/json"
    "net/http"
    "github.com/matter-reson/errors"
)

// ErrorHandler middleware handles application errors
// ErrorHandlerミドルウェアはアプリケーションエラーを処理する
func ErrorHandler(next http.Handler) http.Handler {
    return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
        defer func() {
            if err := recover(); err != nil {
                logger.Error("Panic recovered", "error", err)
                
                appErr := errors.NewInternalError("An unexpected error occurred")
                respondWithError(w, appErr)
            }
        }()
        
        next.ServeHTTP(w, r)
    })
}

func respondWithError(w http.ResponseWriter, err *errors.AppError) {
    w.Header().Set("Content-Type", "application/json")
    w.WriteHeader(err.StatusCode)
    
    json.NewEncoder(w).Encode(err)
}
```

#### Database Error Handling / データベースエラー処理

```go
package repository

import (
    "database/sql"
    "github.com/matter-reson/errors"
    "github.com/lib/pq"
)

func handleDBError(err error) error {
    if err == nil {
        return nil
    }
    
    // Handle no rows found
    // 行が見つからない場合を処理
    if err == sql.ErrNoRows {
        return errors.NewNotFoundError("Resource")
    }
    
    // Handle PostgreSQL errors
    // PostgreSQLエラーを処理
    if pqErr, ok := err.(*pq.Error); ok {
        switch pqErr.Code {
        case "23505": // unique_violation
            return errors.NewConflictError("Resource already exists")
        case "23503": // foreign_key_violation
            return errors.NewValidationError("Referenced resource does not exist")
        case "23514": // check_violation
            return errors.NewValidationError("Data violates constraint")
        }
    }
    
    // Default to internal error
    // デフォルトで内部エラー
    return errors.NewInternalError("Database operation failed")
}
```

### Error Recovery Strategies / エラー回復戦略

#### Retry Logic / リトライロジック

```typescript
// src/utils/retry.ts

export interface RetryOptions {
  maxAttempts: number
  delayMs: number
  backoffMultiplier?: number
}

export const withRetry = async <T>(
  fn: () => Promise<T>,
  options: RetryOptions
): Promise<T> => {
  let lastError: Error
  let delay = options.delayMs
  
  for (let attempt = 1; attempt <= options.maxAttempts; attempt++) {
    try {
      return await fn()
    } catch (error) {
      lastError = error as Error
      
      if (attempt < options.maxAttempts) {
        await new Promise(resolve => setTimeout(resolve, delay))
        delay *= options.backoffMultiplier || 1
      }
    }
  }
  
  throw lastError!
}

// Usage example
const fetchPostsWithRetry = () => 
  withRetry(
    () => apiClient.getPosts(),
    { maxAttempts: 3, delayMs: 1000, backoffMultiplier: 2 }
  )
```

#### Graceful Degradation / グレースフルデグラデーション

```typescript
// src/hooks/usePostsWithFallback.ts

export const usePostsWithFallback = (apiClient: APIClient) => {
  const [posts, setPosts] = useState<Post[]>([])
  const [isOffline, setIsOffline] = useState(false)
  
  const fetchPosts = useCallback(async () => {
    try {
      const fetchedPosts = await apiClient.getPosts()
      setPosts(fetchedPosts)
      setIsOffline(false)
      
      // Cache posts locally
      // 投稿をローカルにキャッシュ
      localStorage.setItem('cached_posts', JSON.stringify(fetchedPosts))
    } catch (error) {
      // Load from cache on error
      // エラー時にキャッシュから読み込む
      const cached = localStorage.getItem('cached_posts')
      if (cached) {
        setPosts(JSON.parse(cached))
        setIsOffline(true)
      } else {
        throw error
      }
    }
  }, [apiClient])
  
  return { posts, isOffline, fetchPosts }
}
```

## Testing Strategy / テスト戦略

### Dual Testing Approach / デュアルテストアプローチ

This project employs a comprehensive testing strategy that combines unit testing and property-based testing. Both approaches are complementary and necessary for ensuring software correctness:

このプロジェクトは、ユニットテストとプロパティベーステストを組み合わせた包括的なテスト戦略を採用しています。両方のアプローチは補完的であり、ソフトウェアの正確性を保証するために必要です：

- **Unit Tests**: Verify specific examples, edge cases, and error conditions
  - **ユニットテスト**: 特定の例、エッジケース、エラー条件を検証
- **Property Tests**: Verify universal properties across all inputs through randomization
  - **プロパティテスト**: ランダム化によりすべての入力にわたる普遍的なプロパティを検証

Together, these approaches provide comprehensive coverage where unit tests catch concrete bugs and property tests verify general correctness.

これらのアプローチを組み合わせることで、ユニットテストが具体的なバグを捕捉し、プロパティテストが一般的な正確性を検証する包括的なカバレッジを提供します。

### Property-Based Testing Configuration / プロパティベーステスト設定

#### Testing Library Selection / テストライブラリ選択

- **Frontend (TypeScript)**: `fast-check` library for property-based testing
  - **フロントエンド（TypeScript）**: プロパティベーステストに`fast-check`ライブラリを使用
- **Backend (Go)**: `gopter` library for property-based testing
  - **バックエンド（Go）**: プロパティベーステストに`gopter`ライブラリを使用

#### Test Configuration Requirements / テスト設定要件

1. Each property test MUST run minimum 100 iterations
   - 各プロパティテストは最低100回の反復を実行する必要があります
2. Each property test MUST reference its design document property in a comment
   - 各プロパティテストはコメントで設計ドキュメントのプロパティを参照する必要があります
3. Tag format: `// Feature: matter-reson, Property {number}: {property_text}`
   - タグ形式: `// Feature: matter-reson, Property {number}: {property_text}`

### Frontend Testing / フロントエンドテスト

#### Unit Test Examples / ユニットテスト例

```typescript
// src/hooks/__tests__/usePasswordPolicy.test.ts

import { renderHook, act } from '@testing-library/react-hooks'
import { usePasswordPolicy } from '../usePasswordPolicy'

describe('usePasswordPolicy', () => {
  // Unit test: Specific example
  // ユニットテスト: 特定の例
  it('should validate a valid Lv.1 password', () => {
    const { result } = renderHook(() => usePasswordPolicy())
    
    act(() => {
      result.current.setSecurityLevel('lv1')
    })
    
    const validation = result.current.validatePassword('1234', 'lv1')
    
    expect(validation.isValid).toBe(true)
    expect(validation.errors).toHaveLength(0)
  })
  
  // Unit test: Edge case
  // ユニットテスト: エッジケース
  it('should reject Lv.1 password with letters', () => {
    const { result } = renderHook(() => usePasswordPolicy())
    
    const validation = result.current.validatePassword('12a4', 'lv1')
    
    expect(validation.isValid).toBe(false)
    expect(validation.errors.length).toBeGreaterThan(0)
  })
  
  // Unit test: Security warning display
  // ユニットテスト: セキュリティ警告表示
  it('should provide requirements text for each level', () => {
    const { result } = renderHook(() => usePasswordPolicy())
    
    expect(result.current.getRequirements('lv1')).toContain('4 numeric digits')
    expect(result.current.getRequirements('lv2')).toContain('6 alphanumeric')
    expect(result.current.getRequirements('lv3')).toContain('8 characters')
  })
})
```

#### Property-Based Test Examples / プロパティベーステスト例

```typescript
// src/hooks/__tests__/usePasswordPolicy.property.test.ts

import { renderHook } from '@testing-library/react-hooks'
import { usePasswordPolicy } from '../usePasswordPolicy'
import * as fc from 'fast-check'

describe('usePasswordPolicy - Property Tests', () => {
  // Feature: matter-reson, Property 8: Password Policy Level 1 Validation
  it('should validate Lv.1 passwords correctly for all inputs', () => {
    const { result } = renderHook(() => usePasswordPolicy())
    
    fc.assert(
      fc.property(fc.string(), (password) => {
        const validation = result.current.validatePassword(password, 'lv1')
        const isExactly4Digits = /^\d{4}$/.test(password)
        
        // Property: valid if and only if exactly 4 digits
        // プロパティ: 正確に4桁の数字である場合にのみ有効
        return validation.isValid === isExactly4Digits
      }),
      { numRuns: 100 }
    )
  })
  
  // Feature: matter-reson, Property 9: Password Policy Level 2 Validation
  it('should validate Lv.2 passwords correctly for all inputs', () => {
    const { result } = renderHook(() => usePasswordPolicy())
    
    fc.assert(
      fc.property(fc.string(), (password) => {
        const validation = result.current.validatePassword(password, 'lv2')
        const isExactly6Alphanumeric = /^[a-zA-Z0-9]{6}$/.test(password)
        
        // Property: valid if and only if exactly 6 alphanumeric
        // プロパティ: 正確に6文字の英数字である場合にのみ有効
        return validation.isValid === isExactly6Alphanumeric
      }),
      { numRuns: 100 }
    )
  })
  
  // Feature: matter-reson, Property 10: Password Policy Level 3 Validation
  it('should validate Lv.3 passwords correctly for all inputs', () => {
    const { result } = renderHook(() => usePasswordPolicy())
    
    fc.assert(
      fc.property(fc.string(), (password) => {
        const validation = result.current.validatePassword(password, 'lv3')
        const hasMinLength = password.length >= 8
        const hasSymbol = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)
        const shouldBeValid = hasMinLength && hasSymbol
        
        // Property: valid if and only if >= 8 chars with symbol
        // プロパティ: 記号を含む8文字以上の場合にのみ有効
        return validation.isValid === shouldBeValid
      }),
      { numRuns: 100 }
    )
  })
  
  // Feature: matter-reson, Property 11: Password Validation Error Messages
  it('should provide error messages for all invalid passwords', () => {
    const { result } = renderHook(() => usePasswordPolicy())
    
    fc.assert(
      fc.property(
        fc.string(),
        fc.constantFrom('lv1', 'lv2', 'lv3'),
        (password, level) => {
          const validation = result.current.validatePassword(password, level as any)
          
          // Property: if invalid, must have error messages
          // プロパティ: 無効な場合、エラーメッセージが必要
          if (!validation.isValid) {
            return validation.errors.length > 0
          }
          return true
        }
      ),
      { numRuns: 100 }
    )
  })
  
  // Feature: matter-reson, Property 6: UID Generation Uniqueness
  it('should generate unique UIDs', () => {
    fc.assert(
      fc.property(fc.integer({ min: 10, max: 100 }), (count) => {
        const uids = new Set<string>()
        
        for (let i = 0; i < count; i++) {
          uids.add(generateUID())
        }
        
        // Property: all generated UIDs should be unique
        // プロパティ: 生成されたすべてのUIDは一意である必要がある
        return uids.size === count
      }),
      { numRuns: 100 }
    )
  })
})
```

### Backend Testing / バックエンドテスト

#### Unit Test Examples / ユニットテスト例

```go
// services/auth_service_test.go

package services

import (
    "context"
    "testing"
    "github.com/stretchr/testify/assert"
)

func TestCreateGuestSession(t *testing.T) {
    // Unit test: Guest session creation
    // ユニットテスト: ゲストセッション作成
    mockDB := &MockDatabase{}
    authService := &AuthService{db: mockDB}
    
    session, err := authService.CreateGuestSession(context.Background())
    
    assert.NoError(t, err)
    assert.NotNil(t, session)
    assert.NotEmpty(t, session.SessionID)
    assert.NotEmpty(t, session.UserID)
}

func TestRegisterUser_UIDCollision(t *testing.T) {
    // Unit test: UID collision error
    // ユニットテスト: UID衝突エラー
    mockDB := &MockDatabase{
        UIDExistsFunc: func(ctx context.Context, uid string) (bool, error) {
            return true, nil // UID already exists
        },
    }
    authService := &AuthService{db: mockDB}
    
    _, err := authService.RegisterUser(context.Background(), "EXISTING_UID", "password", "lv2")
    
    assert.Error(t, err)
    assert.Contains(t, err.Error(), "already exists")
}
```

#### Property-Based Test Examples / プロパティベーステスト例

```go
// services/location_service_property_test.go

package services

import (
    "context"
    "testing"
    "github.com/leanovate/gopter"
    "github.com/leanovate/gopter/gen"
    "github.com/leanovate/gopter/prop"
)

// Feature: matter-reson, Property 21: Personal Concern Location Privacy
func TestPersonalConcernLocationPrivacy(t *testing.T) {
    properties := gopter.NewProperties(nil)
    
    properties.Property("personal concern posts should only store JIS code", 
        prop.ForAll(
            func(jisCode string, storeName string, lat, lon float64) bool {
                service := &LocationService{}
                
                // Validate personal concern location data
                // 個人的懸念の位置データを検証
                err := service.ValidateLocationData(
                    "personal_concern",
                    &jisCode,
                    &storeName,  // Should cause error
                    &lat,        // Should cause error
                    &lon,        // Should cause error
                    nil,
                )
                
                // Property: should return error when detailed location provided
                // プロパティ: 詳細な位置情報が提供された場合はエラーを返す必要がある
                return err != nil
            },
            gen.AlphaString(),
            gen.AlphaString(),
            gen.Float64Range(-90, 90),
            gen.Float64Range(-180, 180),
        ))
    
    properties.TestingRun(t, gopter.ConsoleReporter(false))
}

// Feature: matter-reson, Property 22: Social Issue Detailed Location Storage
func TestSocialIssueDetailedLocationStorage(t *testing.T) {
    properties := gopter.NewProperties(nil)
    
    properties.Property("social issue posts with detailed location should store all fields",
        prop.ForAll(
            func(jisCode string, storeName string, lat, lon float64) bool {
                service := &LocationService{}
                detailLevel := "detailed"
                
                // Validate social issue detailed location data
                // 社会問題の詳細位置データを検証
                err := service.ValidateLocationData(
                    "social_issue",
                    &jisCode,
                    &storeName,
                    &lat,
                    &lon,
                    &detailLevel,
                )
                
                // Property: should not return error when all fields provided
                // プロパティ: すべてのフィールドが提供された場合はエラーを返さない
                return err == nil
            },
            gen.AlphaString(),
            gen.AlphaString(),
            gen.Float64Range(-90, 90),
            gen.Float64Range(-180, 180),
        ))
    
    properties.TestingRun(t, gopter.ConsoleReporter(false))
}

// Feature: matter-reson, Property 29: Aggregated Data User Anonymity
func TestAggregatedDataAnonymity(t *testing.T) {
    properties := gopter.NewProperties(nil)
    
    properties.Property("aggregated data should not contain user IDs",
        prop.ForAll(
            func(posts []Post) bool {
                // Simulate aggregation query
                // 集約クエリをシミュレート
                aggregated := aggregatePostsByCategory(posts)
                
                // Property: aggregated results should not contain user_id
                // プロパティ: 集約結果はuser_idを含まない必要がある
                for _, result := range aggregated {
                    if containsUserID(result) {
                        return false
                    }
                }
                return true
            },
            genPosts(),
        ))
    
    properties.TestingRun(t, gopter.ConsoleReporter(false))
}
```

### Integration Testing / 統合テスト

```typescript
// tests/integration/post-creation.test.ts

describe('Post Creation Integration', () => {
  let apiClient: APIClient
  let testUser: User
  
  beforeAll(async () => {
    apiClient = new APIClient(TEST_API_URL)
    // Create test user
    // テストユーザーを作成
    testUser = await createTestUser()
  })
  
  it('should create post with location and display correctly', async () => {
    // Create post with detailed location
    // 詳細な位置情報を持つ投稿を作成
    const post = await apiClient.createPost({
      content: 'Test post content',
      category: 'social_issue',
      location: {
        latitude: 35.6812,
        longitude: 139.7671,
        detailLevel: 'detailed',
        storeName: 'Test Store',
      },
    })
    
    // Verify post was created with correct data
    // 投稿が正しいデータで作成されたことを確認
    expect(post.location?.jisCode).toBeDefined()
    expect(post.location?.storeName).toBe('Test Store')
    expect(post.location?.latitude).toBe(35.6812)
    expect(post.location?.longitude).toBe(139.7671)
    expect(post.moderationStatus).toBe('pending')
    
    // Verify post is immediately queryable
    // 投稿が即座に照会可能であることを確認
    const fetchedPost = await apiClient.getPost(post.postId)
    expect(fetchedPost.postId).toBe(post.postId)
  })
})
```

### Test Coverage Goals / テストカバレッジ目標

- **Unit Test Coverage**: Minimum 80% code coverage
  - **ユニットテストカバレッジ**: 最低80%のコードカバレッジ
- **Property Test Coverage**: All 36 correctness properties must have corresponding property tests
  - **プロパティテストカバレッジ**: 36のすべての正確性プロパティに対応するプロパティテストが必要
- **Integration Test Coverage**: All critical user flows must have integration tests
  - **統合テストカバレッジ**: すべての重要なユーザーフローに統合テストが必要

### Continuous Integration / 継続的インテグレーション

```yaml
# .github/workflows/test.yml

name: Test Suite

on: [push, pull_request]

jobs:
  frontend-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: '18'
      - run: npm install
      - run: npm run test:unit
      - run: npm run test:property
      - run: npm run test:integration
      
  backend-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-go@v2
        with:
          go-version: '1.21'
      - run: go test ./... -v
      - run: go test ./... -tags=property -v
```

---

## Summary / まとめ

This design document provides a comprehensive blueprint for the Matter-Reson platform, covering:

この設計ドキュメントは、Matter-Resonプラットフォームの包括的な青写真を提供し、以下をカバーしています：

1. **High-level and low-level architecture** with clear component separation
   - **ハイレベルおよびローレベルアーキテクチャ**と明確なコンポーネント分離
2. **Detailed component specifications** including Tamagui configuration and custom hooks
   - **詳細なコンポーネント仕様**（Tamagui設定とカスタムフックを含む）
3. **Complete database schema** with PostgreSQL table definitions and constraints
   - **完全なデータベーススキーマ**（PostgreSQLテーブル定義と制約を含む）
4. **36 correctness properties** derived from acceptance criteria for property-based testing
   - **36の正確性プロパティ**（プロパティベーステストのための受入基準から導出）
5. **Comprehensive error handling** strategies for both frontend and backend
   - **包括的なエラー処理**戦略（フロントエンドとバックエンドの両方）
6. **Dual testing strategy** combining unit tests and property-based tests
   - **デュアルテスト戦略**（ユニットテストとプロパティベーステストを組み合わせ）

The design prioritizes accessibility, privacy, cross-platform compatibility, and future extensibility while maintaining a clear path to implementation.

この設計は、実装への明確な道筋を維持しながら、アクセシビリティ、プライバシー、クロスプラットフォーム互換性、将来の拡張性を優先しています。
