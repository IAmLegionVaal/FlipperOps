// FlipperOps 0.4.1 | Created by Dewald | MIT
// Generated action metadata follows. Commands stay on the SD card.
if (!isSdkCompatible(1, 0)) { die("FlipperOps needs JS SDK 1.0."); }
let eventLoop = require("event_loop");
let gui = require("gui");
let submenu = require("gui/submenu");
let dialog = require("gui/dialog");
/* CATALOG */
let state = { selection: -1, section: -1, page: "menu" };
let views = {
    menu: submenu.makeWith({ header: "FlipperOps 0.4.1" }, ["Diagnostics", "Quick health check", "Network tests", "Windows tools", "Windows health", "Help / About", "Exit"]),
    section: submenu.makeWith({ header: "" }, []),
    confirm: dialog.makeWith({ header: "", text: "", left: "Cancel", right: "Run" }),
    status: dialog.makeWith({ header: "FlipperOps", text: "", center: "Menu" })
};

// Preflight before any HID input. A checksum detects accidental corruption, not tampering.
function sendAction(usb, storage, action, pack) {
    let file = storage.openFile("/ext/apps/Scripts/FlipperOps-0.4.1.dat", "r", "open_existing");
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
