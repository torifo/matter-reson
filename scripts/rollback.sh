#!/bin/bash
# Matter-Reson — ロールバックスクリプト
# 使用方法:
#   ./scripts/rollback.sh                    # 対話的にバージョンを選択
#   ./scripts/rollback.sh [version]          # 特定バージョンにロールバック
#   ./scripts/rollback.sh [version] web      # webのみ

set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

REGISTRY="ghcr.io/torifo"
WEB_IMAGE="matter-reson-web"
API_IMAGE="matter-reson-api"
DEPLOY_LOG=".deploy-history/deployments.log"

echo -e "${GREEN}=== Matter-Reson Rollback ===${NC}"
echo ""

[ ! -f "$DEPLOY_LOG" ] && { echo -e "${RED}デプロイ履歴がありません${NC}"; exit 1; }

PREV_WEB=$(docker inspect --format='{{.Config.Image}}' matter-reson-web 2>/dev/null || echo "none")
PREV_API=$(docker inspect --format='{{.Config.Image}}' matter-reson-api 2>/dev/null || echo "none")

echo -e "${YELLOW}現在のバージョン:${NC}"
echo "  Web: $PREV_WEB"
echo "  API: $PREV_API"
echo ""

if [ -z "$1" ]; then
    echo -e "${YELLOW}直近のデプロイ履歴:${NC}"
    tail -10 $DEPLOY_LOG | nl
    echo ""
    read -p "ロールバック先バージョンを入力 (cancel でキャンセル): " ROLLBACK_VERSION
    [ "$ROLLBACK_VERSION" = "cancel" ] && { echo -e "${YELLOW}キャンセルしました${NC}"; exit 0; }
else
    ROLLBACK_VERSION=$1
fi

TARGET=${2:-all}

echo -e "${BLUE}ロールバック先: ${ROLLBACK_VERSION} / 対象: ${TARGET}${NC}"
echo ""
read -p "続行しますか? (y/n): " -n 1 -r
echo
[[ ! $REPLY =~ ^[Yy]$ ]] && { echo -e "${YELLOW}キャンセルしました${NC}"; exit 0; }

check_and_pull() {
    local image=$1
    local version=$2
    echo -e "${YELLOW}${image}:${version} を確認中...${NC}"
    if docker manifest inspect "${REGISTRY}/${image}:${version}" >/dev/null 2>&1; then
        docker pull "${REGISTRY}/${image}:${version}"
        docker tag "${REGISTRY}/${image}:${version}" "${REGISTRY}/${image}:latest"
        return 0
    else
        echo -e "${RED}✗ ${image}:${version} が見つかりません${NC}"
        return 1
    fi
}

SUCCESS=true

if [ "$TARGET" = "web" ] || [ "$TARGET" = "all" ]; then
    if check_and_pull "$WEB_IMAGE" "$ROLLBACK_VERSION"; then
        docker compose -f docker-compose.prod.yml --env-file .env.production stop web
        docker compose -f docker-compose.prod.yml --env-file .env.production rm -f web
        docker compose -f docker-compose.prod.yml --env-file .env.production up -d web
        echo -e "${GREEN}✓ Web ロールバック完了${NC}"
    else
        SUCCESS=false
    fi
fi

if [ "$TARGET" = "api" ] || [ "$TARGET" = "all" ]; then
    if check_and_pull "$API_IMAGE" "$ROLLBACK_VERSION"; then
        docker compose -f docker-compose.prod.yml --env-file .env.production stop api
        docker compose -f docker-compose.prod.yml --env-file .env.production rm -f api
        docker compose -f docker-compose.prod.yml --env-file .env.production up -d api
        echo -e "${GREEN}✓ API ロールバック完了${NC}"
    else
        SUCCESS=false
    fi
fi

STATUS=$( [ "$SUCCESS" = true ] && echo "SUCCESS" || echo "FAILED" )
echo "$(date '+%Y-%m-%d %H:%M:%S') | Rollback to ${ROLLBACK_VERSION} | ${TARGET} | ${STATUS}" >> $DEPLOY_LOG

echo ""
echo -e "${GREEN}=== ロールバック完了 ===${NC}"
docker ps --filter "name=matter-reson" --format "table {{.Names}}\t{{.Status}}\t{{.Image}}"
