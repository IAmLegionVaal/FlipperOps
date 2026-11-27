$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
node (Join-Path $root 'scripts/Build-Menu.cjs') --check
if ($LASTEXITCODE -ne 0) { throw 'Generated menu mismatch.' }
$files = Get-ChildItem -LiteralPath $root -Recurse -File | Where-Object Extension -in '.ps1','.psm1'
foreach ($file in $files) {
    $tokens = $null; $parseErrors = $null
    [Management.Automation.Language.Parser]::ParseFile($file.FullName, [ref]$tokens, [ref]$parseErrors) | Out-Null
    if ($parseErrors.Count) { throw ($parseErrors | Out-String) }
}
Write-Output "PASS: parsed $($files.Count) PowerShell files"
& (Join-Path $PSScriptRoot 'Host.Tests.ps1')
node --test (Join-Path $PSScriptRoot 'flipper.test.cjs')
if ($LASTEXITCODE -ne 0) { throw 'Flipper menu tests failed.' }
& (Join-Path $PSScriptRoot 'Launch.Tests.ps1')

