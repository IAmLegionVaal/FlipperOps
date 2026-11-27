# FlipperOps 0.4.0 | DelTrix Technology | MIT
Set-StrictMode -Version Latest

function Resolve-FlipperOpsSelection {
    param([AllowEmptyString()][string]$Selection)
    # Deliberately reject whitespace, multiple tokens and shell syntax.
    if ($Selection -cnotin @('system', 'hardware', 'network', 'dns', 'all')) {
        throw 'Unknown selection. Use system, hardware, network, dns or all.'
    }
    return $Selection
}

function Get-FlipperOpsSystem {
    $os = Get-CimInstance -ClassName Win32_OperatingSystem -OperationTimeoutSec 15 -ErrorAction Stop
    [pscustomobject]@{
        OperatingSystem = $os.Caption
        Version = $os.Version
        Build = $os.BuildNumber
        Architecture = $os.OSArchitecture
        LastBootUtc = $os.LastBootUpTime.ToUniversalTime().ToString('o')
        TotalMemoryKiB = $os.TotalVisibleMemorySize
        FreeMemoryKiB = $os.FreePhysicalMemory
    }
}

function Get-FlipperOpsHardware {
    # Query only named fields. No serials, UUIDs, usernames or product keys.
    $cpu = @(Get-CimInstance -ClassName Win32_Processor -OperationTimeoutSec 15 -ErrorAction Stop |
        Select-Object Name, NumberOfCores, NumberOfLogicalProcessors)
    $disks = @(Get-CimInstance -ClassName Win32_LogicalDisk -Filter 'DriveType=3' -OperationTimeoutSec 15 -ErrorAction Stop |
        Select-Object DeviceID, FileSystem, Size, FreeSpace)
    [pscustomobject]@{ Processors = $cpu; LocalDisks = $disks }
}

function Get-FlipperOpsNetwork {
    @(Get-CimInstance -ClassName Win32_NetworkAdapterConfiguration -Filter 'IPEnabled=True' -OperationTimeoutSec 15 -ErrorAction Stop |
        Select-Object InterfaceIndex, DHCPEnabled, IPAddress, IPSubnet, DefaultIPGateway)
}

function Get-FlipperOpsDns {
    # Passive DNS configuration audit: no resolver calls, cache or query history.
    @(Get-CimInstance -ClassName Win32_NetworkAdapterConfiguration -Filter 'IPEnabled=True' -OperationTimeoutSec 15 -ErrorAction Stop |
        ForEach-Object {
            $servers = @($_.DNSServerSearchOrder | Where-Object { $_ })
            [pscustomobject]@{
                InterfaceIndex = $_.InterfaceIndex
                Servers = $servers
                Finding = $(if ($servers.Count -eq 0) { 'No DNS servers reported' } else { 'Configured; reachability not tested' })
            }
        })
}

function Invoke-FlipperOpsDiagnostics {
    [CmdletBinding()]
    param([Parameter(Mandatory)][string]$Selection)
    $selectionId = Resolve-FlipperOpsSelection $Selection
    if ([Environment]::OSVersion.Platform -ne [PlatformID]::Win32NT) { throw 'Windows is required.' }
    $operations = if ($selectionId -eq 'all') { @('system','hardware','network','dns') } else { @($selectionId) }
    $results = foreach ($operation in $operations) {
        try {
            $data = @(switch ($operation) {
                'system' { Get-FlipperOpsSystem }
                'hardware' { Get-FlipperOpsHardware }
                'network' { Get-FlipperOpsNetwork }
                'dns' { Get-FlipperOpsDns }
            })
            [pscustomobject]@{ Operation = $operation; Status = 'ok'; Data = $data; Error = $null }
        } catch {
            # Never serialize raw exception text: providers may embed local identifiers.
            [pscustomobject]@{ Operation = $operation; Status = 'unavailable'; Data = @(); Error = 'Local provider unavailable, denied or timed out.' }
        }
    }
    [pscustomobject]@{
        SchemaVersion = 1
        Product = 'FlipperOps'
        Version = '0.4.0'
        Publisher = 'DelTrix Technology'
        GeneratedUtc = [DateTime]::UtcNow.ToString('o')
        Selection = $selectionId
        Results = @($results)
    }
}

function Save-FlipperOpsReport {
    [CmdletBinding()]
    param([Parameter(Mandatory)]$Report, [Parameter(Mandatory)][string]$Directory)
    # A local fixed/removable drive only. Reject UNC, providers, ADS and reparse points
    # (including parent junctions), and common cloud-sync roots before writing.
    if ($Directory -notmatch '^[A-Za-z]:[\\/]' -or $Directory.Substring(2).Contains(':')) { throw 'Use an absolute local drive path.' }
    $full = [IO.Path]::GetFullPath($Directory)
    $drive = [IO.DriveInfo]::new([IO.Path]::GetPathRoot($full))
    if ($drive.DriveType -notin @([IO.DriveType]::Fixed, [IO.DriveType]::Removable)) { throw 'Reports require a local drive.' }
    foreach ($syncRoot in @($env:OneDrive, $env:OneDriveCommercial, $env:OneDriveConsumer)) {
        if ($syncRoot) {
            $root = [IO.Path]::GetFullPath($syncRoot).TrimEnd('\','/')
            if ($full -ieq $root -or $full.StartsWith($root + '\', [StringComparison]::OrdinalIgnoreCase)) { throw 'Choose a folder outside OneDrive.' }
        }
    }
    $cursor = [IO.DirectoryInfo]::new($full)
    while ($null -ne $cursor) {
        if (($cursor.Exists -or [IO.File]::Exists($cursor.FullName)) -and
            (([IO.File]::GetAttributes($cursor.FullName) -band [IO.FileAttributes]::ReparsePoint) -ne 0)) { throw 'Reparse-point report paths are not allowed.' }
        $cursor = $cursor.Parent
    }
    [IO.Directory]::CreateDirectory($full) | Out-Null
    $path = Join-Path $full ('FlipperOps-' + [Guid]::NewGuid().ToString('N') + '.json')
    $json = $Report | ConvertTo-Json -Depth 10
    $stream = [IO.File]::Open($path, [IO.FileMode]::CreateNew, [IO.FileAccess]::Write, [IO.FileShare]::None)
    try {
        $bytes = [Text.UTF8Encoding]::new($false).GetBytes($json)
        $stream.Write($bytes, 0, $bytes.Length)
    } finally { $stream.Dispose() }
    return $path
}

function Start-FlipperOpsSession {
    [CmdletBinding()]
    param([string]$ReportDirectory = (Join-Path $env:LOCALAPPDATA 'FlipperOps\Reports'))
    Write-Host 'FlipperOps 0.4.0 - DelTrix Technology'
    Write-Host 'Read-only local diagnostics. No admin required. Ctrl+C exits.'
    Write-Host 'Reports may include internal IP addresses and hardware details.'
    Write-Host 'Keep the report directory outside any sync, backup or shared folder.'
    while ($true) {
        Write-Host 'Selections: system | hardware | network | dns | all | quit'
        $selection = Read-Host 'Selection (Flipper may type here; YOU press Enter)'
        if ($null -eq $selection -or $selection -ceq 'quit') { return }
        try { $selection = Resolve-FlipperOpsSelection $selection }
        catch { Write-Host 'Rejected selection; nothing collected.'; continue }
        Write-Host ('Requested: ' + $selection + '. No network probes or repairs.')
        if ((Read-Host 'Type RUN on this PC to collect, anything else cancels') -cne 'RUN') {
            Write-Host 'Cancelled; nothing collected.'
            continue
        }
        $report = Invoke-FlipperOpsDiagnostics -Selection $selection
        $report | ConvertTo-Json -Depth 10 | Out-Host
        Write-Host ('Save destination: ' + $ReportDirectory)
        if ((Read-Host 'Type SAVE to write a local JSON report, anything else skips') -ceq 'SAVE') {
            try { Write-Host ('Saved: ' + (Save-FlipperOpsReport -Report $report -Directory $ReportDirectory)) }
            catch { Write-Host 'Could not save report. Check the local path and write permission.' }
        }
    }
}
Export-ModuleMember -Function Resolve-FlipperOpsSelection, Invoke-FlipperOpsDiagnostics, Save-FlipperOpsReport, Start-FlipperOpsSession

