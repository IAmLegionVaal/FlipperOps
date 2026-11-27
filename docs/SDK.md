# SDK verification

## v0.3.0 submenus

Four submenu views reuse the tagged submenu children API. Callbacks and the shared send helper receive explicit state/dependencies. Tool launch uses the existing badusb.press/print sequence with fixed Windows targets. No new firmware module is required. The user confirmed v0.2.0 launch works; new submenu display and resource use still require physical acceptance.

Network command references: [Get-NetAdapter](https://learn.microsoft.com/en-us/powershell/module/netadapter/get-netadapter), [Test-Connection for Windows PowerShell 5.1](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/test-connection?view=powershell-5.1), [Resolve-DnsName](https://learn.microsoft.com/en-us/powershell/module/dnsclient/resolve-dnsname), [Test-NetConnection](https://learn.microsoft.com/en-us/powershell/module/nettcpip/test-netconnection).

## v0.2.0 launcher

The device now uses badusb.press for GUI+r, CTRL+a and ENTER, built-in delay for launch timing, and badusb.print for the launcher and fixed diagnostic command. It intentionally submits commands after device-side Run confirmation. It does not require the optional host token protocol. The explicit configuration-object keyboard-map fix below remains in place. Historical statements about not submitting Enter apply only to v0.1.0.

Momentum's tagged BadUSB documentation defines these key names and methods: https://github.com/Next-Flip/Momentum-Firmware/blob/mntm-012/documentation/js/js_badusb.md . PowerShell launcher arguments are documented at https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_powershell_exe?view=powershell-5.1 . Physical timing and focus remain unverified for the new sequence.

Checked on 2026-11-24 against official release **1.5.1** and current developer documentation. No physical device run was performed.

An important discrepancy was found: the generated submenu documentation shows an older `items` property. Firmware 1.5.1's SDK declarations, native implementation and bundled example use **children as the second argument to `makeWith`** (API changed in JS SDK 0.4). FlipperOps follows the tagged source and rejects incompatible SDK versions before loading HID.

Firmware 1.5.1 defines `JS_SDK_MAJOR 1` and `JS_SDK_MINOR 0` in `js_modules.h`. The compatibility guard therefore requests **1.0**, not the historical 0.4 API introduction version. The major version must match; using a 0.4 guard would reject this firmware.

| Used API | Verification |
| --- | --- |
| `isSdkCompatible(1, 0)`, `die` | Official built-ins; fail closed on incompatible SDK |
| `eventLoop.subscribe`, `run`, `stop` | Explicit callback arguments, one subscription per source |
| `submenu.makeWith({header}, children)`, `chosen` | Tagged 1.5.1 declaration/native source; zero-based index |
| `dialog.makeWith`, `set`, `input` | header/text/buttons; left/center/right event strings |
| `gui.viewDispatcher.switchTo`, `navigation` | Native view dispatch and Back handling |
| `badusb.setup`, `isConnected`, `print`, `release`, `quit` | Explicit default HID identity and built-in US layout; print does not submit Enter |

Primary sources:

- [Official 1.5.1 release](https://github.com/flipperdevices/flipperzero-firmware/releases/tag/1.5.1)
- [1.5.1 SDK version constants](https://github.com/flipperdevices/flipperzero-firmware/blob/1.5.1/applications/system/js_app/js_modules.h)
- [1.5.1 submenu declaration](https://github.com/flipperdevices/flipperzero-firmware/blob/1.5.1/applications/system/js_app/packages/fz-sdk/gui/submenu.d.ts)
- [1.5.1 native submenu implementation](https://github.com/flipperdevices/flipperzero-firmware/blob/1.5.1/applications/system/js_app/modules/js_gui/submenu.c)
- [1.5.1 bundled GUI example](https://github.com/flipperdevices/flipperzero-firmware/blob/1.5.1/applications/system/js_app/examples/apps/Scripts/gui.js)
- [1.5.1 BadUSB declarations](https://github.com/flipperdevices/flipperzero-firmware/blob/1.5.1/applications/system/js_app/packages/fz-sdk/badusb/index.d.ts)
- [Built-ins](https://developer.flipper.net/flipperzero/doxygen/js_builtin.html)
- [Event loop and closure limitations](https://developer.flipper.net/flipperzero/doxygen/js_event_loop.html)
- [GUI](https://developer.flipper.net/flipperzero/doxygen/js_gui.html), [dialog](https://developer.flipper.net/flipperzero/doxygen/js_gui__dialog.html), [BadUSB](https://developer.flipper.net/flipperzero/doxygen/js_badusb.html)

The JavaScript is authored directly for mJS, with `let`, functions and explicit context parameters. Node tests model the APIs and isolate callbacks, but cannot prove interpreter compatibility, native resource cleanup, display layout or USB timing. Those require the hardware checklist.

## Momentum mntm-012 initialization fix — 2026-11-25

qFlipper reported MNTM-012, build date 31 DEC 2025, CONNECTED on COM3. The installed FlipperOps.js was downloaded before replacement and matched the reviewed implementation.

In the tagged Momentum implementation, zero-argument `badusb.setup()` starts HID without initializing `layout`. The configuration-object path initializes it from `hid_asciimap` when `layoutPath` is omitted. FlipperOps now passes `{ vid: 0x046D, pid: 0xC529 }`, preserving the firmware's default HID identity and initializing its built-in US map. No external keyboard-layout file is required. This addresses a source-confirmed initialization defect; its role in the reported failure still needs a physical typing test.

Sources: [mntm-012 BadUSB implementation](https://github.com/Next-Flip/Momentum-Firmware/blob/mntm-012/applications/system/js_app/modules/js_badusb.c), [default HID identity](https://github.com/Next-Flip/Momentum-Firmware/blob/mntm-012/targets/furi_hal_include/furi_hal_usb_hid.h).

The tagged submenu documentation still lists an obsolete items property; the native implementation accepts children, matching this script. Starting BadUSB changes the USB profile and interrupts qFlipper; qFlipper CONNECTED/READY does not certify HID typing. Close qFlipper before manual acceptance testing.


## v0.4.0 Windows health references
- https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.diagnostics/get-winevent?view=powershell-5.1
- https://learn.microsoft.com/en-us/windows/win32/wua_sdk/isysteminformation-properties
- https://learn.microsoft.com/en-us/windows/desktop/api/Wuapi/nn-wuapi-isysteminformation

No additional Flipper APIs are required. Windows Update COM failure is reported as unavailable; a false result does not rule out other restart reasons.

## v0.4.1 memory fix
Verified against mntm-012 SDK declarations: storage.openFile(path, "r", "open_existing"), File.size/read("ascii", count)/seekAbsolute/close; gui View.setChildren. File open returns undefined on failure. Sources:
- https://github.com/Next-Flip/Momentum-Firmware/blob/mntm-012/applications/system/js_app/packages/fz-sdk/storage/index.d.ts
- https://github.com/Next-Flip/Momentum-Firmware/blob/mntm-012/applications/system/js_app/packages/fz-sdk/gui/index.d.ts
- https://github.com/Next-Flip/Momentum-Firmware/blob/mntm-012/applications/system/js_app/packages/fz-sdk/gui/submenu.d.ts
