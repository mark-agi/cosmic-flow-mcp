#!/usr/bin/env bash
set -euo pipefail

INSTALL_DIR="${COSMICFLOW_MCP_DIR:-$HOME/.cosmicflow-mcp}"
REPO_URL="https://github.com/mark-agi/cosmic-flow-mcp.git"

echo "[cosmic-flow-mcp] Installing into $INSTALL_DIR ..."

if ! command -v node >/dev/null 2>&1; then
  echo "[cosmic-flow-mcp] Error: Node.js >= 18 is required. Install from https://nodejs.org/" >&2
  exit 1
fi

if [ -d "$INSTALL_DIR/.git" ]; then
  git -C "$INSTALL_DIR" pull --ff-only
else
  rm -rf "$INSTALL_DIR"
  git clone --depth 1 "$REPO_URL" "$INSTALL_DIR"
fi

node "$INSTALL_DIR/bin/setup.mjs" "$@"
