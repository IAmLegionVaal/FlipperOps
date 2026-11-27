# Dependency-free behavioral tests, compatible with Windows PowerShell 5.1 and PowerShell 7.
$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest
$modulePath = Join-Path $PSScriptRoot '../host/FlipperOps.psm1'
Import-Module $modulePath -Force
$script:Passed = 0
function Assert($Condition, [string]$Message) {
    if (-not $Condition) { throw $Message }
    $script:Passed++
}
function Assert-Throws([scriptblock]$Action, [string]$Message) {
    $threw = $false
    try { & $Action | Out-Null } catch { $threw = $true }
    Assert $threw $Message
}
foreach ($id in @('system','hardware','network','dns','all')) {
    Assert ((Resolve-FlipperOpsSelection $id) -ceq $id) "Selection $id"
}
foreach ($bad in @('', 'SYSTEM', 'system ', ' all', 'system;whoami', "dns`nall", 'quit', '1', 'RUN')) {
    Assert-Throws { Resolve-FlipperOpsSelection $bad } "Reject $bad"
}

$module = Get-Module FlipperOps
& $module {
    function script:Get-CimInstance {
        param($ClassName, $Filter, $OperationTimeoutSec, $ErrorAction)
        switch ($ClassName) {
            'Win32_OperatingSystem' { [pscustomobject]@{
                Caption='Windows fixture'; Version='10.0'; BuildNumber='test'; OSArchitecture='64-bit'
                LastBootUpTime=[datetime]'2026-01-01'; TotalVisibleMemorySize=1000; FreePhysicalMemory=500
                SerialNumber='SECRET-SERIAL'; RegisteredUser='PRIVATE-USER'
            } }
            'Win32_Processor' { [pscustomobject]@{Name='Fixture CPU'; NumberOfCores=4; NumberOfLogicalProcessors=8; ProcessorId='SECRET-ID'} }
            'Win32_LogicalDisk' { [pscustomobject]@{DeviceID='C:'; FileSystem='NTFS'; Size=100; FreeSpace=40; VolumeName='PRIVATE-LABEL'} }
            'Win32_NetworkAdapterConfiguration' { [pscustomobject]@{
                InterfaceIndex=1; DHCPEnabled=$true; IPAddress=@('192.0.2.10'); IPSubnet=@('255.255.255.0')
                DefaultIPGateway=@('192.0.2.1'); DNSServerSearchOrder=@(); DNSDomain='PRIVATE-DOMAIN'; MACAddress='PRIVATE-MAC'
            } }
        }
    }
}
$report = Invoke-FlipperOpsDiagnostics all
Assert ($report.Results.Count -eq 4) 'All runs exactly four collectors'
Assert (@($report.Results | Where-Object Status -ne 'ok').Count -eq 0) 'Fixtures succeed'
$json = $report | ConvertTo-Json -Depth 10
Assert ($json -notmatch 'SECRET|PRIVATE') 'Only approved fields leave collectors'
Assert ($report.Results[3].Data[0].Finding -eq 'No DNS servers reported') 'Empty DNS server finding'
& $module { function script:Get-FlipperOpsHardware { throw 'PRIVATE provider failure' } }
$partial = Invoke-FlipperOpsDiagnostics all
Assert ($partial.Results[1].Status -eq 'unavailable') 'Provider errors captured'
Assert ($partial.Results[2].Status -eq 'ok') 'Later collectors continue'
Assert (($partial | ConvertTo-Json -Depth 10) -notmatch 'PRIVATE') 'Raw errors excluded'

$temp = Join-Path ([IO.Path]::GetTempPath()) ('FlipperOps-tests-' + [guid]::NewGuid().ToString('N'))
try {
    $first = Save-FlipperOpsReport $report $temp
    $second = Save-FlipperOpsReport $report $temp
    Assert ($first -ne $second) 'Reports never overwrite'
    $read = Get-Content -LiteralPath $first -Raw | ConvertFrom-Json
    Assert ($read.SchemaVersion -eq 1 -and $read.Results.Count -eq 4) 'JSON round trip'
    foreach ($badPath in @('relative', '\\server\share', 'https://example.com', 'C:\file:stream')) {
        Assert-Throws { Save-FlipperOpsReport $report $badPath } 'Remote/provider/ADS paths rejected'
    }
    $priorOneDrive = $env:OneDrive
    try {
        $env:OneDrive = $temp
        Assert-Throws { Save-FlipperOpsReport $report (Join-Path $temp 'sync') } 'Cloud path rejected'
    } finally { $env:OneDrive = $priorOneDrive }
} finally {
    # Delete only this test-owned GUID directory under the actual temporary root.
    if (Test-Path -LiteralPath $temp) { Remove-Item -LiteralPath $temp -Recurse -Force }
}

& $module {
    $script:answers = [Collections.Generic.Queue[string]]::new()
    foreach ($answer in @('system;evil','system','no','dns','RUN','no','quit')) { $script:answers.Enqueue($answer) }
    $script:runs = 0; $script:saves = 0
    function script:Read-Host { param($Prompt); if ($script:answers.Count -eq 0) { throw 'Unexpected prompt' }; $script:answers.Dequeue() }
    function script:Invoke-FlipperOpsDiagnostics { param($Selection); $script:runs++; [pscustomobject]@{Selection=$Selection} }
    function script:Save-FlipperOpsReport { param($Report,$Directory); $script:saves++; 'test' }
    function script:Write-Host { param($Object) }
    function script:Out-Host { param([Parameter(ValueFromPipeline)]$InputObject) process {} }
}
Start-FlipperOpsSession
Assert ((& $module { $script:runs }) -eq 1) 'Only explicit RUN collects'
Assert ((& $module { $script:saves }) -eq 0) 'No SAVE means no files'
& $module {
    foreach ($answer in @('network','RUN','SAVE','quit')) { $script:answers.Enqueue($answer) }
}
Start-FlipperOpsSession
Assert ((& $module { $script:saves }) -eq 1) 'Explicit SAVE persists once'
Import-Module $modulePath -Force
Write-Output "PASS: $script:Passed host assertions"

