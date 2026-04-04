#!/bin/bash
# Matter-Reson — Docker イメージ ビルド & プッシュ
# 使用方法: ./scripts/build-and-push.sh [web|api|all] [version]
#   例: ./scripts/build-and-push.sh all v0.1.0
#   例: ./scripts/build-and-push.sh web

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

# WSL2高速化: Linux側ファイルシステムでビルド
LINUX_BUILD_DIR="$HOME/matter-reson-build"
CURRENT_DIR=$(pwd)

# ── タグ生成 ──────────────────────────────────────────────────
DATETIME=$(date +%Y%m%d-%H%M)
GIT_SHA=$(git rev-parse --short HEAD 2>/dev/null || echo "nogit")
SEMVER=${2:-}  # 第2引数でセマンティックバージョンを指定

TARGET=${1:-all}

echo -e "${GREEN}=== Matter-Reson Docker Build & Push ===${NC}"
echo -e "${BLUE}Target:   ${TARGET}${NC}"
echo -e "${BLUE}Datetime: ${DATETIME}${NC}"
echo -e "${BLUE}Git SHA:  ${GIT_SHA}${NC}"
[[ -n "$SEMVER" ]] && echo -e "${BLUE}Semver:   ${SEMVER}${NC}"
echo ""

# ── ghcr.io 認証確認 ──────────────────────────────────────────
if ! grep -q "ghcr.io" ~/.docker/config.json 2>/dev/null; then
    echo -e "${RED}ghcr.io に未ログインです${NC}"
    echo "先に実行してください:"
    echo "  echo \$GITHUB_TOKEN | docker login ghcr.io -u torifo --password-stdin"
    echo ""
    read -p "そのまま続行しますか? (y/n): " -n 1 -r
    echo
    [[ ! $REPLY =~ ^[Yy]$ ]] && exit 1
else
    echo -e "${GREEN}✓ ghcr.io 認証済み${NC}"
fi

# ── WSL2最適化: Windows mountの場合はLinux FSへrsync ─────────
sync_to_linux() {
    if [[ $(pwd) == /mnt/* ]]; then
        echo -e "${YELLOW}WSL2 Windows mount 検出 → Linux FSへrsync中...${NC}"
        mkdir -p "${LINUX_BUILD_DIR}"
        rsync -a --delete \
            --exclude='.git' \
            --exclude='frontend/node_modules' \
            --exclude='backend/tmp' \
            "${CURRENT_DIR}/" "${LINUX_BUILD_DIR}/"
        echo -e "${GREEN}✓ rsync完了: ${LINUX_BUILD_DIR}${NC}"
        BUILD_ROOT="${LINUX_BUILD_DIR}"
    else
        BUILD_ROOT="${CURRENT_DIR}"
    fi
}

# ── タグリスト生成 ────────────────────────────────────────────
make_tags() {
    local image=$1
    local tags="-t ${REGISTRY}/${image}:latest -t ${REGISTRY}/${image}:${DATETIME} -t ${REGISTRY}/${image}:${GIT_SHA}"
    [[ -n "$SEMVER" ]] && tags+=" -t ${REGISTRY}/${image}:${SEMVER}"
    echo "$tags"
}

push_tags() {
    local image=$1
    docker push "${REGISTRY}/${image}:latest"
    docker push "${REGISTRY}/${image}:${DATETIME}"
    docker push "${REGISTRY}/${image}:${GIT_SHA}"
    [[ -n "$SEMVER" ]] && docker push "${REGISTRY}/${image}:${SEMVER}"
}

print_tags() {
    local image=$1
    echo -e "  ${GREEN}✓${NC} ${REGISTRY}/${image}:latest"
    echo -e "  ${GREEN}✓${NC} ${REGISTRY}/${image}:${DATETIME}"
    echo -e "  ${GREEN}✓${NC} ${REGISTRY}/${image}:${GIT_SHA}"
    [[ -n "$SEMVER" ]] && echo -e "  ${GREEN}✓${NC} ${REGISTRY}/${image}:${SEMVER}"
}

# ── Web (フロントエンド) ──────────────────────────────────────
build_web() {
    echo -e "${GREEN}=== Web (フロントエンド) ビルド ===${NC}"
    local tags
    tags=$(make_tags "$WEB_IMAGE")

    docker build \
        $tags \
        "${BUILD_ROOT}/frontend"

    echo -e "${GREEN}=== Web プッシュ ===${NC}"
    push_tags "$WEB_IMAGE"
    print_tags "$WEB_IMAGE"
}

# ── API (バックエンド Go) ─────────────────────────────────────
build_api() {
    echo -e "${GREEN}=== API (バックエンド) ビルド ===${NC}"
    local tags
    tags=$(make_tags "$API_IMAGE")

    docker build \
        $tags \
        "${BUILD_ROOT}/backend"

    echo -e "${GREEN}=== API プッシュ ===${NC}"
    push_tags "$API_IMAGE"
    print_tags "$API_IMAGE"
}

# ── メイン ────────────────────────────────────────────────────
sync_to_linux

case $TARGET in
    web)
        build_web
        ;;
    api)
        build_api
        ;;
    all)
        build_api
        echo ""
        build_web
        ;;
    *)
        echo -e "${RED}Error: 無効なターゲット '$TARGET'${NC}"
        echo "使用方法: $0 [web|api|all] [semver]"
        exit 1
        ;;
esac

# ── デプロイ履歴 ──────────────────────────────────────────────
mkdir -p .deploy-history
echo "${DATETIME} | ${GIT_SHA} | ${SEMVER:-no-semver} | ${TARGET} | $(git log -1 --pretty=%s 2>/dev/null || echo '-')" \
    >> .deploy-history/builds.log

# ── サマリー ──────────────────────────────────────────────────
echo ""
echo -e "${GREEN}=== ビルド完了 ===${NC}"
echo -e "${BLUE}Datetime: ${DATETIME} / Git SHA: ${GIT_SHA}${NC}"
[[ -n "$SEMVER" ]] && echo -e "${BLUE}Semver:   ${SEMVER}${NC}"
echo ""
echo -e "${YELLOW}VPSでデプロイするには:${NC}"
echo "  ./scripts/deploy.sh latest"
[[ -n "$SEMVER" ]] && echo "  ./scripts/deploy.sh ${SEMVER}"
