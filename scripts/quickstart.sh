#!/usr/bin/env bash
set -euo pipefail

SKILL_ID="147"
SKILL_SLUG="dvo-cdn-media-image-optimization"
REPO_URL="https://github.com/vbc-official/dvo-cdn-media-image-optimization.git"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

show_help() {
  cat <<EOF
Usage: bash scripts/quickstart.sh [--info | --inputs | --checklist | --template FILE | --validate FILE | --install DIR]
Skill: [${SKILL_ID}] ${SKILL_SLUG}
EOF
}

show_info() {
  printf 'Skill ID: %s\n' "${SKILL_ID}"
  printf 'Slug:     %s\n' "${SKILL_SLUG}"
  printf 'Repo:     %s\n' "${REPO_URL}"
}

show_inputs() {
  printf 'Required inputs for %s:\n' "${SKILL_SLUG}"
  printf '  - %s: %s\n' "Origin & CDN Stack" "Object storage (S3/R2/GCS) and CDN/Transformer (Cloudflare Images, CloudFront+Lambda, Imgproxy)."
  printf '  - %s: %s\n' "Target Breakpoints & Formats" "Responsive widths (e.g., 320, 640, 1024, 1600), quality targets, and AVIF/WebP support."
  printf '  - %s: %s\n' "Security & Abuse Controls" "Allowed source domains, max width/height, and HMAC URL signing if public."
  printf '  - %s: %s\n' "Cache Policy" "Edge TTL, browser TTL, and stale-while-revalidate rules."
}

show_checklist() {
  printf 'Verification checklist for %s:\n' "${SKILL_SLUG}"
  printf '%s\n' "1. [ ] Edge/CDN image transform config with width allowlist or HMAC signing"
  printf '%s\n' "2. [ ] Normalized CDN cache key configuration supporting AVIF/WebP"
  printf '%s\n' "3. [ ] Immutable Cache-Control headers and EXIF stripping enabled"
  printf '%s\n' "4. [ ] Verified payload size reduction and cache HIT headers across formats"
}

MODE="${1:---info}"
case "${MODE}" in
  --help|-h) show_help ;;
  --info) show_info ;;
  --inputs) show_inputs ;;
  --checklist) show_checklist ;;
  --template)
    OUT_FILE="${2:-input-template.json}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --template "${OUT_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --template "${OUT_FILE}"; fi
    ;;
  --validate)
    IN_FILE="${2:?Missing input JSON file path}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --validate "${IN_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --validate "${IN_FILE}"; fi
    ;;
  --install)
    TARGET_DIR="${2:-.agents/skills/${SKILL_SLUG}}"
    git clone "${REPO_URL}" "${TARGET_DIR}"
    ;;
  *)
    show_help
    exit 1
    ;;
esac
