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
    if ($ClassName -eq 'Win32_ComputerSystem') { if($script:identityFailure){throw 'Denied'}; return [pscustomobject]@{PartOfDomain=$true;DomainRole=1;Domain='PRIVATE_SENTINEL'} }
    if ($ClassName -eq 'Win32_Service') {
        if ($Filter -ne "StartMode='Auto' AND State='Stopped'") { throw 'Expected stopped automatic service filter' }
        if ($script:healthFailure) { throw 'Fixture service failure' }
        return [pscustomobject]@{Name='FixtureService';DisplayName='Fixture Service';State='Stopped';StartMode='Auto';ExitCode=0}
    }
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

# Exercise every additional PowerShell action with fake providers only. No network or tools run.
$catalog = (& node (Join-Path $PSScriptRoot 'flipper-harness.cjs') --all) | ConvertFrom-Json
if ($LASTEXITCODE -ne 0 -or  $catalog.Count -ne 28) { throw 'Expected 28 menu actions.' }
$allowed += @('Get-Date','Get-Process','Sort-Object','Get-NetAdapter','ForEach-Object','Where-Object','Test-Connection','Resolve-DnsName','Test-NetConnection')
$script:denyCpu = $false
$script:networkFailure = $false
function Get-Process {
    [CmdletBinding()]param()
    $script:processCalls++
    1..12 | ForEach-Object { [pscustomobject]@{ ProcessName="Fixture$_"; Id=$_; WorkingSet64=$_*1MB } }
}
function Get-NetAdapter {
    [CmdletBinding()]param()
    [pscustomobject]@{ Name='Fixture'; InterfaceDescription='Fixture adapter'; Status='Up'; LinkSpeed='1 Gbps'; ifIndex=1 }
}
function Resolve-DnsName {
    [CmdletBinding()]param([string]$Name,[string]$Type,[switch]$DnsOnly,[switch]$QuickTimeout)
    $script:networkCalls++
    if ($Name -ne 'example.com' -or $Type -ne 'A' -or !$DnsOnly -or !$QuickTimeout) { throw 'Unexpected DNS request' }
    if ($script:networkFailure) { throw 'Fixture DNS failure' }
    [pscustomobject]@{ Name='example.com'; Type='A'; IPAddress='192.0.2.80' }
}
function Test-NetConnection {
    [CmdletBinding()]param([string]$ComputerName,[int]$Port,[string]$InformationLevel)
    $script:networkCalls++
    if ($ComputerName -ne 'example.com' -or $Port -ne 443 -or $InformationLevel -ne 'Detailed') { throw 'Unexpected TCP request' }
    if ($script:networkFailure) { throw 'Fixture TCP failure' }
    [pscustomobject]@{ ComputerName='example.com'; RemoteAddress='192.0.2.80'; RemotePort=443; InterfaceAlias='Fixture'; TcpTestSucceeded=$true }
}
function Test-Connection {
    [CmdletBinding()]param([string]$ComputerName,[int]$Count,[switch]$Quiet)
    $script:networkCalls++
    if ($ComputerName -ne '192.0.2.1' -or $Count -ne 2 -or !$Quiet) { throw 'Unexpected gateway request' }
    if ($script:networkFailure) { throw 'Fixture ICMP failure' }
    return $true
}
foreach ($item in @($catalog | Where-Object section -lt 4)) {
    if ($item.kind -eq 'tool') {
        if ($item.command -notin @('taskmgr.exe','eventvwr.msc','services.msc','devmgmt.msc','resmon.exe','ncpa.cpl')) { throw 'Unexpected tool launcher' }
        continue
    }
    $tokens=$null; $errors=$null
    $ast=[Management.Automation.Language.Parser]::ParseInput($item.command,[ref]$tokens,[ref]$errors)
    if ($errors.Count) { throw ($errors | Out-String) }
    foreach ($command in $ast.FindAll({param($node) $node -is [Management.Automation.Language.CommandAst]},$true)) {
        if ($command.GetCommandName() -notin $allowed) { throw 'Unexpected embedded command' }
    }
    $script:queries=@(); $script:messages=@(); $script:networkCalls=0; $script:processCalls=0
    & ([scriptblock]::Create($item.command))
    if ($script:messages[-1] -notlike 'Finished.*') { throw 'Missing completion message' }
    if ($item.section -lt 2 -and $script:networkCalls -ne 0) { throw 'Local check sent network traffic' }
    if ($item.section -eq 2 -and $item.index -gt 0 -and $script:networkCalls -ne 1) { throw 'Incorrect probe count' }
    if ($item.label -eq 'All health checks' -and ($script:queries.Count -ne 3 -or $script:processCalls -ne 1)) { throw 'Health aggregate missing checks' }
    if (@($script:messages | Where-Object { $_ -match 'unavailable|failed' }).Count) { throw "Unexpected failure for $($item.label)" }
}
$script:networkFailure=$true
foreach ($item in @($catalog | Where-Object { $_.section -eq 2 -and $_.index -gt 0 })) {
    $script:messages=@()
    & ([scriptblock]::Create($item.command))
    if (!@($script:messages | Where-Object { $_ -match 'unavailable|failed' }).Count) { throw 'Failed probe was not reported' }
    if ($script:messages[-1] -notlike 'Finished.*') { throw 'Failed probe crashed' }
}
Write-Output 'PASS: 14 diagnostic payloads and six tool targets validated; network probes use fixtures and failures are reported'
# New health collectors use fixtures; the report writes only into an isolated test folder.
$script:identityFailure=$false
function Get-Service {
 [CmdletBinding()]param([string]$Name)
 if($Name -ne 'W32Time'){throw 'Unexpected service'}
 if($script:identityFailure){throw 'Denied'}
 [pscustomobject]@{Status='Running';StartType='Automatic';MachineName='PRIVATE_SENTINEL'}
}
function Get-ItemProperty {
 [CmdletBinding()]param([string]$LiteralPath,[string]$Name)
 if($LiteralPath -ne 'HKLM:\SOFTWARE\Policies\Microsoft\PassportForWork' -or $Name -ne 'Enabled'){throw 'Unexpected policy location'}
 if($script:identityFailure){throw 'Denied'}
 [pscustomobject]@{Enabled=0;Unrelated='PRIVATE_SENTINEL'}
}
$script:healthFailure=$false
$script:emptyEvents=$false
$script:healthCalls=@()
function Get-WinEvent {
    [CmdletBinding()]param([hashtable]$FilterHashtable,[int]$MaxEvents)
    $script:healthCalls += 'events'
    if ($MaxEvents -ne 20 -or $FilterHashtable.LogName -notin @('System','Application') -or ($FilterHashtable.Level -join ',') -ne '1,2' -or $FilterHashtable.StartTime -lt (Get-Date).AddDays(-1).AddMinutes(-1)) { throw 'Invalid event query' }
    if($script:healthFailure){throw 'Fixture access denied'}
    if($script:emptyEvents){$PSCmdlet.ThrowTerminatingError([Management.Automation.ErrorRecord]::new([Exception]::new('None'),'NoMatchingEventsFound',[Management.Automation.ErrorCategory]::ObjectNotFound,$null))}
    [pscustomobject]@{TimeCreated=[datetime]'2026-11-27';Id=1000;ProviderName='FixtureProvider';LevelDisplayName='Error';Message='PRIVATE_MESSAGE_MUST_NOT_APPEAR'}
}
function New-Object {
    [CmdletBinding(DefaultParameterSetName='Type')]param([Parameter(Position=0,ParameterSetName='Type')][string]$TypeName,[Parameter(Position=1,ParameterSetName='Type')][object[]]$ArgumentList,[Parameter(ParameterSetName='Com')][string]$ComObject)
    if($ComObject){
        if($ComObject -ne 'Microsoft.Update.SystemInfo'){throw 'Unexpected COM object'}
        $script:healthCalls += 'restart'
        if($script:healthFailure){throw 'Fixture COM failure'}
        return [pscustomobject]@{RebootRequired=$true}
    }
    if($TypeName -ne 'IO.StreamWriter'){throw 'Unexpected constructed object'}
    Microsoft.PowerShell.Utility\New-Object -TypeName $TypeName -ArgumentList $ArgumentList
}
$allowed += @('Get-Service','Get-ItemProperty','Get-WinEvent','New-Object','Write-Output','Out-String','Out-Null')
$oldLocalAppData=$env:LOCALAPPDATA
$env:LOCALAPPDATA=Join-Path ([IO.Path]::GetTempPath()) ('FlipperOps-test-'+[guid]::NewGuid().ToString('N'))
try {
    foreach($item in @($catalog | Where-Object section -eq 4)){
        $tokens=$null;$errors=$null
        $ast=[Management.Automation.Language.Parser]::ParseInput($item.command,[ref]$tokens,[ref]$errors)
        if($errors.Count){throw ($errors | Out-String)}
        foreach($command in $ast.FindAll({param($n) $n -is [Management.Automation.Language.CommandAst]},$true)){
            if($command.GetCommandName() -notin $allowed -and !($command.CommandElements[0] -is [Management.Automation.Language.ScriptBlockExpressionAst])){throw 'Unexpected health command'}
        }
        $script:messages=@();$script:queries=@();$script:networkCalls=0;$script:healthCalls=@()
        & ([scriptblock]::Create($item.command))
        if($script:networkCalls){throw 'Health check sent network traffic'}
        if($script:messages -match 'unavailable|could not'){throw "Health fixture failed: $($script:messages -join ';')"}
        if($item.index -eq 3 -or $item.index -eq 4){if(($script:healthCalls -join ',') -ne 'events,events,restart' -or $script:queries -notcontains 'Win32_Service'){throw 'Missing aggregate collector'}}
    }
    $reportAction=($catalog | Where-Object label -eq 'Save local report').command
    $reportDir=Join-Path $env:LOCALAPPDATA 'FlipperOps/Reports'
    $files=@(Get-ChildItem -LiteralPath $reportDir -File)
    if($files.Count -ne 1){throw 'Expected exactly one saved report'}
    $content=[IO.File]::ReadAllText($files[0].FullName)
    if($content -notmatch 'FixtureService' -or $content -notmatch 'FixtureProvider' -or $content -notmatch 'Update restart required: True' -or $content -match 'PRIVATE_MESSAGE'){throw 'Report content/privacy failure'}
    & ([scriptblock]::Create($reportAction))
    if(@(Get-ChildItem -LiteralPath $reportDir -File).Count -ne 2){throw 'Repeated save overwrote a report'}
    $script:emptyEvents=$true;$script:messages=@()
    & ([scriptblock]::Create($catalog[20].command))
    if(@($script:messages | Where-Object {$_ -eq 'No matching events.'}).Count -ne 2){throw 'Empty events misreported'}
    $script:emptyEvents=$false;$script:healthFailure=$true;$script:messages=@();$script:queries=@()
    & ([scriptblock]::Create($catalog[23].command))
    if($script:messages -notcontains 'Update restart status unavailable.' -or $script:queries -notcontains 'Win32_Service'){throw 'Provider failure stopped aggregate'}
    $env:LOCALAPPDATA=$files[0].FullName;$script:messages=@()
    & ([scriptblock]::Create($reportAction))
    if(!($script:messages -match 'Report could not be completed')){throw 'Save failure not reported'}
} finally { $env:LOCALAPPDATA=$oldLocalAppData }
Write-Output 'PASS: Windows health, empty/denied logs, provider failures, report contents, unique saves and write failure validated'

$script:identityFailure=$true
foreach($item in @($catalog | Where-Object { $_.section -eq 4 -and $_.index -ge 5 })){
 $script:messages=@();$script:networkCalls=0
 & ([scriptblock]::Create($item.command))
 if(!($script:messages -match 'unavailable|unknown')){throw 'Provider denial must remain unavailable or unknown'}
 if($script:networkCalls){throw 'Passive checks sent network traffic'}
 if($script:messages[-1] -notlike 'Finished.*'){throw 'Provider failure prevented completion'}
}
Write-Output 'PASS: three passive identity/policy payloads and provider denial validated with mocks.'
