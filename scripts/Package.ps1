#requires -Version 5.1
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
$dist = Join-Path $root 'dist'
if (Test-Path -LiteralPath $dist) { throw 'dist already exists; use a fresh checkout for packaging.' }
$stage = Join-Path $dist 'FlipperOps-0.4.1'
New-Item -ItemType Directory -Path (Join-Path $stage 'sd-card/apps/Scripts') -Force | Out-Null
Copy-Item -LiteralPath (Join-Path $root 'flipper/FlipperOps.js') -Destination (Join-Path $stage 'sd-card/apps/Scripts/FlipperOps.js')
Copy-Item -LiteralPath (Join-Path $root 'flipper/FlipperOps-0.4.1.dat') -Destination (Join-Path $stage 'sd-card/apps/Scripts/FlipperOps-0.4.1.dat')
foreach ($name in @('host','docs','README.md','LICENSE','SECURITY.md','CHANGELOG.md','VERSION')) {
    Copy-Item -LiteralPath (Join-Path $root $name) -Destination $stage -Recurse
}
$archive = Join-Path $dist 'FlipperOps-0.4.1.zip'
Compress-Archive -LiteralPath $stage -DestinationPath $archive
$hash = (Get-FileHash -LiteralPath $archive -Algorithm SHA256).Hash.ToLowerInvariant()
[IO.File]::WriteAllText((Join-Path $dist 'SHA256SUMS.txt'), "$hash  FlipperOps-0.4.1.zip`n")
Write-Output $archive

