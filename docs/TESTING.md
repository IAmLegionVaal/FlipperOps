# Validation and hardware acceptance

## v0.2.0 launcher — 2026-11-25

Automated validation covers:
- PowerShell parsing and the existing 31 optional-host assertions.
- Eight menu tests: silent startup/cleanup, five launch sequences, cancellation, invalid inputs, duplicate confirmations, SDK rejection, HID layout initialization, and disconnects at each launch stage.
- Extraction of the exact five embedded commands from the simulated menu, PowerShell AST command allowlisting, execution against synthetic CIM fixtures, and continued checks after a denied CPU provider.
- The test event loop runs interactions before USB cleanup. Mocked HID does not prove hardware timing, focus, keyboard layout or delivery.

Windows PowerShell 5.1 and PowerShell 7 validation both passed: six PowerShell files parsed, 31 optional-host assertions, eight menu tests and all five fixture-based command checks.

Installed on 2026-11-26 through qFlipper at /ext/apps/Scripts/FlipperOps.js. Read-back matched SHA-256 4345A8468ECB6344B75256578DFBF79C7600D735B30487C4A4C306D1225B63E4. Firmware remains MNTM-012. No physical launch or diagnostic execution is recorded as passed for v0.2.0; verified transfer is separate from execution acceptance.

## Physical acceptance checklist — pending

Record firmware, script version, Windows version, layout and observed outcome.
- [ ] MNTM-012 / SDK 1.0 starts the menu without errors.
- [ ] Startup, selection, Cancel, help and Back cause no PC input.
- [ ] On an unlocked authorized US-layout desktop with Caps Lock off, Run opens visible PowerShell.
- [ ] Each of the five choices runs only its listed local checks and leaves readable results.
- [ ] No separate host files, downloads, administrator elevation or execution-policy changes are needed.
- [ ] No report is automatically saved; results stay on the PC.
- [ ] Repeated confirmation does not trigger another launch.
- [ ] USB loss before launch sends nothing; loss during launch reports uncertainty without retry.
- [ ] Slow startup, changed focus and keyboard-layout mismatch are recognized as unverified/failed delivery, never a successful diagnostic result.
- [ ] Back/Exit after completion returns cleanly; qFlipper can reconnect after script exit.
- [ ] Provider denial displays unavailable and other All-diagnostics sections continue.

Do not make a public release claim until attended physical checks pass.

## Earlier evidence

The original v0.1.0 used token typing and required the separate host prompt. Its 31 host assertions and six original menu tests passed; physical typing initially failed.

On 2026-11-25, explicit BadUSB configuration fixed the uninitialized built-in keyboard map found in tagged MNTM-012 source. Seven menu tests and 31 host assertions passed under Windows PowerShell 5.1 and PowerShell 7. The corrected device file was downloaded and hash-verified. The user subsequently confirmed that it types. This verifies the earlier typing behavior only, not the new v0.2.0 launcher.

