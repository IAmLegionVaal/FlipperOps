# Architecture

## Device launcher (v0.2.0)

The menu uses event_loop, gui, gui/submenu, gui/dialog and badusb with JS SDK 1.0. Callback state is passed explicitly for mJS. Explicit HID setup options initialize Momentum's built-in US map while preserving its default HID identity.

States are menu, confirmation and status. A valid selection only launches after the right-hand **Run** event. The selection is cleared before sending to suppress duplicate confirmations. Cancel, Back, help and startup send no keystrokes.

The launch sequence is Windows+R, a 750 ms delay, Ctrl+A, the fixed command `powershell.exe -NoLogo -NoProfile -NoExit`, Enter, a five-second delay, then the selected plain-text diagnostic command and Enter. The short launcher avoids putting the full diagnostic script into the Run dialog. The new window remains visible.

Commands are a fixed array in the script, not user-entered shell text. They query local CIM classes with a 15-second timeout per query, select named fields and display results. All diagnostics combines the same four command sections; each query handles provider failure independently. Five queries do not imply a 15-second total deadline.

USB connection checks occur before launch and between stages, including before the final Enter. An observed disconnect suppresses subsequent submission and asks the operator to inspect the PC; no automatic retry occurs. Brief disconnect/reconnect between samples, dropped characters and focus changes cannot be detected by this one-way HID channel. Timing is an assumption, not a handshake.

The event loop is synchronous during transmission. The operator should not rely on Back cancelling an in-flight command. No diagnostics are sent before Run. The normal exit path releases keys and restores USB through quit.

## Optional host module

The separate host module retains exact token dispatch, local read-only collectors, RUN confirmation and optional SAVE confirmation. The device launcher does not use this module. Direct module invocation is an explicit API and does not prompt.

The optional report includes product/version/time/selection and minimized results. Its local-path checks reduce accidental network or sync writes but are not an adversarial filesystem boundary.

Neither mode uploads results or provides a PC-to-Flipper return channel. The launcher does not intentionally save reports; Windows and PowerShell may create their normal history or audit records.

