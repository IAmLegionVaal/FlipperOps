// FlipperOps 0.2.0 | DelTrix Technology | MIT
// Confirmed menu actions open visible Windows PowerShell and run fixed read-only queries.
if (!isSdkCompatible(1, 0)) { die("FlipperOps needs JS SDK 1.0. Use SDK 1.0-compatible firmware."); }
let eventLoop = require("event_loop");
let gui = require("gui");
let submenu = require("gui/submenu");
let dialog = require("gui/dialog");
let badusb = require("badusb");

let state = { selection: -1, page: "menu" };
let tokens = ["system", "hardware", "network", "dns", "all"];
// Plain, reviewable PowerShell. No downloads, policy changes, elevation or report writes.
let commands = [
    "Write-Host '--- System overview ---'; try { Get-CimInstance Win32_OperatingSystem -OperationTimeoutSec 15 -ErrorAction Stop | Select-Object Caption,Version,BuildNumber,OSArchitecture,LastBootUpTime,TotalVisibleMemorySize,FreePhysicalMemory | Format-List | Out-Host } catch { Write-Host 'System data unavailable, denied or timed out.' }; ",
    "Write-Host '--- Processors ---'; try { Get-CimInstance Win32_Processor -OperationTimeoutSec 15 -ErrorAction Stop | Select-Object Name,NumberOfCores,NumberOfLogicalProcessors | Format-List | Out-Host } catch { Write-Host 'CPU data unavailable, denied or timed out.' }; Write-Host '--- Local disks (bytes) ---'; try { Get-CimInstance Win32_LogicalDisk -Filter 'DriveType=3' -OperationTimeoutSec 15 -ErrorAction Stop | Select-Object DeviceID,FileSystem,Size,FreeSpace | Format-Table -AutoSize | Out-Host } catch { Write-Host 'Disk data unavailable, denied or timed out.' }; ",
    "Write-Host '--- Network configuration ---'; try { Get-CimInstance Win32_NetworkAdapterConfiguration -Filter 'IPEnabled=True' -OperationTimeoutSec 15 -ErrorAction Stop | Select-Object InterfaceIndex,DHCPEnabled,IPAddress,IPSubnet,DefaultIPGateway | Format-List | Out-Host } catch { Write-Host 'Network data unavailable, denied or timed out.' }; ",
    "Write-Host '--- DNS configuration (no reachability test) ---'; try { Get-CimInstance Win32_NetworkAdapterConfiguration -Filter 'IPEnabled=True' -OperationTimeoutSec 15 -ErrorAction Stop | Select-Object InterfaceIndex,DNSServerSearchOrder | Format-List | Out-Host } catch { Write-Host 'DNS data unavailable, denied or timed out.' }; "
];
commands[4] = commands[0] + commands[1] + commands[2] + commands[3];
let views = {
    menu: submenu.makeWith({ header: "FlipperOps 0.2.0" }, [
        "System overview", "Hardware / storage", "Network config", "DNS config", "All diagnostics", "Help / DelTrix", "Exit"
    ]),
    confirm: dialog.makeWith({ header: "Run on Windows?", text: "Opens PowerShell\nRuns read-only checks\nUS layout / Caps off", left: "Cancel", right: "Run" }),
    status: dialog.makeWith({ header: "FlipperOps", text: "", center: "Menu" })
};
// Momentum mntm-012 only initializes the character map on the config-object path.
// Preserve the firmware's default HID identity; omitting layoutPath loads built-in US.
badusb.setup({ vid: 0x046D, pid: 0xC529 });
eventLoop.subscribe(views.menu.chosen, function (_sub, index, gui, loop, views, state, tokens) {
    if (index === 6) { loop.stop(); return; }
    if (index === 5) {
        state.page = "status";
        views.status.set("text", "DelTrix Technology\nRun opens PowerShell\nResults stay on PC.");
        gui.viewDispatcher.switchTo(views.status);
        return;
    }
    if (index < 0 || index > 4) { return; }
    state.selection = index;
    state.page = "confirm";
    views.confirm.set("header", tokens[index]);
    gui.viewDispatcher.switchTo(views.confirm);
}, gui, eventLoop, views, state, tokens);

eventLoop.subscribe(views.confirm.input, function (_sub, button, gui, views, state, usb, commands) {
    if (state.page !== "confirm") { return; }
    if (button === "left") {
        state.selection = -1;
        state.page = "menu";
        gui.viewDispatcher.switchTo(views.menu);
    } else if (button === "right") {
        let selection = state.selection;
        state.selection = -1;
        state.page = "status";
        if (selection < 0 || selection > 4) { return; }
        if (usb.isConnected()) {
            views.status.set("text", "Opening PowerShell\nKeep PC focused\nPlease wait...");
            gui.viewDispatcher.switchTo(views.status);
            usb.press("GUI", "r");
            delay(750);
            if (usb.isConnected()) {
                usb.press("CTRL", "a");
                usb.print("powershell.exe -NoLogo -NoProfile -NoExit", 20);
                if (usb.isConnected()) {
                    usb.press("ENTER");
                    delay(5000);
                    if (usb.isConnected()) {
                        usb.print("Write-Host 'FlipperOps 0.2.0 - DelTrix Technology'; " + commands[selection] + "Write-Host 'Finished. Review results above; close this window when done.'", 5);
                        if (usb.isConnected()) {
                            usb.press("ENTER");
                            views.status.set("text", "Command sent.\nCheck results on PC.\nNo return channel.");
                        } else {
                            views.status.set("text", "USB lost mid-send.\nCheck and clear PC.\nNo automatic retry.");
                        }
                    } else {
                        views.status.set("text", "USB lost at launch.\nCheck and clear PC.\nNo automatic retry.");
                    }
                } else {
                    views.status.set("text", "USB lost at launch.\nCheck and clear PC.\nNo automatic retry.");
                }
            } else {
                views.status.set("text", "USB lost at launch.\nCheck and clear PC.\nNo automatic retry.");
            }
            usb.release();
        } else {
            views.status.set("text", "USB disconnected.\nNothing sent.\nReconnect and retry.");
        }
        gui.viewDispatcher.switchTo(views.status);
    }
}, gui, views, state, badusb, commands);

eventLoop.subscribe(views.status.input, function (_sub, _button, gui, views, state) {
    state.page = "menu";
    gui.viewDispatcher.switchTo(views.menu);
}, gui, views, state);
eventLoop.subscribe(gui.viewDispatcher.navigation, function (_sub, _item, gui, loop, views, state) {
    if (state.page === "menu") { loop.stop(); return; }
    state.selection = -1;
    state.page = "menu";
    gui.viewDispatcher.switchTo(views.menu);
}, gui, eventLoop, views, state);
gui.viewDispatcher.switchTo(views.menu);
eventLoop.run();
badusb.release();
badusb.quit();

