# Validation and hardware acceptance

Local validation on 2026-11-24:

- PowerShell 7.6.9: syntax validation and 31 host assertions passed.
- Windows PowerShell 5.1: the same validation passed.
- Node: 6 menu tests passed, including SDK rejection, callback isolation, allowed tokens, cancellation, Back/Exit, disconnect and duplicate confirmation.
- Live local Windows smoke test: system, hardware, network and DNS collectors each returned `ok`. Diagnostic values were not committed or uploaded.
- CI is configured for Windows PowerShell 5.1 and PowerShell 7; consult the repository Actions page for actual remote run results.

Tests check field minimization with sentinel secrets, provider failure isolation, JSON round trip, unique reports, path rejection and explicit RUN/SAVE behavior. Mocked providers do not cover all Windows drivers or permissions. `ok` means a query completed, not that the workstation is healthy.

## Physical Flipper checklist — pending

Use an authorized test workstation; record firmware version, Windows version, keyboard layout and pass/fail for each item. Never mark a simulated test as a physical pass.

- [ ] Official firmware 1.5.1 and matching SD resources; app opens without errors.
- [ ] All seven menu entries visible and navigable; dialogs fit the display.
- [ ] Back from confirmation cancels; Back from menu and Exit stop the app.
- [ ] App launch, selection and Cancel produce no host keystrokes.
- [ ] Each Type action emits the exact token, never Enter, a command or RUN/SAVE.
- [ ] USB unplug before Type shows “Nothing sent”; reconnect permits a new attempt.
- [ ] Unplug during typing leaves an incomplete token which the host rejects; no implicit retry.
- [ ] Repeated presses do not submit or approve a request.
- [ ] Wrong layout/Caps Lock produces a visible mismatch that can be cancelled.
- [ ] Windows collection only occurs after host RUN; decline SAVE creates no report.
- [ ] Limited user/provider denial is shown as unavailable; other checks continue.
- [ ] Saved report is valid JSON; report values never appear on the Flipper.
- [ ] Exiting/relaunching restores USB operation; abrupt stop is recoverable.

The app remains an initial v0.1.0 release candidate until this checklist is completed. No claim of tested Windows 10/11 matrix coverage or physical firmware certification is made.

## Momentum fix validation — 2026-11-25

- Windows PowerShell 5.1 and PowerShell 7: parsed all five PowerShell files; 31 host assertions and seven menu tests passed in each environment.
- Added an initialization regression test requiring the configuration-object path and built-in US layout selection.
- Installed the corrected script at `/ext/apps/Scripts/FlipperOps.js` using qFlipper; downloaded it again and verified a byte-identical SHA-256: `5B459629B1B1F24599FEE807B68340FB8CEE160B798EE23D790C5BEBEFB56A31`.
- Original device script backed up locally before replacement. Firmware was not changed. No device script was launched and no HID keystrokes or host diagnostics were executed during installation.
- Physical typing acceptance remains pending. With qFlipper closed and an empty text editor focused, launch FlipperOps manually, select System overview, and choose Type. Expected: exactly `system`, without Enter. Also check Cancel, Back and Exit before testing the other four tokens. These are instructions for a later attended test, not recorded passes.

