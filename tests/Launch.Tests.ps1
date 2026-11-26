$ErrorActionPreference = 'Stop'
$payloads = (& node (Join-Path $PSScriptRoot 'flipper-harness.cjs')) | ConvertFrom-Json
if ($LASTEXITCODE -ne 0 -or $payloads.Count -ne 5) { throw 'Could not extract five menu commands.' }
$allowed = @('Write-Host','Get-CimInstance','Select-Object','Format-List','Format-Table','Out-Host')
$expected = @(1,2,1,1,5)
$script:denyCpu = $false
function Get-CimInstance {
    [CmdletBinding()]
    param([Parameter(Position=0)][string]$ClassName, [string]$Filter, [int]$OperationTimeoutSec)
    if ($OperationTimeoutSec -ne 15) { throw 'Expected query timeout.' }
    $script:queries += $ClassName
    if ($ClassName -eq 'Win32_Processor' -and $script:denyCpu) { throw 'Fixture provider denied' }
    if ($ClassName -eq 'Win32_LogicalDisk' -and $Filter -ne 'DriveType=3') { throw 'Expected local disk filter.' }
    if ($ClassName -eq 'Win32_NetworkAdapterConfiguration' -and $Filter -ne 'IPEnabled=True') { throw 'Expected IP-enabled filter.' }
    [pscustomobject]@{ Caption='Fixture OS'; Version='1'; BuildNumber='1'; OSArchitecture='64-bit'; LastBootUpTime=[datetime]'2026-01-01'; TotalVisibleMemorySize=100; FreePhysicalMemory=50; Name='Fixture CPU'; NumberOfCores=2; NumberOfLogicalProcessors=4; DeviceID='C:'; FileSystem='NTFS'; Size=100; FreeSpace=50; InterfaceIndex=1; DHCPEnabled=$true; IPAddress=@('192.0.2.10'); IPSubnet=@('255.255.255.0'); DefaultIPGateway=@('192.0.2.1'); DNSServerSearchOrder=@('192.0.2.53') }
}
function Write-Host { param([Parameter(Position=0)]$Object) $script:messages += [string]$Object }
function Out-Host { param([Parameter(ValueFromPipeline)]$InputObject) process {} }
for ($i = 0; $i -lt 5; $i++) {
    $tokens = $null; $errors = $null
    $ast = [Management.Automation.Language.Parser]::ParseInput($payloads[$i], [ref]$tokens, [ref]$errors)
    if ($errors.Count) { throw ($errors | Out-String) }
    $commands = $ast.FindAll({ param($node) $node -is [Management.Automation.Language.CommandAst] }, $true)
    foreach ($command in $commands) {
        if ($command.GetCommandName() -notin $allowed) { throw 'Unexpected command in launcher.' }
    }
    $script:queries = @(); $script:messages = @()
    & ([scriptblock]::Create($payloads[$i]))
    if ($script:queries.Count -ne $expected[$i]) { throw "Wrong query count for selection $i" }
    if ($script:messages[-1] -notlike 'Finished.*') { throw 'Missing visible completion message.' }
}
$script:denyCpu = $true; $script:queries = @(); $script:messages = @()
& ([scriptblock]::Create($payloads[4]))
if ($script:queries.Count -ne 5 -or $script:messages -notcontains 'CPU data unavailable, denied or timed out.') { throw 'Provider failure stopped other diagnostics.' }
Write-Output 'PASS: five menu commands parse and execute against fixtures; all-checks continues after provider denial'
