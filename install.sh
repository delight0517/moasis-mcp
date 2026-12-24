#!/usr/bin/env bash
set -euo pipefail

INSTALL_DIR="${MOASIS_INSTALL_DIR:-$HOME/.local/share/moasis-mcp}"
LIBRARY_PATH="${MOASIS_LIBRARY_PATH:-$HOME/.moasis/release_library.json}"
SOURCE_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

command -v node >/dev/null 2>&1 || { echo "Node.js 18+ is required."; exit 1; }
command -v npm >/dev/null 2>&1 || { echo "npm is required."; exit 1; }

mkdir -p "$INSTALL_DIR/src" "$(dirname "$LIBRARY_PATH")"
cp "$SOURCE_DIR/package.json" "$INSTALL_DIR/package.json"
cp "$SOURCE_DIR/server.mjs" "$INSTALL_DIR/server.mjs"
cp "$SOURCE_DIR/src/threef-bridge.mjs" "$INSTALL_DIR/src/threef-bridge.mjs"
cp "$SOURCE_DIR/src/catalog.mjs" "$INSTALL_DIR/src/catalog.mjs"
cp "$SOURCE_DIR/src/work.mjs" "$INSTALL_DIR/src/work.mjs"
[ -f "$SOURCE_DIR/README.md" ] && cp "$SOURCE_DIR/README.md" "$INSTALL_DIR/README.md"
[ -f "$SOURCE_DIR/LICENSE" ] && cp "$SOURCE_DIR/LICENSE" "$INSTALL_DIR/LICENSE"
[ -f "$SOURCE_DIR/uninstall.sh" ] && cp "$SOURCE_DIR/uninstall.sh" "$INSTALL_DIR/uninstall.sh"

(cd "$INSTALL_DIR" && npm install --omit=dev --no-audit --no-fund)

node - "$INSTALL_DIR/server.mjs" "$LIBRARY_PATH" <<'EOF'
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const [serverPath, libraryPath] = process.argv.slice(2);
const entry = {
  command: 'node',
  args: [serverPath],
  env: { MOASIS_LIBRARY_PATH: libraryPath }
};

const targets = [
  { name: 'Antigravity', file: path.join(os.homedir(), '.gemini', 'antigravity', 'mcp_config.json'), create: true },
  { name: 'Cursor', file: path.join(os.homedir(), '.cursor', 'mcp.json'), create: false }
];

for (const t of targets) {
  if (!fs.existsSync(t.file) && !t.create && !fs.existsSync(path.dirname(t.file))) continue;
  fs.mkdirSync(path.dirname(t.file), { recursive: true });
  let cfg = {};
  if (fs.existsSync(t.file)) {
    const raw = fs.readFileSync(t.file, 'utf8').trim();
    if (raw) cfg = JSON.parse(raw);
  }
  cfg.mcpServers = cfg.mcpServers || {};
  cfg.mcpServers.moasis = entry;
  fs.writeFileSync(t.file, JSON.stringify(cfg, null, 2) + '\n', 'utf8');
  console.log(`[moasis-mcp] Registered in ${t.name}: ${t.file}`);
}
EOF

echo "[moasis-mcp] Install complete! Restart your MCP client to load 'moasis'."
