#requires -Version 5.1
[CmdletBinding()]
param([string]$ReportDirectory = (Join-Path $env:LOCALAPPDATA 'FlipperOps\Reports'))
$ErrorActionPreference = 'Stop'
if ([Environment]::OSVersion.Platform -ne [PlatformID]::Win32NT) { throw 'FlipperOps requires Windows.' }
Import-Module (Join-Path $PSScriptRoot 'FlipperOps.psm1') -Force
Start-FlipperOpsSession -ReportDirectory $ReportDirectory

