// FlipperOps 0.5.0 | Created by Dewald | MIT
// Generated action metadata follows. Commands stay on the SD card.
if (!isSdkCompatible(1, 0)) { die("FlipperOps needs JS SDK 1.0."); }
let eventLoop = require("event_loop");
let gui = require("gui");
let submenu = require("gui/submenu");
let dialog = require("gui/dialog");
let actions = [["System overview",17,461,41826,0,0],["Hardware / storage",478,695,61434,0,0],["Network config",1173,468,41900,0,0],["DNS config",1641,456,40616,0,0],["All diagnostics",2097,1708,22019,0,0],["Uptime / memory",3805,628,56351,0,0],["Disk space",4433,569,49023,0,0],["CPU load",5002,427,37956,0,0],["Top memory processes",5429,462,40345,0,0],["All health checks",5891,1714,19918,0,0],["Adapter status",7605,357,31789,0,0],["Ping gateways",7962,869,11136,0,1],["DNS lookup",8831,391,34238,0,2],["HTTPS port test",9222,558,49992,0,3],["Task Manager",9780,11,1129,1,4],["Event Viewer",9791,12,1266,1,4],["Services",9803,12,1237,1,4],["Device Manager",9815,11,1125,1,4],["Resource Monitor",9826,10,1028,1,4],["Network Connections",9836,8,783,1,4],["Recent errors",9844,667,59039,0,0],["Stopped auto services",10511,671,60140,0,0],["Update restart status",11182,471,42474,0,0],["All Windows health",11653,1561,8801,0,0],["Save local report",13214,3357,35375,0,5],["Domain membership state",16571,534,48088,0,6],["Time service state",17105,494,44256,0,6],["Hello policy observation",17599,674,60166,0,6]];
let groups = [["Diagnostics",[0,1,2,3,4]],["Quick health check",[5,6,7,8,9]],["Network tests",[10,11,12,13]],["Windows tools",[14,15,16,17,18,19]],["Windows health",[20,21,22,23,24,25,26,27]]];
let notices = ["Local read-only check\nResults stay on PC\nUS layout / Caps off","Ping local gateways\n2 packets / max 4 IPs\nSends network traffic","DNS: example.com\nUses configured DNS\nSends network traffic","TCP: example.com:443\nMay take a minute\nSends network traffic","Opens Windows tool\nNo automated changes\nNormal Windows access","Writes report on PC\nLocal AppData folder\nSystem + health data","Local read-only check\nNo network requests\nUnknown is not healthy"];
let pack = {"header":"FlipperOps 0.5.0\n","size":18273};
let state = { selection: -1, section: -1, page: "menu" };
let views = {
    menu: submenu.makeWith({ header: "FlipperOps 0.5.0" }, ["Diagnostics", "Quick health check", "Network tests", "Windows tools", "Windows health", "Help / About", "Exit"]),
    section: submenu.makeWith({ header: "" }, []),
    confirm: dialog.makeWith({ header: "", text: "", left: "Cancel", right: "Run" }),
    status: dialog.makeWith({ header: "FlipperOps", text: "", center: "Menu" })
};

// Preflight before any HID input. A checksum detects accidental corruption, not tampering.
function sendAction(usb, storage, action, pack) {
    let file = storage.openFile("/ext/apps/Scripts/FlipperOps-0.5.0.dat", "r", "open_existing");
    if (!file) { return "Command file missing.\nInstall both files.\nNothing sent."; }
    let valid = file.size() === pack.size && file.read("ascii", pack.header.length) === pack.header;
    if (valid) { valid = file.seekAbsolute(action[1]); }
    let remaining = action[2];
    let checksum = 0;
    while (valid && remaining > 0) {
        let count = remaining > 256 ? 256 : remaining;
        let chunk = file.read("ascii", count);
        if (chunk.length !== count) { valid = false; break; }
        for (let i = 0; i < chunk.length; i++) {
            let code = chunk.charCodeAt(i);
            if (code < 32 || code > 126) { valid = false; break; }
            checksum = (checksum + code) % 65521;
        }
        remaining = remaining - count;
    }
    if (!valid || checksum !== action[3] || !file.seekAbsolute(action[1])) {
        file.close();
        return "Command file invalid.\nReinstall both files.\nNothing sent.";
    }
    // Delay HID setup until the user confirms Run; menu startup remains USB-neutral.
    usb.setup({ vid: 0x046D, pid: 0xC529 });
    delay(1500);
    let result = "USB disconnected.\nNothing sent.\nReconnect and retry.";
    if (usb.isConnected()) {
        usb.press("GUI", "r");
        delay(750);
        valid = usb.isConnected();
        if (valid) { usb.press("CTRL", "a"); }
        if (valid && action[4] === 0) {
            usb.print("powershell.exe -NoLogo -NoProfile -NoExit", 20);
            valid = usb.isConnected();
            if (valid) { usb.press("ENTER"); delay(5000); valid = usb.isConnected(); }
        }
        remaining = action[2];
        while (valid && remaining > 0) {
            let count = remaining > 256 ? 256 : remaining;
            let chunk = file.read("ascii", count);
            if (chunk.length !== count) { valid = false; break; }
            usb.print(chunk, action[4] === 0 ? 5 : 20);
            valid = usb.isConnected();
            remaining = remaining - count;
        }
        result = "Send interrupted.\nCheck and clear PC.\nNo automatic retry.";
        if (valid) {
            usb.press("ENTER");
            result = "Command sent.\nCheck results on PC.\nNo return channel.";
        }
    }
    file.close();
    usb.release();
    usb.quit();
    return result;
}

eventLoop.subscribe(views.menu.chosen, function (_sub, index, gui, loop, views, state, groups, actions) {
    if (state.page !== "menu") { return; }
    if (index === 6) { loop.stop(); return; }
    if (index === 5) {
        state.section = -1; state.page = "status";
        views.status.set("text", "Created by Dewald\nUS layout / Caps off\nRun executes on PC.");
        gui.viewDispatcher.switchTo(views.status); return;
    }
    if (index < 0 || index >= groups.length || index % 1 !== 0) { return; }
    state.section = index; state.page = "section";
    let labels = [];
    for (let i = 0; i < groups[index][1].length; i++) { labels.push(actions[groups[index][1][i]][0]); }
    views.section.set("header", groups[index][0]);
    views.section.setChildren(labels);
    gui.viewDispatcher.switchTo(views.section);
}, gui, eventLoop, views, state, groups, actions);

eventLoop.subscribe(views.section.chosen, function (_sub, index, gui, views, state, groups, actions, notices) {
    if (state.page !== "section") { return; }
    if (index < 0 || index >= groups[state.section][1].length || index % 1 !== 0) { return; }
    state.selection = groups[state.section][1][index]; state.page = "confirm";
    views.confirm.set("header", actions[state.selection][0]);
    views.confirm.set("text", notices[actions[state.selection][5]]);
    gui.viewDispatcher.switchTo(views.confirm);
}, gui, views, state, groups, actions, notices);

eventLoop.subscribe(views.confirm.input, function (_sub, button, gui, views, state, actions, pack, send) {
    if (state.page !== "confirm") { return; }
    if (button === "left") {
        state.selection = -1; state.page = "section";
        gui.viewDispatcher.switchTo(views.section);
    } else if (button === "right") {
        let selection = state.selection;
        state.selection = -1; state.page = "status";
        if (selection < 0 || selection >= actions.length) { return; }
        views.status.set("text", "Sending action...\nKeep desktop focused\nPlease wait...");
        gui.viewDispatcher.switchTo(views.status);
        views.status.set("text", send(require("badusb"), require("storage"), actions[selection], pack));
    }
}, gui, views, state, actions, pack, sendAction);

eventLoop.subscribe(views.status.input, function (_sub, button, gui, views, state) {
    if (state.page !== "status") { return; }
    state.page = state.section < 0 ? "menu" : "section";
    gui.viewDispatcher.switchTo(state.section < 0 ? views.menu : views.section);
}, gui, views, state);

eventLoop.subscribe(gui.viewDispatcher.navigation, function (_sub, _item, gui, loop, views, state) {
    if (state.page === "menu") { loop.stop(); return; }
    state.selection = -1;
    if (state.page === "section" || state.section < 0) {
        state.page = "menu"; state.section = -1;
        gui.viewDispatcher.switchTo(views.menu);
    } else {
        state.page = "section";
        gui.viewDispatcher.switchTo(views.section);
    }
}, gui, eventLoop, views, state);
gui.viewDispatcher.switchTo(views.menu);
eventLoop.run();
