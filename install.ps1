param(
  [string]$InstallDir = (Join-Path $env:LOCALAPPDATA 'moasis-mcp'),
  [switch]$InPlace,
  [string]$LibraryPath = (Join-Path $env:USERPROFILE '.moasis\release_library.json')
)

$ErrorActionPreference = 'Stop'

function Assert-Command([string]$name) {
  if (-not (Get-Command $name -ErrorAction SilentlyContinue)) {
    throw "Required command '$name' was not found in PATH. Please install Node.js 18+ first."
  }
}

Assert-Command 'node'
Assert-Command 'npm'

$sourceDir = $PSScriptRoot
$targetDir = if ($InPlace) { $sourceDir } else { $InstallDir }

if (-not $InPlace) {
  Write-Host "[moasis-mcp] Installing files to $targetDir..."
  New-Item -ItemType Directory -Force -Path $targetDir | Out-Null
  New-Item -ItemType Directory -Force -Path (Join-Path $targetDir 'src') | Out-Null
  Copy-Item -LiteralPath (Join-Path $sourceDir 'package.json') -Destination (Join-Path $targetDir 'package.json') -Force
  Copy-Item -LiteralPath (Join-Path $sourceDir 'server.mjs') -Destination (Join-Path $targetDir 'server.mjs') -Force
  Copy-Item -LiteralPath (Join-Path $sourceDir 'src\threef-bridge.mjs') -Destination (Join-Path $targetDir 'src\threef-bridge.mjs') -Force
  Copy-Item -LiteralPath (Join-Path $sourceDir 'src\catalog.mjs') -Destination (Join-Path $targetDir 'src\catalog.mjs') -Force
  Copy-Item -LiteralPath (Join-Path $sourceDir 'src\work.mjs') -Destination (Join-Path $targetDir 'src\work.mjs') -Force
  foreach ($extra in @('README.md', 'LICENSE', 'uninstall.ps1')) {
    $srcExtra = Join-Path $sourceDir $extra
    if (Test-Path -LiteralPath $srcExtra) {
      Copy-Item -LiteralPath $srcExtra -Destination (Join-Path $targetDir $extra) -Force
    }
  }
}

Push-Location $targetDir
try {
  Write-Host "[moasis-mcp] Installing npm dependencies..."
  npm install --omit=dev --no-audit --no-fund
  if ($LASTEXITCODE -ne 0) { throw "npm install failed with exit code $LASTEXITCODE" }
} finally {
  Pop-Location
}

$libDir = Split-Path -Parent $LibraryPath
if (-not (Test-Path -LiteralPath $libDir)) {
  New-Item -ItemType Directory -Force -Path $libDir | Out-Null
}

$serverPath = Join-Path $targetDir 'server.mjs'
$serverEntry = @{
  command = 'node'
  args = @($serverPath)
  env = @{
    MOASIS_LIBRARY_PATH = $LibraryPath
  }
}

function Register-McpConfig([string]$configPath, [switch]$CreateIfMissing) {
  $dir = Split-Path -Parent $configPath
  if (-not (Test-Path -LiteralPath $configPath)) {
    if (-not $CreateIfMissing -and -not (Test-Path -LiteralPath $dir)) { return $false }
    New-Item -ItemType Directory -Force -Path $dir | Out-Null
    $obj = @{ mcpServers = @{ moasis = $serverEntry } }
    $obj | ConvertTo-Json -Depth 10 | Set-Content -LiteralPath $configPath -Encoding UTF8
    return $true
  }

  $raw = Get-Content -LiteralPath $configPath -Raw -Encoding UTF8
  $cfg = if ([string]::IsNullOrWhiteSpace($raw)) { @{} } else { $raw | ConvertFrom-Json -AsHashtable }
  if (-not $cfg.ContainsKey('mcpServers') -or $null -eq $cfg['mcpServers']) {
    $cfg['mcpServers'] = @{}
  }
  $cfg['mcpServers']['moasis'] = $serverEntry
  $cfg | ConvertTo-Json -Depth 10 | Set-Content -LiteralPath $configPath -Encoding UTF8
  return $true
}

$targets = @(
  @{ Name = 'Antigravity'; Path = (Join-Path $env:USERPROFILE '.gemini\antigravity\mcp_config.json'); Create = $true },
  @{ Name = 'Cursor'; Path = (Join-Path $env:USERPROFILE '.cursor\mcp.json'); Create = $false },
  @{ Name = 'Claude Desktop'; Path = (Join-Path $env:APPDATA 'Claude\claude_desktop_config.json'); Create = $false }
)

foreach ($t in $targets) {
  if (Register-McpConfig -configPath $t.Path -CreateIfMissing:$t.Create) {
    Write-Host "[moasis-mcp] Registered in $($t.Name): $($t.Path)"
  }
}

Write-Host "[moasis-mcp] Install complete! Restart your MCP client (Antigravity / Cursor / Claude) to load 'moasis'."
