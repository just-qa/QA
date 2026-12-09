#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

MODE="${1:---all}"

usage() {
  cat <<EOF
Usage: $(basename "$0") [--ui | --api | --all | --help]

  --ui     Run TypeScript check and Playwright UI/a11y suite
  --api    Run Python pytest endpoint & header suite
  --all    Run both UI and API suites (default)
EOF
}

run_ui() {
  echo "==> Running TypeScript check & Playwright suite"
  npm run typecheck
  npm test
}

run_api() {
  echo "==> Running Python API suite"
  if [[ -x "$ROOT_DIR/.venv/bin/pytest" ]]; then
    "$ROOT_DIR/.venv/bin/pytest" -v api-tests/
  elif command -v pytest >/dev/null 2>&1; then
    pytest -v api-tests/
  else
    python3 -m pytest -v api-tests/
  fi
}

case "$MODE" in
  --ui)   run_ui ;;
  --api)  run_api ;;
  --all)  run_ui; run_api ;;
  -h|--help) usage ;;
  *)
    echo "Unknown flag: $MODE" >&2
    usage >&2
    exit 2
    ;;
esac
