#!/usr/bin/env bash
set -euo pipefail

INSTALL_DIR="${MOASIS_INSTALL_DIR:-$HOME/.local/share/moasis-mcp}"
PURGE_DATA="${1:-}"

node - <<'EOF'
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const files = [
  path.join(os.homedir(), '.gemini', 'antigravity', 'mcp_config.json'),
  path.join(os.homedir(), '.cursor', 'mcp.json')
];

for (const file of files) {
  if (!fs.existsSync(file)) continue;
  const raw = fs.readFileSync(file, 'utf8').trim();
  if (!raw) continue;
  const cfg = JSON.parse(raw);
  if (cfg.mcpServers && cfg.mcpServers.moasis) {
    delete cfg.mcpServers.moasis;
    fs.writeFileSync(file, JSON.stringify(cfg, null, 2) + '\n', 'utf8');
    console.log(`[moasis-mcp] Removed 'moasis' from ${file}`);
  }
}
EOF

if [ -d "$INSTALL_DIR" ]; then
  rm -rf "$INSTALL_DIR"
  echo "[moasis-mcp] Removed install directory: $INSTALL_DIR"
fi

if [ "$PURGE_DATA" = "--purge-data" ] && [ -d "$HOME/.moasis" ]; then
  rm -rf "$HOME/.moasis"
  echo "[moasis-mcp] Purged release library data: $HOME/.moasis"
elif [ -d "$HOME/.moasis" ]; then
  echo "[moasis-mcp] Preserved release library data at $HOME/.moasis (pass --purge-data to delete)."
fi

echo "[moasis-mcp] Uninstall complete."
