# FlipperOps v0.4.1 — pre-release candidate

Created by Dewald · MIT

## Changes

- Reduced startup memory pressure by moving fixed diagnostic commands into a matching SD-card data file and reusing a single submenu view.
- Provides 25 fixed menu actions: system, network and Windows health diagnostics, local reports and Windows tool shortcuts.
- Adds bounded file reads and preflight validation, with explicit Run confirmation and no automatic retry after observed interruption.
- Uses personal project attribution in the application, host scripts and documentation.

## Installation

Download the matching v0.4.1 build from the repository's successful GitHub Actions run. Verify the package SHA-256 against its accompanying SHA256SUMS.txt. Copy both files in `sd-card/apps/Scripts/` to `/ext/apps/Scripts/` on the Flipper:

- `FlipperOps.js`
- `FlipperOps-0.4.1.dat`

See the README and SECURITY.md before use. Only use on authorized, unlocked Windows machines with the documented keyboard layout. Results stay on the workstation; HID has no result/acknowledgment channel.

## Validation and known limitations

Windows PowerShell 5.1 and PowerShell 7 CI and portable package generation passed for source commit `01b0a765cde9218a66bf902c61e3527496bf219f`. Device startup, navigation, cancellation and exit were observed with the preceding memory-fix build on MNTM-012. The final attribution-only build and physical command transmission after the memory fix remain unverified. The complete release must not be described as stable or hardware-certified until attended physical checks pass. See TESTING.md.

This document is prepared release text, not a published GitHub release.
