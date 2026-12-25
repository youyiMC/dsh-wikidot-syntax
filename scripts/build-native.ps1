$ErrorActionPreference = 'Stop'

$pluginRoot = Split-Path -Parent $PSScriptRoot
$workspaceRoot = [IO.Path]::GetFullPath((Join-Path $pluginRoot '..\..'))
$cargo = Get-Command cargo -ErrorAction SilentlyContinue
$usingPortableToolchain = $false
if ($cargo) {
    $cargoExe = $cargo.Source
} else {
    $cargoHome = Join-Path $workspaceRoot '.tools\cargo'
    $cargoExe = Join-Path $cargoHome 'bin\cargo.exe'
    if (-not (Test-Path -LiteralPath $cargoExe)) {
        throw 'Rust is not installed. Install the stable toolchain or place it in .tools/cargo.'
    }
    $env:CARGO_HOME = $cargoHome
    $env:RUSTUP_HOME = Join-Path $workspaceRoot '.tools\rustup'
    $env:CARGO_TARGET_DIR = Join-Path $workspaceRoot '.tools\target'
    $usingPortableToolchain = $true
}

$manifest = Join-Path $pluginRoot 'native\Cargo.toml'
$buildArgs = @('build', '--release', '--manifest-path', $manifest)
if ($usingPortableToolchain) {
    # The workspace-local toolchain reuses a pre-fetched dependency cache.
    $buildArgs += '--offline'
}
& $cargoExe @buildArgs
if ($LASTEXITCODE -ne 0) {
    exit $LASTEXITCODE
}

if (-not $env:CARGO_TARGET_DIR) {
    $targetRoot = Join-Path $pluginRoot 'native\target'
} else {
    $targetRoot = $env:CARGO_TARGET_DIR
}
$binDir = Join-Path $pluginRoot 'bin'
New-Item -ItemType Directory -Force -Path $binDir | Out-Null
Copy-Item -LiteralPath (Join-Path $targetRoot 'release\wikidot-ftml.exe') `
    -Destination (Join-Path $binDir 'wikidot-ftml.exe') -Force
Write-Host "Built $(Join-Path $binDir 'wikidot-ftml.exe')"
