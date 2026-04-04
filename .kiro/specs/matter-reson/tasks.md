# Implementation Plan: Matter-Reson Platform / Matter-Resonプラットフォーム実装計画

## Overview / 概要

This implementation plan breaks down the Matter-Reson anonymous sharing platform into discrete, incremental coding tasks. The platform consists of a React Native for Web + Tamagui frontend and a Go + PostgreSQL backend. Tasks are organized to build foundational components first, then layer on features, with testing integrated throughout.

この実装計画は、Matter-Reson匿名共有プラットフォームを個別の段階的なコーディングタスクに分解します。プラットフォームは、React Native for Web + Tamaguiフロントエンドと Go + PostgreSQLバックエンドで構成されています。タスクは、基礎コンポーネントを最初に構築し、その後機能を重ねていくように整理されており、テスト全体に統合されています。

## Tasks / タスク

- [x] 1. Database setup and schema implementation / データベースセットアップとスキーマ実装
  - [x] 1.1 Create PostgreSQL database schema with all tables
    - Implement users, posts, reactions, tags, post_tags, and sessions tables
    - Add all indexes, constraints, and triggers as specified in design
    - Include check constraints for personal_concern location privacy and custom reaction content
    - Add flagged_ranges JSONB field to posts table for AI moderation flagging
    - Update location_jis_code to VARCHAR(5) with zero-padding format for Project B integration
    - Add unique constraint index for guest user reactions to prevent spam
    - _Requirements: 11.1, 11.2, 11.3, 11.4, 11.5, 11.6, 11.7, 11.8, 11.9, 11.10, 12.1, 12.2, 12.3, 12.4, 12.5, 12.6, 12.7, 14.6, 14.7, 14.8_
  
  - [x]* 1.2 Write property test for database constraints
    - **Property 21: Personal Concern Location Privacy**
    - **Validates: Requirements 6.3, 6.8, 11.9**
    - Test that personal_concern posts cannot store detailed location data
    - **Property 36: JIS Code Format Consistency**
    - **Validates: Requirements 14.6, 14.7**
    - Test that all JIS codes are exactly 5 characters with zero-padding

- [x] 2. Backend foundation and core services / バックエンド基盤とコアサービス
  - [x] 2.1 Set up Go project structure and dependencies
    - Initialize Go modules with required packages (database/sql, lib/pq, google/uuid)
    - Create directory structure: models, services, handlers, middleware, errors
    - Set up database connection pooling and configuration
    - _Requirements: 7.5, 8.4_
  
  - [x] 2.2 Implement data models and type definitions
    - Create Go structs for User, Post, Reaction, Tag, Session
    - Add JSON and database tags for serialization
    - _Requirements: 7.1, 8.1_
  
  - [x] 2.3 Implement error handling system
    - Create AppError type with status codes and error codes
    - Implement error constructors (validation, not found, unauthorized, conflict, internal)
    - Create error middleware for HTTP handlers
    - Add database error handling with PostgreSQL error code mapping
    - _Requirements: All requirements (error handling is cross-cutting)_
  
  - [x] 2.4 Implement Location Service
    - Create LocationService with geocoding client interface
    - Implement ConvertToJISCode function with fallback logic
    - Ensure JIS codes are formatted as 5-digit zero-padded strings (e.g., "13101")
    - Implement ValidateLocationData function for category-based validation
    - _Requirements: 6.3, 6.5, 6.6, 6.7, 6.8, 6.14, 6.15, 14.6, 14.7_
  
  - [x]* 2.5 Write property tests for Location Service
    - **Property 22: Social Issue Detailed Location Storage**
    - **Validates: Requirements 6.5, 6.6**
    - **Property 23: Social Issue Municipality-Only Location Storage**
    - **Validates: Requirements 6.7**

- [x] 3. Authentication service implementation / 認証サービス実装
  - [x] 3.1 Implement guest session creation
    - Create CreateGuestSession function that generates user_id and session_id
    - Store guest user in database with is_guest=true
    - Create session record with expiration
    - _Requirements: 2.1, 2.4_
  
  - [x] 3.2 Implement user registration
    - Create RegisterUser function with UID uniqueness validation
    - Hash passwords using bcrypt
    - Validate security level and password policy on backend
    - Return error on UID collision
    - _Requirements: 3.4, 3.5, 3.6, 4.2, 4.3, 4.4_
  
  - [x] 3.3 Implement user login
    - Create Login function with UID and password verification
    - Update last_login timestamp
    - Create new session on successful login
    - _Requirements: 2.1, 2.2, 2.3_
  
  - [x] 3.4 Implement session management
    - Create GetSession function to retrieve current session
    - Implement session expiration checking
    - Add session cleanup for expired sessions
    - _Requirements: 2.2, 2.3_
  
  - [x]* 3.5 Write property tests for authentication
    - **Property 5: Guest Content Association**
    - **Validates: Requirements 2.4**
    - **Property 7: UID Uniqueness Validation**
    - **Validates: Requirements 3.4**
  
  - [x]* 3.6 Write unit tests for authentication edge cases
    - Test UID collision error handling
    - Test password hashing and verification
    - Test session expiration logic

- [x] 4. Post management service implementation / 投稿管理サービス実装
  - [x] 4.1 Implement post creation
    - Create CreatePost function with location data handling
    - Convert coordinates to JIS code based on category and detail level
    - Set moderation_status to 'pending' by default
    - Validate location data based on post category
    - _Requirements: 5.1, 6.1, 6.2, 6.3, 6.5, 6.6, 6.7, 6.8, 7.1_
  
  - [x] 4.2 Implement post retrieval
    - Create GetPosts function with filtering by category, location, time period
    - Create GetPostByID function
    - Filter posts based on moderation_status and user permissions
    - _Requirements: 7.2, 7.3, 7.4_
  
  - [x] 4.3 Implement post update and deletion
    - Create UpdatePost function with ownership validation
    - Create DeletePost function with ownership validation
    - Update updated_at timestamp automatically via trigger
    - _Requirements: 7.1_
  
  - [x]* 4.4 Write property tests for post management
    - **Property 12: Immediate Post Publication**
    - **Validates: Requirements 5.1**
    - **Property 20: No Location Data Storage**
    - **Validates: Requirements 6.2, 11.10**
  
  - [x]* 4.5 Write unit tests for post edge cases
    - Test post creation with various location configurations
    - Test post filtering by category and location
    - Test ownership validation for updates and deletes

- [x] 5. Reaction management service implementation / リアクション管理サービス実装
  - [x] 5.1 Implement reaction creation
    - Create AddReaction function
    - Check if user is guest and enforce one reaction per type per post limit
    - Set moderation_status to 'approved' for predefined reactions
    - Set moderation_status to 'pending' for custom reactions
    - Validate custom reaction content requirement
    - Handle unique constraint violation errors for guest users
    - _Requirements: 2.6, 2.7, 5.6, 8.1, 8.6, 8.7, 12.5, 12.6_
  
  - [x] 5.2 Implement reaction retrieval
    - Create GetReactions function filtered by post_id
    - Filter reactions based on moderation_status and user permissions
    - Implement reaction count aggregation without exposing user_ids
    - _Requirements: 8.2, 8.5_
  
  - [x] 5.3 Implement reaction deletion
    - Create DeleteReaction function with ownership validation
    - _Requirements: 8.4_
  
  - [x]* 5.4 Write property tests for reaction management
    - **Property 16: Custom Reaction Moderation Queue**
    - **Validates: Requirements 5.6**
    - **Property 17: Pending Reaction Visibility to Creator**
    - **Validates: Requirements 5.7, 5.8**
    - **Property 30: Reaction Count User Anonymity**
    - **Validates: Requirements 8.5**
    - **Property 34: Guest User Reaction Uniqueness**
    - **Validates: Requirements 2.6, 8.6**
    - **Property 35: Registered User Reaction Freedom**
    - **Validates: Requirements 2.7**

- [x] 6. Moderation service implementation / モデレーションサービス実装
  - [x] 6.1 Implement moderation queue management
    - Create SubmitForModeration function
    - Create GetModerationStatus function
    - Implement AI client interface for external moderation API
    - Update AI moderation to return flagged text ranges for inappropriate content
    - Store flagged ranges in posts table for wavy underline display
    - _Requirements: 5.3, 5.6, 5.9, 5.11, 5.12_
  
  - [x] 6.2 Implement moderation status updates
    - Create UpdateModerationStatus function
    - Update content visibility based on approval/rejection
    - _Requirements: 5.9, 5.10_
  
  - [x]* 6.3 Write property tests for moderation
    - **Property 14: Custom Tag Moderation Queue**
    - **Validates: Requirements 5.3**
    - **Property 18: Moderation Status Update**
    - **Validates: Requirements 5.9**
    - **Property 19: Approved Content Visibility**
    - **Validates: Requirements 5.10**
    - **Property 32: Wavy Underline Display for Post Author**
    - **Validates: Requirements 5.11**
    - **Property 33: Flagged Content Hidden from Other Users**
    - **Validates: Requirements 5.12**

- [x] 7. Analytics and aggregation service implementation / 分析と集約サービス実装
  - [x] 7.1 Implement aggregated data queries
    - Create GetAggregatedData function
    - Group posts by category, location_jis_code, and time period
    - Ensure no individual user_ids are exposed in results
    - _Requirements: 7.6, 9.1, 9.2_
  
  - [x] 7.2 Implement data export endpoints
    - Create ExportAggregatedData function
    - Support filtering by region, category, and time period
    - _Requirements: 9.2_
  
  - [x]* 7.3 Write property tests for analytics
    - **Property 29: Aggregated Data User Anonymity**
    - **Validates: Requirements 7.6**

- [x] 8. Backend API handlers and routing / バックエンドAPIハンドラとルーティング
  - [x] 8.1 Implement authentication API handlers
    - POST /api/v1/auth/guest - CreateGuestSession handler
    - POST /api/v1/auth/register - RegisterUser handler
    - POST /api/v1/auth/login - Login handler
    - GET /api/v1/auth/session - GetSession handler
    - _Requirements: 2.1, 3.1, 3.2, 3.3, 3.4, 3.5, 3.6_
  
  - [x] 8.2 Implement post API handlers
    - POST /api/v1/posts - CreatePost handler
    - GET /api/v1/posts - ListPosts handler
    - GET /api/v1/posts/:id - GetPost handler
    - PUT /api/v1/posts/:id - UpdatePost handler
    - DELETE /api/v1/posts/:id - DeletePost handler
    - _Requirements: 7.1, 7.2, 7.3, 7.4_
  
  - [x] 8.3 Implement reaction API handlers
    - POST /api/v1/posts/:id/reactions - AddReaction handler
    - GET /api/v1/posts/:id/reactions - ListReactions handler
    - DELETE /api/v1/reactions/:id - DeleteReaction handler
    - _Requirements: 8.1, 8.2, 8.3, 8.4_
  
  - [x] 8.4 Implement moderation API handlers
    - POST /api/v1/moderation/queue - SubmitForModeration handler
    - GET /api/v1/moderation/status/:id - GetModerationStatus handler
    - _Requirements: 5.3, 5.6, 5.9_
  
  - [x] 8.5 Implement location API handlers
    - POST /api/v1/location/convert - ConvertCoordinates handler
    - GET /api/v1/location/municipality/:jis - GetMunicipalityInfo handler
    - _Requirements: 6.3, 6.7, 6.14, 6.15_
  
  - [x] 8.6 Implement analytics API handlers
    - GET /api/v1/analytics/aggregated - GetAggregatedData handler
    - _Requirements: 9.1, 9.2_
  
  - [x] 8.7 Set up HTTP router and middleware
    - Configure router with all endpoints
    - Add error handling middleware
    - Add CORS middleware for web client
    - Add request logging middleware
    - _Requirements: All requirements (infrastructure)_

- [x] 9. Checkpoint - Backend services complete / チェックポイント - バックエンドサービス完了
  - Ensure all backend tests pass, ask the user if questions arise.

- [x] 10. Frontend foundation and configuration / フロントエンド基盤と設定
  - [x] 10.1 Set up React Native for Web project with Tamagui
    - Initialize project with required dependencies
    - Configure Tamagui with @tamagui/core
    - Set up directory structure: src/components, src/hooks, src/utils, src/pages, src/config
    - _Requirements: 1.10, 10.5, 13.1_
  
  - [x] 10.2 Create Tamagui theme configuration
    - Implement tamagui.config.ts with all four themes
    - Define color tokens for Standard Light, Standard Dark, Universal Senior, Universal Children
    - Define size tokens with 1.5x scaling for Senior theme
    - Define space tokens with increased values for Senior theme
    - Define post category color tokens (social issue and personal concern hues)
    - _Requirements: 1.1, 1.4, 1.5, 1.6, 1.7, 1.8, 1.9, 1.10, 13.2, 13.3, 13.4, 13.5, 13.6, 13.7_
  
  - [x]* 10.3 Write property test for theme configuration
    - **Property 2: Post Category Color Application**
    - **Validates: Requirements 1.8, 1.9**

- [x] 11. Frontend utility functions and hooks / フロントエンドユーティリティ関数とフック
  - [x] 11.1 Implement UID generator utility
    - Create generateUID function using crypto.getRandomValues
    - Create isValidUID validation function
    - Ensure platform-agnostic implementation (no platform-specific dependencies)
    - _Requirements: 3.3, 10.4_

  - [x] 11.2 Implement usePasswordPolicy hook
    - Create hook with validatePassword, setSecurityLevel, getRequirements functions
    - Implement validation logic for Lv.1 (4 digits), Lv.2 (6 alphanumeric), Lv.3 (8+ with symbols)
    - Return specific error messages for validation failures
    - Ensure platform-agnostic implementation
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 4.7, 4.8, 4.9, 10.4_

  - [x]* 11.3 Write property tests for usePasswordPolicy
    - **Property 8: Password Policy Level 1 Validation**
    - **Validates: Requirements 4.2**
    - **Property 9: Password Policy Level 2 Validation**
    - **Validates: Requirements 4.3**
    - **Property 10: Password Policy Level 3 Validation**
    - **Validates: Requirements 4.4**
    - **Property 11: Password Validation Error Messages**
    - **Validates: Requirements 4.6**

  - [x]* 11.4 Write property test for UID generator
    - **Property 6: UID Generation Uniqueness**
    - **Validates: Requirements 3.3**

  - [x] 11.5 Implement validation utilities
    - Create validatePostContent function
    - Create validateUID function
    - Return ValidationError objects with English and Japanese messages
    - _Requirements: 3.1, 3.6, 7.1, 10.1, 10.2_

  - [x] 11.6 Implement error handling utilities
    - Create APIError class
    - Create handleAPIError function
    - Create ErrorDisplay component for user-facing error messages
    - _Requirements: All requirements (error handling is cross-cutting)_

- [x] 12. Frontend authentication hooks and state management / フロントエンド認証フックと状態管理
  - [x] 12.1 Implement useAuth hook
    - Create hook for authentication state management
    - Implement guest session creation on first access
    - Implement user registration with UID validation
    - Implement user login
    - Store session in LocalStorage with Cookie fallback
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 10.1, 10.2_

  - [x]* 12.2 Write property tests for useAuth
    - **Property 3: Session Persistence Round-Trip (LocalStorage)**
    - **Validates: Requirements 2.2**
    - **Property 4: Cookie Session Persistence Round-Trip**
    - **Validates: Requirements 2.3**

  - [x]* 12.3 Write unit tests for useAuth edge cases
    - Test guest session creation
    - Test UID collision handling
    - Test LocalStorage fallback to Cookie

- [x] 13. Frontend theme management / フロントエンドテーマ管理
  - [x] 13.1 Implement useTheme hook
    - Create hook for theme selection and persistence
    - Load theme from LocalStorage on mount
    - Save theme to LocalStorage on change
    - Apply theme instantly without page reload
    - _Requirements: 1.2, 1.3_

  - [x] 13.2 Implement ThemeSelector component
    - Create UI for selecting from four theme options
    - Use Tamagui components for cross-platform compatibility
    - Display theme preview or description
    - _Requirements: 1.1, 1.2, 10.5_

  - [x]* 13.3 Write property test for theme persistence
    - **Property 1: Theme Selection Persistence**
    - **Validates: Requirements 1.3**

- [x] 14. Frontend location handling / フロントエンド位置処理
  - [x] 14.1 Implement useLocation hook
    - Create hook for location data handling
    - Implement coordinate capture from browser geolocation API
    - Implement location detail level selection
    - Call backend API to convert coordinates to JIS code
    - _Requirements: 6.1, 6.3, 6.4, 6.5, 6.7_

  - [x] 14.2 Implement LocationPicker component
    - Create UI for optional location selection
    - Show location detail level selector for social issue posts
    - Show municipality-only option for personal concern posts
    - Include store name input for detailed social issue locations
    - Use Tamagui components for cross-platform compatibility
    - _Requirements: 6.1, 6.4, 6.5, 6.7, 10.5_

  - [x]* 14.3 Write unit tests for location handling
    - Test location detail level selection based on category
    - Test coordinate to JIS code conversion
    - Test store name input for social issue posts

- [x] 15. Frontend post management / フロントエンド投稿管理
  - [x] 15.1 Implement usePosts hook
    - Create hook for post data fetching and management
    - Implement post creation with location handling
    - Implement post listing with filtering
    - Implement post update and deletion
    - Handle moderation status in queries
    - _Requirements: 5.1, 5.2, 7.1, 7.2, 7.3, 7.4_

  - [x] 15.2 Implement PostCard component
    - Create UI for displaying post content
    - Apply category-specific color hue from theme
    - Display "under review" badge for pending posts
    - Display wavy underline (nami-sen) decoration on flagged text ranges for post author
    - Hide or redact flagged portions for other users when post is under review
    - Display location information based on category and detail level
    - Show municipality name only for personal concern or municipality-level social issue
    - Show store name and map link for detailed social issue posts
    - Show "no location" indicator when location is null
    - Use Tamagui components for cross-platform compatibility
    - _Requirements: 1.8, 1.9, 5.2, 5.11, 5.12, 6.9, 6.10, 6.11, 6.12, 6.13, 10.5_

  - [x]* 15.3 Write property tests for post display
    - **Property 13: Under Review Badge Display**
    - **Validates: Requirements 5.2**
    - **Property 24: Personal Concern Location Display**
    - **Validates: Requirements 6.9**
    - **Property 25: Social Issue Detailed Location Display**
    - **Validates: Requirements 6.10**
    - **Property 26: Social Issue Municipality Location Display**
    - **Validates: Requirements 6.11**
    - **Property 27: No Location Indicator Display**
    - **Validates: Requirements 6.12**
    - **Property 28: Map Link Conditional Display**
    - **Validates: Requirements 6.13**

- [x] 16. Frontend reaction management / フロントエンドリアクション管理
  - [x] 16.1 Implement ReactionButton component
    - Create UI for adding reactions to posts
    - Support predefined and custom reaction types
    - Display reaction counts without exposing user identities
    - Show pending status for custom reactions
    - Use Tamagui components for cross-platform compatibility
    - _Requirements: 5.6, 5.7, 5.8, 8.5, 10.5_

  - [x]* 16.2 Write property test for reaction visibility
    - **Property 15: Pending Tag Visibility to Creator**
    - **Validates: Requirements 5.4, 5.5**

- [x] 17. Frontend pages and routing / フロントエンドページとルーティング
  - [x] 17.1 Implement HomePage
    - Create main feed page displaying posts
    - Integrate PostCard components
    - Add filtering by category
    - Show guest access without registration prompts
    - _Requirements: 2.5, 7.2_

  - [x] 17.2 Implement PostPage
    - Create page for creating new posts
    - Integrate LocationPicker component
    - Add category selection
    - Add content input with validation
    - _Requirements: 5.1, 6.1, 6.4, 7.1_

  - [x] 17.3 Implement ProfilePage
    - Create page for user settings
    - Integrate ThemeSelector component
    - Add UID display and password change
    - Show security level selection
    - _Requirements: 1.1, 1.2, 4.1, 4.7_

  - [x] 17.4 Set up routing
    - Configure React Router or similar
    - Define routes for HomePage, PostPage, ProfilePage
    - Add navigation components
    - _Requirements: All requirements (navigation infrastructure)_

- [x] 18. Frontend API client / フロントエンドAPIクライアント
  - [x] 18.1 Implement API client with retry logic
    - Create APIClient class with all endpoint methods
    - Implement retry logic with exponential backoff
    - Implement graceful degradation with local caching
    - Handle network errors and API errors
    - _Requirements: All requirements (API communication)_

  - [x]* 18.2 Write unit tests for API client
    - Test retry logic
    - Test error handling
    - Test cache fallback

- [x] 19. Checkpoint - Frontend core features complete / チェックポイント - フロントエンドコア機能完了
  - Ensure all frontend tests pass, ask the user if questions arise.

- [x] 20. Monetization infrastructure / 収益化インフラストラクチャ
  - [x] 20.1 Implement advertising placement areas in frontend
    - Reserve designated areas in UI for context-based ads
    - Ensure ads don't interfere with core functionality
    - _Requirements: 9.4_

  - [x] 20.2 Implement donation/support button
    - Create UI component for donation button
    - Integrate with payment provider (placeholder for now)
    - _Requirements: 9.5_

  - [x] 20.3 Implement ad impression logging in backend
    - Create logging system that doesn't track individual users
    - Store aggregated impression data
    - _Requirements: 9.6_

  - [x]* 20.4 Write property test for ad impression anonymity
    - **Property 31: Ad Impression Logging Anonymity**
    - **Validates: Requirements 9.6**

- [x] 21. Cross-project integration preparation / プロジェクト間統合準備
  - [x] 21.1 Add indexes for cross-project queries
    - Create indexes on JIS_Code fields for efficient joins
    - Create indexes on UID fields for efficient joins
    - _Requirements: 14.3, 14.4_

  - [x] 21.2 Design API responses for data federation
    - Ensure API responses include necessary fields for federation
    - Document API schema for external integration
    - _Requirements: 14.1, 14.2, 14.5_

- [x] 22. Final integration and end-to-end testing / 最終統合とエンドツーエンドテスト
  - [x] 22.1 Wire all components together
    - Connect frontend to backend APIs
    - Verify all features work end-to-end
    - Test guest flow and registered user flow
    - _Requirements: All requirements_

  - [x]* 22.2 Write integration tests
    - Test complete user journeys (guest to registered user)
    - Test post creation with various location configurations
    - Test moderation workflow
    - Test theme switching across sessions

  - [x] 22.3 Final checkpoint - Ensure all tests pass
    - Ensure all tests pass, ask the user if questions arise.

## Notes / 注記

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation
- Property tests validate universal correctness properties (36 total properties)
- Unit tests validate specific examples and edge cases
- Implementation uses TypeScript for frontend and Go for backend as specified in design
- All business logic is separated into hooks and utilities for cross-platform reusability
