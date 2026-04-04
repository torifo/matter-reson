#!/bin/bash
# Matter-Reson — VPS デプロイスクリプト
# 使用方法:
#   ./scripts/deploy.sh [version] [web|api|all]
#   例: ./scripts/deploy.sh latest all
#   例: ./scripts/deploy.sh 20260404-1622 api

set -e

# ── カラー ────────────────────────────────────────────────────
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# ── 設定 ──────────────────────────────────────────────────────
REGISTRY="ghcr.io/torifo"
WEB_IMAGE="matter-reson-web"
API_IMAGE="matter-reson-api"
COMPOSE_FILE="docker-compose.prod.yml"
ENV_FILE=".env.production"

VERSION=${1:-latest}
TARGET=${2:-all}

echo -e "${GREEN}=== Matter-Reson Production Deploy ===${NC}"
echo -e "${BLUE}Version: ${VERSION}${NC}"
echo -e "${BLUE}Target:  ${TARGET}${NC}"
echo ""

# ── 環境ファイル確認 ──────────────────────────────────────────
if [ ! -f "$ENV_FILE" ]; then
    echo -e "${RED}Error: ${ENV_FILE} が見つかりません${NC}"
    echo ".env.production.example をコピーして設定してください"
    exit 1
fi

# ── 現在のバージョン記録 ──────────────────────────────────────
PREV_WEB=$(docker inspect --format='{{.Config.Image}}' matter-reson-web 2>/dev/null || echo "none")
PREV_API=$(docker inspect --format='{{.Config.Image}}' matter-reson-api 2>/dev/null || echo "none")

echo -e "${YELLOW}現在のバージョン:${NC}"
echo "  Web: $PREV_WEB"
echo "  API: $PREV_API"
echo ""

read -p "デプロイを続行しますか? (y/n): " -n 1 -r
echo
[[ ! $REPLY =~ ^[Yy]$ ]] && { echo -e "${YELLOW}キャンセルしました${NC}"; exit 0; }

# ── イメージプル ──────────────────────────────────────────────
pull_images() {
    if [ "$TARGET" = "web" ] || [ "$TARGET" = "all" ]; then
        echo -e "${GREEN}Web イメージをプル: ${VERSION}${NC}"
        docker pull "${REGISTRY}/${WEB_IMAGE}:${VERSION}"
        [[ "$VERSION" != "latest" ]] && \
            docker tag "${REGISTRY}/${WEB_IMAGE}:${VERSION}" "${REGISTRY}/${WEB_IMAGE}:latest"
    fi
    if [ "$TARGET" = "api" ] || [ "$TARGET" = "all" ]; then
        echo -e "${GREEN}API イメージをプル: ${VERSION}${NC}"
        docker pull "${REGISTRY}/${API_IMAGE}:${VERSION}"
        [[ "$VERSION" != "latest" ]] && \
            docker tag "${REGISTRY}/${API_IMAGE}:${VERSION}" "${REGISTRY}/${API_IMAGE}:latest"
    fi
}

# ── コンテナ再起動 ────────────────────────────────────────────
restart_containers() {
    if [ "$TARGET" = "web" ] || [ "$TARGET" = "all" ]; then
        echo -e "${GREEN}Web コンテナ再起動...${NC}"
        docker compose -f $COMPOSE_FILE --env-file $ENV_FILE stop web
        docker compose -f $COMPOSE_FILE --env-file $ENV_FILE rm -f web
        docker compose -f $COMPOSE_FILE --env-file $ENV_FILE up -d web
    fi
    if [ "$TARGET" = "api" ] || [ "$TARGET" = "all" ]; then
        echo -e "${GREEN}API コンテナ再起動...${NC}"
        docker compose -f $COMPOSE_FILE --env-file $ENV_FILE stop api
        docker compose -f $COMPOSE_FILE --env-file $ENV_FILE rm -f api
        docker compose -f $COMPOSE_FILE --env-file $ENV_FILE up -d api
    fi
}

# ── DB初期化 (初回のみ) ───────────────────────────────────────
init_db() {
    echo -e "${YELLOW}DB が未初期化の場合はスキーマを適用します...${NC}"
    # DBコンテナが起動済みかチェック
    if ! docker ps -q -f name=matter-reson-db | grep -q .; then
        echo -e "${GREEN}DB コンテナを起動...${NC}"
        docker compose -f $COMPOSE_FILE --env-file $ENV_FILE up -d db
        echo "DB起動待機中..."
        sleep 10
    fi
    # スキーマ適用 (既存テーブルがあればスキップ)
    docker exec matter-reson-db psql -U matter_reson -d matter_reson_production \
        -c "SELECT to_regclass('public.users');" 2>/dev/null | grep -q "users" || \
    docker exec -i matter-reson-db psql -U matter_reson -d matter_reson_production \
        < db/schema.sql && echo -e "${GREEN}✓ スキーマ適用完了${NC}" || \
        echo -e "${YELLOW}スキーマは適用済みです${NC}"
}

# ── ヘルスチェック ────────────────────────────────────────────
health_check() {
    echo -e "${GREEN}ヘルスチェック中 (15秒待機)...${NC}"
    sleep 15

    if [ "$TARGET" = "api" ] || [ "$TARGET" = "all" ]; then
        if docker exec matter-reson-api wget -qO- http://localhost:8080/api/v1/auth/session \
            --header="X-Session-ID: healthcheck" 2>/dev/null | grep -q "missing\|unauthorized\|session" || \
           docker exec matter-reson-api wget -qO/dev/null http://localhost:8080/ 2>/dev/null; then
            echo -e "${GREEN}✓ API 起動確認${NC}"
        else
            echo -e "${YELLOW}⚠ API ヘルスチェック未確認 (ログ確認: docker logs matter-reson-api)${NC}"
        fi
    fi

    if [ "$TARGET" = "web" ] || [ "$TARGET" = "all" ]; then
        if docker exec matter-reson-web wget -qO/dev/null http://localhost:80/ 2>/dev/null; then
            echo -e "${GREEN}✓ Web 起動確認${NC}"
        else
            echo -e "${YELLOW}⚠ Web ヘルスチェック未確認 (ログ確認: docker logs matter-reson-web)${NC}"
        fi
    fi
}

# ── 実行 ──────────────────────────────────────────────────────
pull_images
restart_containers
health_check

# ── デプロイ履歴 ──────────────────────────────────────────────
mkdir -p .deploy-history
echo "$(date '+%Y-%m-%d %H:%M:%S') | ${TARGET} | ${VERSION} | Prev: web=${PREV_WEB} api=${PREV_API}" \
    >> .deploy-history/deployments.log

# ── 完了 ──────────────────────────────────────────────────────
echo ""
echo -e "${GREEN}=== デプロイ完了 ===${NC}"
echo -e "${BLUE}Version: ${VERSION} / Target: ${TARGET}${NC}"
echo ""
echo -e "${YELLOW}ログ確認:${NC}"
[[ "$TARGET" == "api" || "$TARGET" == "all" ]] && echo "  docker logs -f matter-reson-api"
[[ "$TARGET" == "web" || "$TARGET" == "all" ]] && echo "  docker logs -f matter-reson-web"
echo ""
echo -e "${YELLOW}ロールバックするには:${NC}"
echo "  ./scripts/rollback.sh"
