# Changelog

## Unreleased — 2026-11-25

- Fix Momentum mntm-012 keyboard-map initialization by using explicit HID setup options with the built-in US layout.
- Preserve default HID identity, fixed selection tokens and manual host approval.
- Add an initialization regression test and record verified device transfer separately from pending physical typing acceptance.

## 0.1.0 — 2026-11-24

Initial release candidate by DelTrix Technology.

- Interactive official-firmware JavaScript menu with confirmation, Back, Help and Exit.
- USB sends fixed selection words only; host must submit and confirm RUN.
- Local Windows system, hardware/storage, network and passive DNS diagnostics.
- Optional JSON reports, field allowlists, per-operation errors and local path checks.
- Dependency-free tests, Windows CI, portable packaging and installation documentation.
- Physical hardware verification pending. No bidirectional transport, active probes or repair functions.

