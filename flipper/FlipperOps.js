// FlipperOps 0.1.0 | DelTrix Technology | MIT
// JS SDK 1.0 (official 1.5.1 / Momentum mntm-012). Sends a selection token only, NEVER Enter or a shell command.
if (!isSdkCompatible(1, 0)) { die("FlipperOps needs JS SDK 1.0. Use SDK 1.0-compatible firmware."); }
let eventLoop = require("event_loop");
let gui = require("gui");
let submenu = require("gui/submenu");
let dialog = require("gui/dialog");
let badusb = require("badusb");

let state = { token: "", page: "menu" };
let tokens = ["system", "hardware", "network", "dns", "all"];
let views = {
    menu: submenu.makeWith({ header: "FlipperOps 0.1.0" }, [
        "System overview", "Hardware / storage", "Network config", "DNS config", "All diagnostics", "Help / DelTrix", "Exit"
    ]),
    confirm: dialog.makeWith({ header: "Host ready?", text: "Focus FlipperOps\nSelection prompt.\nUSB keyboard: US", left: "Cancel", right: "Type" }),
    status: dialog.makeWith({ header: "FlipperOps", text: "", center: "Menu" })
};
// Momentum mntm-012 only initializes the character map on the config-object path.
// Preserve the firmware's default HID identity; omitting layoutPath loads built-in US.
badusb.setup({ vid: 0x046D, pid: 0xC529 });
eventLoop.subscribe(views.menu.chosen, function (_sub, index, gui, loop, views, state, tokens) {
    if (index === 6) { loop.stop(); return; }
    if (index === 5) {
        state.page = "status";
        views.status.set("text", "DelTrix Technology\nStart host app first.\nResults stay on PC.");
        gui.viewDispatcher.switchTo(views.status);
        return;
    }
    if (index < 0 || index > 4) { return; }
    state.token = tokens[index];
    state.page = "confirm";
    views.confirm.set("header", state.token);
    gui.viewDispatcher.switchTo(views.confirm);
}, gui, eventLoop, views, state, tokens);

eventLoop.subscribe(views.confirm.input, function (_sub, button, gui, views, state, usb) {
    if (state.page !== "confirm") { return; }
    if (button === "left") {
        state.token = "";
        state.page = "menu";
        gui.viewDispatcher.switchTo(views.menu);
    } else if (button === "right") {
        state.page = "status";
        if (usb.isConnected()) {
            usb.print(state.token, 50);
            views.status.set("text", "Selection typed.\nReview on PC, Enter.\nThen confirm RUN.");
        } else {
            views.status.set("text", "USB disconnected.\nNothing sent.\nReconnect and retry.");
        }
        state.token = "";
        gui.viewDispatcher.switchTo(views.status);
    }
}, gui, views, state, badusb);

eventLoop.subscribe(views.status.input, function (_sub, _button, gui, views, state) {
    state.page = "menu";
    gui.viewDispatcher.switchTo(views.menu);
}, gui, views, state);
eventLoop.subscribe(gui.viewDispatcher.navigation, function (_sub, _item, gui, loop, views, state) {
    if (state.page === "menu") { loop.stop(); return; }
    state.token = "";
    state.page = "menu";
    gui.viewDispatcher.switchTo(views.menu);
}, gui, eventLoop, views, state);
gui.viewDispatcher.switchTo(views.menu);
eventLoop.run();
badusb.release();
badusb.quit();

