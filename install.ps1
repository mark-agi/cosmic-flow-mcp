$ErrorActionPreference = "Stop"
$InstallDir = if ($env:COSMICFLOW_MCP_DIR) { $env:COSMICFLOW_MCP_DIR } else { Join-Path $HOME ".cosmicflow-mcp" }
$RepoUrl = "https://github.com/mark-agi/cosmic-flow-mcp.git"

Write-Host "[cosmic-flow-mcp] Installing into $InstallDir ..."

if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
  Write-Error "Node.js >= 18 is required. Install from https://nodejs.org/"
  exit 1
}

if (Test-Path (Join-Path $InstallDir ".git")) {
  git -C $InstallDir pull --ff-only
} else {
  if (Test-Path $InstallDir) { Remove-Item -Recurse -Force $InstallDir }
  git clone --depth 1 $RepoUrl $InstallDir
}

node (Join-Path $InstallDir "bin\setup.mjs") @args
