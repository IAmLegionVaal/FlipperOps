# v0.5.0 — 2026-11-29 (development candidate)

Created by Dewald. Added three passive membership/time-service/Hello-policy observations. Preserved streamed command delivery and explicit Run. Mock validation only; physical acceptance pending.

# v0.4.1 - 2026-11-27 (memory fix candidate)

- Uses "Created by Dewald" attribution throughout the current project.
- Responds to user-confirmed out-of-memory crashes opening v0.4.0.
- Moves command strings off the JS heap into a versioned SD-card data file; streams selected commands in 256-byte chunks.
- Reuses one submenu; GUI view count drops from eight to four. Delays storage/HID module loading until Run.
- Adds data preflight, corruption/missing-file handling, bounded-read tests and repeated-navigation tests.

# v0.4.0 - 2026-11-27 (development candidate)

- Added Windows health submenu with recent System/Application error metadata, stopped automatic services and Windows Update restart status.
- Added explicit local text-report saving with unique filenames and write-failure handling.
- Added fixture coverage for empty/denied event logs, report contents, repeat saves, provider and storage failures. Physical acceptance pending.

# Changelog

## 0.3.0 — 2026-11-26 (development candidate)

- Add four submenus with 20 confirmed actions, retaining the five original diagnostics.
- Add quick health snapshots, separately confirmed network tests, and six Windows-tool shortcuts.
- Keep network probes out of local aggregates and disclose their fixed destinations before Run.
- Test every action with synthetic providers; no live probes or tools run during automated validation. Physical acceptance of new actions remains pending.

## 0.2.0 — 2026-11-25 (development candidate)

- Menu confirmation now opens visible Windows PowerShell and executes the selected fixed read-only diagnostics, like a BadUSB launcher.
- No separate host script is required; results stay in the PowerShell window. The optional manual host reporting tool remains available.
- Add cancellation, launch-order, duplicate-send and staged-disconnect tests plus fixture execution of the actual embedded commands.
- User confirmed the preceding typing fix works. Physical acceptance of the new launch sequence is pending.

## Unreleased — 2026-11-25

- Fix Momentum mntm-012 keyboard-map initialization by using explicit HID setup options with the built-in US layout.
- Preserve default HID identity, fixed selection tokens and manual host approval.
- Add an initialization regression test and record verified device transfer separately from pending physical typing acceptance.

## 0.1.0 — 2026-11-24

Initial release candidate. Created by Dewald.

- Interactive official-firmware JavaScript menu with confirmation, Back, Help and Exit.
- USB sends fixed selection words only; host must submit and confirm RUN.
- Local Windows system, hardware/storage, network and passive DNS diagnostics.
- Optional JSON reports, field allowlists, per-operation errors and local path checks.
- Dependency-free tests, Windows CI, portable packaging and installation documentation.
- Physical hardware verification pending. No bidirectional transport, active probes or repair functions.

