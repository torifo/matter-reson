# Matter-Reson / マター・レゾン

匿名で「Matter（社会問題・個人の悩み）」を共有し、共鳴できる匿名プラットフォーム。

An anonymous platform to share and resonate with "Matters" — social issues and personal concerns.

---

## Tech Stack / 技術スタック

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + TypeScript + Vite + Tamagui |
| Backend | Go 1.22 (`net/http`) |
| Database | PostgreSQL 16 |
| Container | Docker + GitHub Container Registry |

---

## Features / 機能

- **匿名投稿** — ゲストセッション自動作成、登録不要で閲覧・投稿可能
- **2カテゴリ** — 社会問題（`social_issue`）/ 個人の悩み（`personal_concern`）
- **位置情報プライバシー** — 座標→JISコード変換（国土地理院API）、個人の悩みは市区町村レベルのみ
- **AIモデレーション** — 投稿・リアクションを審議キューで管理、著者のみ flagged 箇所を波線表示
- **4テーマ** — Standard Light/Dark、Universal Senior（WCAG AAA）、Universal Children
- **収益化** — コンテキスト広告枠・支援ボタン（匿名インプレッションログ）

---

## Project Structure / ディレクトリ構成

```
matter-reson/
├── backend/          # Go API サーバー
│   ├── cmd/server/   # エントリーポイント
│   ├── config/       # 設定・DB接続
│   ├── errors/       # AppError 型
│   ├── handlers/     # HTTP ハンドラー
│   ├── middleware/   # CORS・Auth・SecurityHeaders
│   ├── models/       # データモデル
│   └── services/     # ビジネスロジック・テスト
├── frontend/         # React フロントエンド
│   ├── src/
│   │   ├── components/  # UI コンポーネント
│   │   ├── hooks/       # カスタムフック
│   │   ├── pages/       # ページコンポーネント
│   │   ├── utils/       # ユーティリティ関数
│   │   └── __tests__/   # vitest テスト
│   ├── Dockerfile
│   └── nginx.conf
├── db/
│   └── schema.sql    # PostgreSQL スキーマ
├── scripts/
│   ├── build-and-push.sh  # ビルド & ghcr.io プッシュ
│   ├── deploy.sh          # VPS デプロイ
│   └── rollback.sh        # ロールバック
├── docker-compose.yml       # ローカル開発用 DB
└── docker-compose.prod.yml  # VPS 本番用
```

<!--
---

## Local Development / ローカル開発

### 1. DB起動

```bash
docker compose up -d
# PostgreSQL が localhost:54322 で起動、schema.sql が自動適用される
```

### 2. バックエンド起動

```bash
cd backend
cp .env.example .env  # DATABASE_URL を編集
go run ./cmd/server
# → http://localhost:8080
```

### 3. フロントエンド起動

```bash
cd frontend
npm install --legacy-peer-deps
npm run dev
# → http://localhost:3000 (/api は :8080 にプロキシ)
```

### 4. テスト実行

```bash
# Go
cd backend && go test ./services/...

# Frontend (vitest)
cd frontend && npm test
```

---

## Build & Deploy / ビルドとデプロイ

**WSL Ubuntu のネイティブFS上で実行してください（I/O速度のため）**

### ビルド & ghcr.io プッシュ

```bash
git pull

# ghcr.io ログイン（初回のみ）
echo $GITHUB_TOKEN | docker login ghcr.io -u torifo --password-stdin

# ビルド & プッシュ（semver は任意）
./scripts/build-and-push.sh all v0.1.0
```

生成されるタグ:
- `latest` — 常に最新
- `v0.1.0` — セマンティックバージョン
- `20260404-1943` — 日時
- `abc1234` — Git SHA

### VPS デプロイ

```bash
# 初回: .env.production を作成
cp .env.production.example .env.production
vi .env.production  # DB_PASSWORD, VIRTUAL_HOST を設定

./scripts/deploy.sh latest
```

### ロールバック

```bash
./scripts/rollback.sh              # 対話的に選択
./scripts/rollback.sh 20260404-1943  # バージョン指定
```

---

## Environment Variables / 環境変数

各 `.env.example` を参照してください。

| ファイル | 用途 |
|---------|------|
| `backend/.env.example` | バックエンドAPI設定 |
| `frontend/.env.example` | フロントエンド設定 |
| `.env.production.example` | VPS本番設定 |

---

## Container Images / コンテナイメージ

| Image | Description |
|-------|-------------|
| `ghcr.io/torifo/matter-reson-web` | フロントエンド (nginx) |
| `ghcr.io/torifo/matter-reson-api` | バックエンド (Go) |
-->

## ライセンス

© 2026 torifo. All rights reserved.

無断での利用・改変・再配布はできません。
