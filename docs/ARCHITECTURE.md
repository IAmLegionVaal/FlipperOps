# Architecture

## Device launcher (v0.3.0)

The root menu leads to four prebuilt submenu views: Diagnostics, Quick health check, Network tests and Windows tools. Each submenu maps fixed indices to an action table. Cancel and Back return to the parent submenu; Back from there returns to the root. Events from stale views and invalid indices are ignored. The send helper and all callback dependencies are explicit mJS arguments.

Twenty actions consist of 14 PowerShell payloads and six direct Windows tool launches. Tools use the same Run-dialog sequence but enter only an allowlisted executable/control-panel target, skipping PowerShell and its startup wait. Probe actions identify local gateways or example.com in confirmation and are not part of either local aggregate. No arbitrary target or command input is accepted.

The menu uses event_loop, gui, gui/submenu, gui/dialog and badusb with JS SDK 1.0. Callback state is passed explicitly for mJS. Explicit HID setup options initialize Momentum's built-in US map while preserving its default HID identity.

States are menu, confirmation and status. A valid selection only launches after the right-hand **Run** event. The selection is cleared before sending to suppress duplicate confirmations. Cancel, Back, help and startup send no keystrokes.

The launch sequence is Windows+R, a 750 ms delay, Ctrl+A, the fixed command `powershell.exe -NoLogo -NoProfile -NoExit`, Enter, a five-second delay, then the selected plain-text diagnostic command and Enter. The short launcher avoids putting the full diagnostic script into the Run dialog. The new window remains visible.

Commands are a fixed action table in the script, not user-entered shell text. Local checks query CIM classes with a 15-second timeout per query or named process/adapter fields. All diagnostics and All health checks each combine local sections with independent failure handling. Query timeouts are not an overall deadline. DNS, ICMP and TCP commands have their own Windows timeout behavior and can take longer; the UI does not claim a bounded total runtime.

USB connection checks occur before launch and between stages, including before the final Enter. An observed disconnect suppresses subsequent submission and asks the operator to inspect the PC; no automatic retry occurs. Brief disconnect/reconnect between samples, dropped characters and focus changes cannot be detected by this one-way HID channel. Timing is an assumption, not a handshake.

The event loop is synchronous during transmission. The operator should not rely on Back cancelling an in-flight command. No diagnostics are sent before Run. The normal exit path releases keys and restores USB through quit.

## Optional host module

The separate host module retains exact token dispatch, local read-only collectors, RUN confirmation and optional SAVE confirmation. The device launcher does not use this module. Direct module invocation is an explicit API and does not prompt.

The optional report includes product/version/time/selection and minimized results. Its local-path checks reduce accidental network or sync writes but are not an adversarial filesystem boundary.

Neither mode uploads results or provides a PC-to-Flipper return channel. The launcher does not intentionally save reports; Windows and PowerShell may create their normal history or audit records.


## v0.4.0 additions
A fifth submenu adds four local Windows health views and one explicit Save local report action. Reports capture fresh system/disk and Windows health text, without network probes, event message bodies or Security logs. CreateNew prevents overwrites. Only the Save action creates folders/files; existing actions remain read-only.
