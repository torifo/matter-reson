-- Matter-Reson Database Schema / Matter-Reson データベーススキーマ
-- Version: 1.0.0

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================
-- Users table / ユーザーテーブル
-- ============================================================
CREATE TABLE users (
    user_id     VARCHAR(255) PRIMARY KEY,
    uid         VARCHAR(20)  UNIQUE NOT NULL,
    password_hash VARCHAR(255),
    security_level VARCHAR(10) CHECK (security_level IN ('lv1', 'lv2', 'lv3')),
    is_guest    BOOLEAN      DEFAULT FALSE,
    created_at  TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
    last_login  TIMESTAMP    DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_uid      ON users(uid);
CREATE INDEX idx_users_is_guest ON users(is_guest);

-- ============================================================
-- Posts table / 投稿テーブル
-- ============================================================
CREATE TABLE posts (
    post_id              UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id              VARCHAR(255) NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    content              TEXT         NOT NULL,
    category             VARCHAR(50)  NOT NULL CHECK (category IN ('social_issue', 'personal_concern')),
    -- 5-digit zero-padded JIS code (e.g. "13101") for Project B integration
    location_jis_code    VARCHAR(5),
    location_store_name  VARCHAR(255),
    location_latitude    DECIMAL(10, 8),
    location_longitude   DECIMAL(11, 8),
    location_detail_level VARCHAR(20) CHECK (location_detail_level IN ('municipality', 'detailed')),
    moderation_status    VARCHAR(20)  DEFAULT 'pending' CHECK (moderation_status IN ('pending', 'approved', 'rejected')),
    -- Array of {startIndex, endIndex, reason} objects for AI-flagged content ranges
    flagged_ranges       JSONB,
    created_at           TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
    updated_at           TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,

    -- personal_concern posts cannot store detailed location data (privacy)
    -- Req: 6.3, 6.8, 11.9
    CONSTRAINT check_personal_concern_location
        CHECK (
            category != 'personal_concern' OR
            (location_store_name IS NULL AND location_latitude IS NULL AND location_longitude IS NULL)
        )
);

CREATE INDEX idx_posts_user_id           ON posts(user_id);
CREATE INDEX idx_posts_category          ON posts(category);
CREATE INDEX idx_posts_location_jis_code ON posts(location_jis_code);
CREATE INDEX idx_posts_created_at        ON posts(created_at);
CREATE INDEX idx_posts_moderation_status ON posts(moderation_status);

-- ============================================================
-- Reactions table / リアクションテーブル
-- ============================================================
CREATE TABLE reactions (
    reaction_id            UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id                UUID         NOT NULL REFERENCES posts(post_id) ON DELETE CASCADE,
    user_id                VARCHAR(255) NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    reaction_type          VARCHAR(50)  NOT NULL CHECK (reaction_type IN ('predefined', 'custom')),
    custom_reaction_content TEXT,
    moderation_status      VARCHAR(20)  DEFAULT 'pending' CHECK (moderation_status IN ('pending', 'approved', 'rejected')),
    created_at             TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,

    -- custom reactions must have content
    CONSTRAINT check_custom_reaction_content
        CHECK (
            reaction_type != 'custom' OR
            custom_reaction_content IS NOT NULL
        )
);

CREATE INDEX idx_reactions_post_id           ON reactions(post_id);
CREATE INDEX idx_reactions_user_id           ON reactions(user_id);
CREATE INDEX idx_reactions_reaction_type     ON reactions(reaction_type);
CREATE INDEX idx_reactions_moderation_status ON reactions(moderation_status);

-- Prevent guest users from adding the same reaction type to the same post twice
-- Req: 2.6, 8.6, 12.5
CREATE UNIQUE INDEX idx_reactions_guest_unique
    ON reactions(post_id, user_id, reaction_type)
    WHERE user_id IN (SELECT user_id FROM users WHERE is_guest = true);

-- ============================================================
-- Tags table / タグテーブル
-- ============================================================
CREATE TABLE tags (
    tag_id              UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    tag_name            VARCHAR(100) UNIQUE NOT NULL,
    tag_type            VARCHAR(20)  NOT NULL CHECK (tag_type IN ('system', 'custom')),
    moderation_status   VARCHAR(20)  DEFAULT 'approved' CHECK (moderation_status IN ('pending', 'approved', 'rejected')),
    created_by_user_id  VARCHAR(255) REFERENCES users(user_id) ON DELETE SET NULL,
    created_at          TIMESTAMP    DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_tags_tag_name          ON tags(tag_name);
CREATE INDEX idx_tags_tag_type          ON tags(tag_type);
CREATE INDEX idx_tags_moderation_status ON tags(moderation_status);

-- ============================================================
-- Post-Tags junction table / 投稿タグ中間テーブル
-- ============================================================
CREATE TABLE post_tags (
    post_id    UUID      NOT NULL REFERENCES posts(post_id) ON DELETE CASCADE,
    tag_id     UUID      NOT NULL REFERENCES tags(tag_id)  ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (post_id, tag_id)
);

CREATE INDEX idx_post_tags_post_id ON post_tags(post_id);
CREATE INDEX idx_post_tags_tag_id  ON post_tags(tag_id);

-- ============================================================
-- Sessions table / セッションテーブル
-- ============================================================
CREATE TABLE sessions (
    session_id   VARCHAR(255) PRIMARY KEY,
    user_id      VARCHAR(255) NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    session_data JSONB,
    expires_at   TIMESTAMP    NOT NULL,
    created_at   TIMESTAMP    DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_sessions_user_id    ON sessions(user_id);
CREATE INDEX idx_sessions_expires_at ON sessions(expires_at);

-- ============================================================
-- Cross-project integration indexes (Project B / Req: 14.3, 14.4)
-- ============================================================
CREATE INDEX idx_posts_jis_code_category ON posts(location_jis_code, category);
CREATE INDEX idx_users_uid_guest         ON users(uid, is_guest);

-- ============================================================
-- Trigger: auto-update posts.updated_at on row update
-- ============================================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_posts_updated_at
    BEFORE UPDATE ON posts
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
