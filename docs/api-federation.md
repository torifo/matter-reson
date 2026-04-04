# Matter-Reson — Cross-Project Data Federation API
# クロスプロジェクト データフェデレーション API ドキュメント
# Req: 14.1, 14.2, 14.5

## Overview / 概要

Matter-Reson exposes aggregated, anonymized data for federation with external projects (e.g., Project B).
All endpoints return data grouped by 5-digit JIS code and post category — **no individual user_id is ever exposed**.

## Base URL
```
https://<host>/api/v1
```

---

## Endpoints for Cross-Project Integration / 連携エンドポイント

### GET /api/v1/analytics/aggregated

Returns post counts grouped by JIS code, category, and time period.
Suitable for joining with regional datasets in external projects.

**Query parameters:**

| Parameter | Type   | Description                              |
|-----------|--------|------------------------------------------|
| jisCode   | string | 5-digit JIS municipality code (e.g. "13101") |
| category  | string | `social_issue` or `personal_concern`     |
| period    | string | `day`, `week`, `month` (default: `month`) |

**Response:**

```json
[
  {
    "jisCode": "13101",
    "category": "social_issue",
    "period": "2024-01",
    "count": 42
  }
]
```

> **Privacy guarantee**: No `user_id` or `session_id` is present in any response.
> Req: 14.5, 9.1, 9.2

---

### GET /api/v1/posts

Returns approved posts with location data for regional filtering.

**Query parameters:**

| Parameter | Type   | Description                              |
|-----------|--------|------------------------------------------|
| jisCode   | string | Filter by municipality JIS code          |
| category  | string | Filter by category                       |

**Response (per post):**

```json
{
  "postId": "uuid",
  "category": "social_issue",
  "moderationStatus": "approved",
  "locationJisCode": "13101",
  "locationDetailLevel": "municipality",
  "createdAt": "2024-01-15T09:00:00Z",
  "updatedAt": "2024-01-15T09:00:00Z"
}
```

> `userId` is included in the response for ownership checks within Matter-Reson,
> but it is an opaque UUID — not the user's UID (their human-readable identifier).
> Req: 14.1, 14.2

---

## JIS Code Format / JIS コードフォーマット

All location data uses **5-digit zero-padded JIS municipality codes** (全国地方公共団体コード).

- Format: `"DDDDD"` where D is a digit, e.g. `"13101"` (千代田区)
- Always exactly 5 characters
- Source: 国土地理院 reverse geocoder API
- Req: 14.6, 14.7

```
13101 → 東京都 千代田区
27100 → 大阪府 大阪市
01101 → 北海道 札幌市中央区
```

---

## Database Indexes for Federation Queries / フェデレーション用インデックス

The following composite indexes are optimized for cross-project JOIN queries:

```sql
-- JIS code + category lookup (Project B regional queries)
idx_posts_jis_code_category ON posts(location_jis_code, category)

-- UID lookup (cross-project user federation)
idx_users_uid_guest ON users(uid, is_guest)

-- Base JIS code index
idx_posts_location_jis_code ON posts(location_jis_code)
```

Req: 14.3, 14.4

---

## Authentication / 認証

All API endpoints require a session token:

```
X-Session-ID: <session_id>
```

or:

```
Authorization: Bearer <session_id>
```

Guest sessions are auto-created on first access and are valid for read operations.
