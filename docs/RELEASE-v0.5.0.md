# v0.5.0 development candidate

Created by Dewald. Not a stable or hardware-validated release.

## Changes

- Three opt-in passive observations: domain-membership flags, local time-service status and local Hello policy state.
- The existing streamed command architecture, four views, bounded 256-byte reads, visible PowerShell launch and confirmation/cancellation flow are retained.
- No credentials, directory queries, trust repairs, resynchronization, PIN actions, tenant access or new network transfers.
- The prior command pack is retained; install the matching 0.5.0 pair only.

## Test boundaries

Automated tests exercise menu selection, cancellation, exact command transmission, corruption/truncation, disconnect handling, bounded reads, provider success/denial and packaging. Providers and HID/storage are mocked; these do not establish physical compatibility, actual memory consumption or command delivery.

## Physical acceptance still required

1. Use an authorized isolated test workstation and the matching script/data pair.
2. Verify startup, all submenus, Cancel, Back and repeat startup with no unexpected HID input.
3. Observe a visible PowerShell window and correct keyboard delivery for each new passive check.
4. Exercise unavailable providers without elevation or protection changes.
5. Observe device memory and USB disconnection behavior during transmission; never automatically retry partial input.
6. Confirm that only selected, expected fields appear on the PC and that no unintended network request occurs.
7. Record firmware, SDK, keyboard layout and test outcome privately; publish only sanitized acceptance results.

Until those checks are completed this remains a development candidate. Prior hardware observations apply to earlier versions only.
