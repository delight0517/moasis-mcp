# Moasis MCP

**Moasis MCP** is an open-source Model Context Protocol (MCP) server for **tracking app releases** (Microsoft Store, GitHub Releases, etc.) and automating **Store portal workflows** through the [3F.Browser](https://github.com/delight0517) Windows Named Pipe bridge (`\\.\pipe\3F.Browser.OnlyChat.v1`).

## Features

- **Release Library Tracking (`~/.moasis/release_library.json`)**
  - `moasis_library_list` — List tracked apps, stages, step progress, and blockers.
  - `moasis_release_init` — Initialize or update a release checklist (`microsoft-store` or custom channel).
  - `moasis_release_get` — Inspect full release metadata, steps, artifacts, and history.
  - `moasis_step_update` — Record progress, evidence, blockers, and `currentStage`.
  - `moasis_artifact_record` — Compute SHA-256 and Windows Authenticode signing status (`.exe`, `.msix`, `.msixbundle`, `.msi`) and attach artifacts.
- **Shared App Catalog (`~/.moasis/app_catalog.json`, or `MOASIS_CATALOG_PATH`)**
  - `moasis_catalog_list` / `moasis_catalog_get` — Every app, tool and open-source project with status, repos, reusable tech and next action.
  - `moasis_catalog_upsert` — Update only the fields that were verified. The previous file is kept as `.bak`.
  - `moasis_catalog_overview` — Shared tech, priority order, blockers with their age, latest results and gaps. Secom Career Desk reads the same file.
- **Service status**
  - `moasis_service_status` — GitHub and Cloudflare public status (no login). Use it first when a check, build or deploy fails for no clear reason.
- **3F.Browser Store Automation (Windows)**
  - `moasis_browser_status` — Inspect live tabs and Named Pipe bridge status.
  - `moasis_browser_open_store` — Open Partner Center / MS Store / GitHub Releases on the user's main screen (`activate=true`, `agentOwned=false` by default).
  - `moasis_browser_aria` / `moasis_browser_read` / `moasis_browser_act` — Compact ARIA tree reading, text extraction, and UI actions.
  - `moasis_browser_vault_list` / `moasis_browser_vault_save` / `moasis_browser_auto_login` — Windows DPAPI credential & TOTP auto-login with automatic main-screen surfacing when manual verification is required.

## Requirements

- **Node.js 18+** (`node`, `npm`)
- *(Optional, for browser automation)* **3F.Browser** on Windows with the AI/OnlyChat Named Pipe bridge enabled.

---

## Install

### Claude Code plugin

```
/plugin marketplace add delight0517/moasis-mcp
/plugin install moasis@moasis
```

Needs Node.js 18+ and git on the machine. Store browser tools work on Windows with 3F.Browser only.

---

### Windows (PowerShell)

```powershell
git clone https://github.com/delight0517/moasis-mcp.git
cd moasis-mcp
.\install.ps1
```

What `install.ps1` does:
1. Copies `moasis-mcp` to `%LOCALAPPDATA%\moasis-mcp` and runs `npm install --omit=dev`.
2. Creates `%USERPROFILE%\.moasis` for `release_library.json`.
3. Registers `moasis` in Antigravity (`~/.gemini/antigravity/mcp_config.json`), Cursor (`~/.cursor/mcp.json`), and Claude Desktop (`%APPDATA%\Claude\claude_desktop_config.json`) if present.

### macOS / Linux

```bash
git clone https://github.com/delight0517/moasis-mcp.git
cd moasis-mcp
chmod +x install.sh uninstall.sh
./install.sh
```

### Manual MCP Config

```json
{
  "mcpServers": {
    "moasis": {
      "command": "node",
      "args": ["/path/to/moasis-mcp/server.mjs"],
      "env": {
        "MOASIS_LIBRARY_PATH": "/path/to/.moasis/release_library.json"
      }
    }
  }
}
```

---

## Uninstall

### Windows (PowerShell)

```powershell
# Remove MCP registration & installed files (preserves ~/.moasis/release_library.json)
& "$env:LOCALAPPDATA\moasis-mcp\uninstall.ps1"

# Also delete ~/.moasis release library data:
& "$env:LOCALAPPDATA\moasis-mcp\uninstall.ps1" -PurgeData
```

### macOS / Linux

```bash
~/.local/share/moasis-mcp/uninstall.sh
# Or purge ~/.moasis data as well:
~/.local/share/moasis-mcp/uninstall.sh --purge-data
```

## License

MIT — see [LICENSE](./LICENSE).
