param(
  [string]$InstallDir = (Join-Path $env:LOCALAPPDATA 'moasis-mcp'),
  [switch]$PurgeData
)

$ErrorActionPreference = 'Stop'

function Unregister-McpConfig([string]$configPath) {
  if (-not (Test-Path -LiteralPath $configPath)) { return $false }
  $raw = Get-Content -LiteralPath $configPath -Raw -Encoding UTF8
  if ([string]::IsNullOrWhiteSpace($raw)) { return $false }
  $cfg = $raw | ConvertFrom-Json -AsHashtable
  if ($cfg.ContainsKey('mcpServers') -and $null -ne $cfg['mcpServers'] -and $cfg['mcpServers'].ContainsKey('moasis')) {
    $cfg['mcpServers'].Remove('moasis')
    $cfg | ConvertTo-Json -Depth 10 | Set-Content -LiteralPath $configPath -Encoding UTF8
    return $true
  }
  return $false
}

$configs = @(
  (Join-Path $env:USERPROFILE '.gemini\antigravity\mcp_config.json'),
  (Join-Path $env:USERPROFILE '.cursor\mcp.json'),
  (Join-Path $env:APPDATA 'Claude\claude_desktop_config.json')
)

foreach ($c in $configs) {
  if (Unregister-McpConfig -configPath $c) {
    Write-Host "[moasis-mcp] Removed 'moasis' from $c"
  }
}

if (Test-Path -LiteralPath $InstallDir) {
  Remove-Item -LiteralPath $InstallDir -Recurse -Force
  Write-Host "[moasis-mcp] Removed install directory: $InstallDir"
}

$dataDir = Join-Path $env:USERPROFILE '.moasis'
if ($PurgeData -and (Test-Path -LiteralPath $dataDir)) {
  Remove-Item -LiteralPath $dataDir -Recurse -Force
  Write-Host "[moasis-mcp] Purged release library data: $dataDir"
} elseif (Test-Path -LiteralPath $dataDir) {
  Write-Host "[moasis-mcp] Preserved release library data at $dataDir (pass -PurgeData to delete)."
}

Write-Host "[moasis-mcp] Uninstall complete."
