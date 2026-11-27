// FlipperOps 0.4.0 | DelTrix Technology | MIT
// Fixed actions only. Network probes are separate and explicitly identified before Run.
if (!isSdkCompatible(1, 0)) { die("FlipperOps needs JS SDK 1.0."); }
let eventLoop = require("event_loop");
let gui = require("gui");
let submenu = require("gui/submenu");
let dialog = require("gui/dialog");
let badusb = require("badusb");
let actions = [
    {
        "label": "System overview",
        "kind": "ps",
        "command": "Write-Host '--- System overview ---'; try { Get-CimInstance Win32_OperatingSystem -OperationTimeoutSec 15 -ErrorAction Stop | Select-Object Caption,Version,BuildNumber,OSArchitecture,LastBootUpTime,TotalVisibleMemorySize,FreePhysicalMemory | Format-List | Out-Host } catch { Write-Host 'System data unavailable, denied or timed out.' }; ",
        "notice": "Local read-only check\nResults stay on PC\nUS layout / Caps off"
    },
    {
        "label": "Hardware / storage",
        "kind": "ps",
        "command": "Write-Host '--- Processors ---'; try { Get-CimInstance Win32_Processor -OperationTimeoutSec 15 -ErrorAction Stop | Select-Object Name,NumberOfCores,NumberOfLogicalProcessors | Format-List | Out-Host } catch { Write-Host 'CPU data unavailable, denied or timed out.' }; Write-Host '--- Local disks (bytes) ---'; try { Get-CimInstance Win32_LogicalDisk -Filter 'DriveType=3' -OperationTimeoutSec 15 -ErrorAction Stop | Select-Object DeviceID,FileSystem,Size,FreeSpace | Format-Table -AutoSize | Out-Host } catch { Write-Host 'Disk data unavailable, denied or timed out.' }; ",
        "notice": "Local read-only check\nResults stay on PC\nUS layout / Caps off"
    },
    {
        "label": "Network config",
        "kind": "ps",
        "command": "Write-Host '--- Network configuration ---'; try { Get-CimInstance Win32_NetworkAdapterConfiguration -Filter 'IPEnabled=True' -OperationTimeoutSec 15 -ErrorAction Stop | Select-Object InterfaceIndex,DHCPEnabled,IPAddress,IPSubnet,DefaultIPGateway | Format-List | Out-Host } catch { Write-Host 'Network data unavailable, denied or timed out.' }; ",
        "notice": "Local read-only check\nResults stay on PC\nUS layout / Caps off"
    },
    {
        "label": "DNS config",
        "kind": "ps",
        "command": "Write-Host '--- DNS configuration (no reachability test) ---'; try { Get-CimInstance Win32_NetworkAdapterConfiguration -Filter 'IPEnabled=True' -OperationTimeoutSec 15 -ErrorAction Stop | Select-Object InterfaceIndex,DNSServerSearchOrder | Format-List | Out-Host } catch { Write-Host 'DNS data unavailable, denied or timed out.' }; ",
        "notice": "Local read-only check\nResults stay on PC\nUS layout / Caps off"
    },
    {
        "label": "All diagnostics",
        "kind": "ps",
        "command": "Write-Host '--- System overview ---'; try { Get-CimInstance Win32_OperatingSystem -OperationTimeoutSec 15 -ErrorAction Stop | Select-Object Caption,Version,BuildNumber,OSArchitecture,LastBootUpTime,TotalVisibleMemorySize,FreePhysicalMemory | Format-List | Out-Host } catch { Write-Host 'System data unavailable, denied or timed out.' }; Write-Host '--- Processors ---'; try { Get-CimInstance Win32_Processor -OperationTimeoutSec 15 -ErrorAction Stop | Select-Object Name,NumberOfCores,NumberOfLogicalProcessors | Format-List | Out-Host } catch { Write-Host 'CPU data unavailable, denied or timed out.' }; Write-Host '--- Local disks (bytes) ---'; try { Get-CimInstance Win32_LogicalDisk -Filter 'DriveType=3' -OperationTimeoutSec 15 -ErrorAction Stop | Select-Object DeviceID,FileSystem,Size,FreeSpace | Format-Table -AutoSize | Out-Host } catch { Write-Host 'Disk data unavailable, denied or timed out.' }; Write-Host '--- Network configuration ---'; try { Get-CimInstance Win32_NetworkAdapterConfiguration -Filter 'IPEnabled=True' -OperationTimeoutSec 15 -ErrorAction Stop | Select-Object InterfaceIndex,DHCPEnabled,IPAddress,IPSubnet,DefaultIPGateway | Format-List | Out-Host } catch { Write-Host 'Network data unavailable, denied or timed out.' }; Write-Host '--- DNS configuration (no reachability test) ---'; try { Get-CimInstance Win32_NetworkAdapterConfiguration -Filter 'IPEnabled=True' -OperationTimeoutSec 15 -ErrorAction Stop | Select-Object InterfaceIndex,DNSServerSearchOrder | Format-List | Out-Host } catch { Write-Host 'DNS data unavailable, denied or timed out.' }; ",
        "notice": "Local read-only check\nResults stay on PC\nUS layout / Caps off"
    },
    {
        "label": "Uptime / memory",
        "kind": "ps",
        "command": "Write-Host '--- Uptime and memory ---'; try { $os=Get-CimInstance Win32_OperatingSystem -OperationTimeoutSec 15 -ErrorAction Stop; $os | Select-Object LastBootUpTime,@{n='UptimeDays';e={[math]::Round(((Get-Date)-$_.LastBootUpTime).TotalDays,2)}},TotalVisibleMemorySize,FreePhysicalMemory,@{n='FreeMemoryPercent';e={if($_.TotalVisibleMemorySize -gt 0){[math]::Round(100*$_.FreePhysicalMemory/$_.TotalVisibleMemorySize,1)}}} | Format-List | Out-Host } catch { Write-Host 'Memory or uptime unavailable.' }; ",
        "notice": "Local read-only check\nResults stay on PC\nUS layout / Caps off"
    },
    {
        "label": "Disk space",
        "kind": "ps",
        "command": "Write-Host '--- Fixed disk capacity ---'; try { Get-CimInstance Win32_LogicalDisk -Filter 'DriveType=3' -OperationTimeoutSec 15 -ErrorAction Stop | Select-Object DeviceID,@{n='SizeGiB';e={[math]::Round($_.Size/1GB,1)}},@{n='FreeGiB';e={[math]::Round($_.FreeSpace/1GB,1)}},@{n='FreePercent';e={if($_.Size -gt 0){[math]::Round(100*$_.FreeSpace/$_.Size,1)}}} | Format-Table -AutoSize | Out-Host } catch { Write-Host 'Disk capacity unavailable.' }; ",
        "notice": "Local read-only check\nResults stay on PC\nUS layout / Caps off"
    },
    {
        "label": "CPU load",
        "kind": "ps",
        "command": "Write-Host '--- CPU load snapshot (not a health verdict) ---'; try { Get-CimInstance Win32_Processor -OperationTimeoutSec 15 -ErrorAction Stop | Select-Object Name,LoadPercentage,NumberOfCores,NumberOfLogicalProcessors | Format-Table -AutoSize | Out-Host } catch { Write-Host 'CPU load unavailable.' }; ",
        "notice": "Local read-only check\nResults stay on PC\nUS layout / Caps off"
    },
    {
        "label": "Top memory processes",
        "kind": "ps",
        "command": "Write-Host '--- Top 10 processes by working set (MiB) ---'; try { Get-Process -ErrorAction Stop | Sort-Object WorkingSet64 -Descending | Select-Object -First 10 -Property ProcessName,Id,@{n='WorkingSetMiB';e={[math]::Round($_.WorkingSet64/1MB,1)}} | Format-Table -AutoSize | Out-Host } catch { Write-Host 'Process memory unavailable.' }; ",
        "notice": "Local read-only check\nResults stay on PC\nUS layout / Caps off"
    },
    {
        "label": "All health checks",
        "kind": "ps",
        "command": "Write-Host '--- Uptime and memory ---'; try { $os=Get-CimInstance Win32_OperatingSystem -OperationTimeoutSec 15 -ErrorAction Stop; $os | Select-Object LastBootUpTime,@{n='UptimeDays';e={[math]::Round(((Get-Date)-$_.LastBootUpTime).TotalDays,2)}},TotalVisibleMemorySize,FreePhysicalMemory,@{n='FreeMemoryPercent';e={if($_.TotalVisibleMemorySize -gt 0){[math]::Round(100*$_.FreePhysicalMemory/$_.TotalVisibleMemorySize,1)}}} | Format-List | Out-Host } catch { Write-Host 'Memory or uptime unavailable.' }; Write-Host '--- Fixed disk capacity ---'; try { Get-CimInstance Win32_LogicalDisk -Filter 'DriveType=3' -OperationTimeoutSec 15 -ErrorAction Stop | Select-Object DeviceID,@{n='SizeGiB';e={[math]::Round($_.Size/1GB,1)}},@{n='FreeGiB';e={[math]::Round($_.FreeSpace/1GB,1)}},@{n='FreePercent';e={if($_.Size -gt 0){[math]::Round(100*$_.FreeSpace/$_.Size,1)}}} | Format-Table -AutoSize | Out-Host } catch { Write-Host 'Disk capacity unavailable.' }; Write-Host '--- CPU load snapshot (not a health verdict) ---'; try { Get-CimInstance Win32_Processor -OperationTimeoutSec 15 -ErrorAction Stop | Select-Object Name,LoadPercentage,NumberOfCores,NumberOfLogicalProcessors | Format-Table -AutoSize | Out-Host } catch { Write-Host 'CPU load unavailable.' }; Write-Host '--- Top 10 processes by working set (MiB) ---'; try { Get-Process -ErrorAction Stop | Sort-Object WorkingSet64 -Descending | Select-Object -First 10 -Property ProcessName,Id,@{n='WorkingSetMiB';e={[math]::Round($_.WorkingSet64/1MB,1)}} | Format-Table -AutoSize | Out-Host } catch { Write-Host 'Process memory unavailable.' }; ",
        "notice": "Local read-only check\nResults stay on PC\nUS layout / Caps off"
    },
    {
        "label": "Adapter status",
        "kind": "ps",
        "command": "Write-Host '--- Adapter status ---'; try { Get-NetAdapter -ErrorAction Stop | Select-Object Name,InterfaceDescription,Status,LinkSpeed,ifIndex | Format-Table -AutoSize | Out-Host } catch { Write-Host 'Adapter status unavailable.' }; ",
        "notice": "Local read-only check\nResults stay on PC\nUS layout / Caps off"
    },
    {
        "label": "Ping gateways",
        "kind": "ps",
        "command": "Write-Host '--- Gateway ping (2 packets each; at most 4 gateways) ---'; try { $gateways=@(Get-CimInstance Win32_NetworkAdapterConfiguration -Filter 'IPEnabled=True' -OperationTimeoutSec 15 -ErrorAction Stop | ForEach-Object { $_.DefaultIPGateway } | Where-Object { $_ } | Select-Object -Unique | Select-Object -First 4); if($gateways.Count -eq 0){Write-Host 'No configured gateways.'}; foreach($gateway in $gateways){try { $reply=Test-Connection -ComputerName $gateway -Count 2 -Quiet -ErrorAction Stop; Write-Host ($gateway+': ping reply = '+$reply) } catch { Write-Host ($gateway+': no reply or test unavailable') }}; Write-Host 'Blocked ICMP can fail even when the gateway works.' } catch { Write-Host 'Gateway configuration unavailable.' }; ",
        "notice": "Ping local gateways\n2 packets / max 4 IPs\nSends network traffic"
    },
    {
        "label": "DNS lookup",
        "kind": "ps",
        "command": "Write-Host '--- DNS lookup: example.com ---'; try { Resolve-DnsName -Name example.com -Type A -DnsOnly -QuickTimeout -ErrorAction Stop | Select-Object Name,Type,IPAddress | Format-Table -AutoSize | Out-Host } catch { Write-Host 'DNS lookup failed or unavailable.' }; ",
        "notice": "DNS: example.com\nUses configured DNS\nSends network traffic"
    },
    {
        "label": "HTTPS port test",
        "kind": "ps",
        "command": "Write-Host '--- TCP connection: example.com port 443 ---'; try { Test-NetConnection -ComputerName example.com -Port 443 -InformationLevel Detailed -WarningAction SilentlyContinue -ErrorAction Stop | Select-Object ComputerName,RemoteAddress,RemotePort,InterfaceAlias,TcpTestSucceeded | Format-List | Out-Host; Write-Host 'TCP reachability only; not a TLS or web-content test.' } catch { Write-Host 'TCP test failed or unavailable.' }; ",
        "notice": "TCP: example.com:443\nMay take a minute\nSends network traffic"
    },
    {
        "label": "Task Manager",
        "kind": "tool",
        "command": "taskmgr.exe",
        "notice": "Opens Windows tool\nNo automated changes\nNormal Windows access"
    },
    {
        "label": "Event Viewer",
        "kind": "tool",
        "command": "eventvwr.msc",
        "notice": "Opens Windows tool\nNo automated changes\nNormal Windows access"
    },
    {
        "label": "Services",
        "kind": "tool",
        "command": "services.msc",
        "notice": "Opens Windows tool\nNo automated changes\nNormal Windows access"
    },
    {
        "label": "Device Manager",
        "kind": "tool",
        "command": "devmgmt.msc",
        "notice": "Opens Windows tool\nNo automated changes\nNormal Windows access"
    },
    {
        "label": "Resource Monitor",
        "kind": "tool",
        "command": "resmon.exe",
        "notice": "Opens Windows tool\nNo automated changes\nNormal Windows access"
    },
    {
        "label": "Network Connections",
        "kind": "tool",
        "command": "ncpa.cpl",
        "notice": "Opens Windows tool\nNo automated changes\nNormal Windows access"
    },
    {
        "label": "Recent errors",
        "kind": "ps",
        "command": "Write-Host '--- Critical/errors: System and Application, last 24 hours, newest 20 each ---'; foreach($log in @('System','Application')){Write-Host $log; try { Get-WinEvent -FilterHashtable @{LogName=$log;Level=1,2;StartTime=(Get-Date).AddDays(-1)} -MaxEvents 20 -ErrorAction Stop | Select-Object TimeCreated,Id,ProviderName,LevelDisplayName | Format-Table -AutoSize | Out-Host } catch { if($_.FullyQualifiedErrorId -like 'NoMatchingEventsFound*'){Write-Host 'No matching events.'}else{Write-Host 'Event log unavailable or access denied.'} }}; ",
        "notice": "Local read-only check\nResults stay on PC\nUS layout / Caps off"
    },
    {
        "label": "Stopped auto services",
        "kind": "ps",
        "command": "Write-Host '--- Automatic services currently stopped (not necessarily failures) ---'; try { $stopped=@(Get-CimInstance Win32_Service -Filter \"StartMode='Auto' AND State='Stopped'\" -OperationTimeoutSec 15 -ErrorAction Stop); if($stopped.Count -eq 0){Write-Host 'No stopped automatic services.'}; $stopped | Select-Object Name,DisplayName,State,StartMode,ExitCode | Format-Table -AutoSize | Out-Host; Write-Host 'Trigger-start and delayed services may be stopped normally. No services changed.' } catch { Write-Host 'Service status unavailable.' }; ",
        "notice": "Local read-only check\nResults stay on PC\nUS layout / Caps off"
    },
    {
        "label": "Update restart status",
        "kind": "ps",
        "command": "Write-Host '--- Windows Update restart requirement ---'; try { $update=New-Object -ComObject Microsoft.Update.SystemInfo -ErrorAction Stop; Write-Host ('Update restart required: '+$update.RebootRequired); Write-Host 'This checks Windows Update only, not every possible restart reason.' } catch { Write-Host 'Update restart status unavailable.' }; ",
        "notice": "Local read-only check\nResults stay on PC\nUS layout / Caps off"
    },
    {
        "label": "All Windows health",
        "kind": "ps",
        "command": "Write-Host '--- Critical/errors: System and Application, last 24 hours, newest 20 each ---'; foreach($log in @('System','Application')){Write-Host $log; try { Get-WinEvent -FilterHashtable @{LogName=$log;Level=1,2;StartTime=(Get-Date).AddDays(-1)} -MaxEvents 20 -ErrorAction Stop | Select-Object TimeCreated,Id,ProviderName,LevelDisplayName | Format-Table -AutoSize | Out-Host } catch { if($_.FullyQualifiedErrorId -like 'NoMatchingEventsFound*'){Write-Host 'No matching events.'}else{Write-Host 'Event log unavailable or access denied.'} }}; Write-Host '--- Automatic services currently stopped (not necessarily failures) ---'; try { $stopped=@(Get-CimInstance Win32_Service -Filter \"StartMode='Auto' AND State='Stopped'\" -OperationTimeoutSec 15 -ErrorAction Stop); if($stopped.Count -eq 0){Write-Host 'No stopped automatic services.'}; $stopped | Select-Object Name,DisplayName,State,StartMode,ExitCode | Format-Table -AutoSize | Out-Host; Write-Host 'Trigger-start and delayed services may be stopped normally. No services changed.' } catch { Write-Host 'Service status unavailable.' }; Write-Host '--- Windows Update restart requirement ---'; try { $update=New-Object -ComObject Microsoft.Update.SystemInfo -ErrorAction Stop; Write-Host ('Update restart required: '+$update.RebootRequired); Write-Host 'This checks Windows Update only, not every possible restart reason.' } catch { Write-Host 'Update restart status unavailable.' }; ",
        "notice": "Local read-only check\nResults stay on PC\nUS layout / Caps off"
    },
    {
        "label": "Save local report",
        "kind": "ps",
        "command": "try { if(!$env:LOCALAPPDATA){throw 'Local AppData unavailable'}; $folder=[IO.Path]::Combine($env:LOCALAPPDATA,'FlipperOps','Reports'); [IO.Directory]::CreateDirectory($folder) | Out-Null; $path=[IO.Path]::Combine($folder,('FlipperOps-'+(Get-Date -Format 'yyyyMMdd-HHmmss')+'-'+[guid]::NewGuid().ToString('N')+'.txt')); $text=(& { Write-Output 'FlipperOps 0.4.0 local report'; Write-Output '--- System overview ---'; try { Get-CimInstance Win32_OperatingSystem -OperationTimeoutSec 15 -ErrorAction Stop | Select-Object Caption,Version,BuildNumber,OSArchitecture,LastBootUpTime,TotalVisibleMemorySize,FreePhysicalMemory | Format-List | Out-String -Width 180 } catch { Write-Output 'System data unavailable, denied or timed out.' }; Write-Output '--- Fixed disk capacity ---'; try { Get-CimInstance Win32_LogicalDisk -Filter 'DriveType=3' -OperationTimeoutSec 15 -ErrorAction Stop | Select-Object DeviceID,@{n='SizeGiB';e={[math]::Round($_.Size/1GB,1)}},@{n='FreeGiB';e={[math]::Round($_.FreeSpace/1GB,1)}},@{n='FreePercent';e={if($_.Size -gt 0){[math]::Round(100*$_.FreeSpace/$_.Size,1)}}} | Format-Table -AutoSize | Out-String -Width 180 } catch { Write-Output 'Disk capacity unavailable.' }; Write-Output '--- Critical/errors: System and Application, last 24 hours, newest 20 each ---'; foreach($log in @('System','Application')){Write-Output $log; try { Get-WinEvent -FilterHashtable @{LogName=$log;Level=1,2;StartTime=(Get-Date).AddDays(-1)} -MaxEvents 20 -ErrorAction Stop | Select-Object TimeCreated,Id,ProviderName,LevelDisplayName | Format-Table -AutoSize | Out-String -Width 180 } catch { if($_.FullyQualifiedErrorId -like 'NoMatchingEventsFound*'){Write-Output 'No matching events.'}else{Write-Output 'Event log unavailable or access denied.'} }}; Write-Output '--- Automatic services currently stopped (not necessarily failures) ---'; try { $stopped=@(Get-CimInstance Win32_Service -Filter \"StartMode='Auto' AND State='Stopped'\" -OperationTimeoutSec 15 -ErrorAction Stop); if($stopped.Count -eq 0){Write-Output 'No stopped automatic services.'}; $stopped | Select-Object Name,DisplayName,State,StartMode,ExitCode | Format-Table -AutoSize | Out-String -Width 180; Write-Output 'Trigger-start and delayed services may be stopped normally. No services changed.' } catch { Write-Output 'Service status unavailable.' }; Write-Output '--- Windows Update restart requirement ---'; try { $update=New-Object -ComObject Microsoft.Update.SystemInfo -ErrorAction Stop; Write-Output ('Update restart required: '+$update.RebootRequired); Write-Output 'This checks Windows Update only, not every possible restart reason.' } catch { Write-Output 'Update restart status unavailable.' }; } | Out-String -Width 180); $stream=$null; $writer=$null; try { $stream=[IO.File]::Open($path,[IO.FileMode]::CreateNew,[IO.FileAccess]::Write,[IO.FileShare]::None); $writer=New-Object IO.StreamWriter($stream); $writer.Write($text); $writer.Flush() } finally { if($writer){$writer.Dispose()}elseif($stream){$stream.Dispose()} }; Write-Host ('Report saved: '+$path); Write-Host 'Review before sharing. Results may include device and service details.' } catch { Write-Host 'Report could not be completed. Check storage/access; a partial file may exist.' }; ",
        "notice": "Writes report on PC\nLocal AppData folder\nSystem + health data"
    }
];
let groups = [
    {
        "label": "Diagnostics",
        "ids": [
            0,
            1,
            2,
            3,
            4
        ]
    },
    {
        "label": "Quick health check",
        "ids": [
            5,
            6,
            7,
            8,
            9
        ]
    },
    {
        "label": "Network tests",
        "ids": [
            10,
            11,
            12,
            13
        ]
    },
    {
        "label": "Windows tools",
        "ids": [
            14,
            15,
            16,
            17,
            18,
            19
        ]
    },
    {
        "label": "Windows health",
        "ids": [
            20,
            21,
            22,
            23,
            24
        ]
    }
];
let state = { selection: -1, section: -1, page: "menu" };
let views = {
    menu: submenu.makeWith({ header: "FlipperOps 0.4.0" }, ["Diagnostics", "Quick health check", "Network tests", "Windows tools", "Windows health", "Help / DelTrix", "Exit"]),
    sections: [],
    confirm: dialog.makeWith({ header: "", text: "", left: "Cancel", right: "Run" }),
    status: dialog.makeWith({ header: "FlipperOps", text: "", center: "Menu" })
};
for (let i = 0; i < groups.length; i++) {
    let labels = [];
    for (let j = 0; j < groups[i].ids.length; j++) { labels.push(actions[groups[i].ids[j]].label); }
    views.sections.push(submenu.makeWith({ header: groups[i].label }, labels));
}
// Config-object path initializes Momentum's built-in US map.
badusb.setup({ vid: 0x046D, pid: 0xC529 });

function sendAction(usb, action) {
    if (!usb.isConnected()) { return "USB disconnected.\nNothing sent.\nReconnect and retry."; }
    usb.press("GUI", "r");
    delay(750);
    if (!usb.isConnected()) { return "USB lost at launch.\nCheck and clear PC.\nNo automatic retry."; }
    usb.press("CTRL", "a");
    if (action.kind === "tool") {
        usb.print(action.command, 20);
        if (!usb.isConnected()) { return "USB lost at launch.\nCheck and clear PC.\nNo automatic retry."; }
        usb.press("ENTER");
        return "Launch sent.\nCheck tool on PC.\nNo return channel.";
    }
    usb.print("powershell.exe -NoLogo -NoProfile -NoExit", 20);
    if (!usb.isConnected()) { return "USB lost at launch.\nCheck and clear PC.\nNo automatic retry."; }
    usb.press("ENTER");
    delay(5000);
    if (!usb.isConnected()) { return "USB lost at launch.\nCheck and clear PC.\nNo automatic retry."; }
    usb.print("Write-Host 'FlipperOps 0.4.0 - DelTrix Technology'; " + action.command + "Write-Host 'Finished. Review results above; close this window when done.'", 5);
    if (!usb.isConnected()) { return "USB lost mid-send.\nCheck and clear PC.\nNo automatic retry."; }
    usb.press("ENTER");
    return "Command sent.\nCheck results on PC.\nNo return channel.";
}

eventLoop.subscribe(views.menu.chosen, function (_sub, index, gui, loop, views, state) {
    if (state.page !== "menu") { return; }
    if (index === 6) { loop.stop(); return; }
    if (index === 5) {
        state.section = -1;
        state.page = "status";
        views.status.set("text", "DelTrix Technology\nUS layout / Caps off\nRun executes on PC.");
        gui.viewDispatcher.switchTo(views.status);
        return;
    }
    if (index < 0 || index >= views.sections.length || index % 1 !== 0) { return; }
    state.section = index;
    state.page = "section";
    gui.viewDispatcher.switchTo(views.sections[index]);
}, gui, eventLoop, views, state);

for (let i = 0; i < groups.length; i++) {
    eventLoop.subscribe(views.sections[i].chosen, function (_sub, index, section, gui, views, state, groups, actions) {
        if (state.page !== "section" || state.section !== section) { return; }
        if (index < 0 || index >= groups[section].ids.length || index % 1 !== 0) { return; }
        state.selection = groups[section].ids[index];
        state.page = "confirm";
        views.confirm.set("header", actions[state.selection].label);
        views.confirm.set("text", actions[state.selection].notice);
        gui.viewDispatcher.switchTo(views.confirm);
    }, i, gui, views, state, groups, actions);
}
eventLoop.subscribe(views.confirm.input, function (_sub, button, gui, views, state, usb, actions, send) {
    if (state.page !== "confirm") { return; }
    if (button === "left") {
        state.selection = -1;
        state.page = "section";
        gui.viewDispatcher.switchTo(views.sections[state.section]);
    } else if (button === "right") {
        let selection = state.selection;
        state.selection = -1;
        state.page = "status";
        if (selection < 0 || selection >= actions.length) { return; }
        views.status.set("text", "Sending action...\nKeep desktop focused\nPlease wait...");
        gui.viewDispatcher.switchTo(views.status);
        views.status.set("text", send(usb, actions[selection]));
        usb.release();
    }
}, gui, views, state, badusb, actions, sendAction);
eventLoop.subscribe(views.status.input, function (_sub, button, gui, views, state) {
    if (state.page !== "status") { return; }
    if (state.section < 0) {
        state.page = "menu";
        gui.viewDispatcher.switchTo(views.menu);
    } else {
        state.page = "section";
        gui.viewDispatcher.switchTo(views.sections[state.section]);
    }
}, gui, views, state);
eventLoop.subscribe(gui.viewDispatcher.navigation, function (_sub, _item, gui, loop, views, state) {
    if (state.page === "menu") { loop.stop(); return; }
    state.selection = -1;
    if (state.page === "section" || state.section < 0) {
        state.page = "menu";
        state.section = -1;
        gui.viewDispatcher.switchTo(views.menu);
    } else {
        state.page = "section";
        gui.viewDispatcher.switchTo(views.sections[state.section]);
    }
}, gui, eventLoop, views, state);
gui.viewDispatcher.switchTo(views.menu);
eventLoop.run();
badusb.release();
badusb.quit();

