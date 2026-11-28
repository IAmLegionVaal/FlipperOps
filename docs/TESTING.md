# v0.4.1 memory fix - 2026-11-27

The user reported repeat out-of-memory reboots opening v0.4.0. The fix moves all command bodies into a separate SD-card data file (256-byte reads), reuses one submenu and defers storage/HID module loading until Run. Script source shrank from 25,308 bytes to approximately 8 KB; view count fell from eight to four.

Device verification on MNTM-012 (build 31 DEC 2025): the memory-fix script and data file were uploaded and downloaded back with matching SHA-256 hashes. The menu opened twice without rebooting. Diagnostics and Windows health opened; confirmation, Cancel, Back and clean exit worked. No Run action or PC payload was executed. The subsequent attribution-only edit is validated automatically; it has not been uploaded to the device.

Automated validation covers 17 menu tests, all 25 action mappings, 31 optional-host assertions and fixture execution of the 19 PowerShell commands. New checks cover a bounded startup source, no storage/HID load at startup, reads capped at 256 bytes, missing/corrupt/truncated data, read failure during sending, final-Enter suppression, file closure and 50 repeated navigation/send cycles using four views. These mocks do not prove native peak memory during actual command transmission.

Remaining manual acceptance: install both matching final v0.4.1 files, verify the Help attribution, close qFlipper, launch the menu, run a short diagnostic, then the longer Save local report action; verify output and repeated Run behavior. This verifies deferred HID enumeration, real SD-card streaming and memory under sending load. Do not mark command execution accepted until checked.

# v0.4.0 acceptance - 2026-11-27

Automated tests cover 25 actions, report cancellation, local-only health collection, event limits, empty/denied logs, service filters, partial provider failure, report content/privacy, repeated saves and storage failure. These use mocked providers and isolated test report folders. Device installation and physical execution of the new actions remain pending.

Physical checklist: verify each new submenu choice and Back/Cancel; compare event results to Event Viewer; inspect stopped service interpretation; compare Windows Update restart status; save twice and verify separate readable reports at the printed paths. Confirm no report is written by any other action.

# Validation and hardware acceptance

## v0.3.0 submenus — 2026-11-26

The user confirmed the v0.2.0 PowerShell launcher works. That is evidence for the preceding launch sequence, not acceptance of every new action.

Windows PowerShell 5.1 and PowerShell 7 validation passed: 31 optional-host assertions, 12 menu tests, fixture execution of all 14 diagnostic payloads, and an allowlist check of six tool targets. Tests cover parent navigation, all 20 action mappings, cancellation, stale/duplicate confirmation, stage disconnects, network separation from local aggregates, fixed probe parameters and provider/probe failures. No live network probes or Windows tools were run by these tests.

Physical checks still required: open each submenu, verify Cancel and Back, confirm new health results, verify each Windows tool opens, and run the three network probes on an authorized connection. Check the disclosed targets match the observed behavior. No repairs or automatic elevation should occur.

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

