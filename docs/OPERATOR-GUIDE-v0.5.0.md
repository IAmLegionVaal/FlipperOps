# FlipperOps v0.5.0 operator and acceptance guide

Created by Dewald. Development candidate; physical hardware acceptance remains pending.

## Installation and version pairing

Use the package built by CI for the commit you reviewed. Copy FlipperOps.js and FlipperOps-0.5.0.dat together into /ext/apps/Scripts/. The old 0.4.1 data pack remains in repository history for compatibility reference; it is not the data pack for this script. A mismatched, missing, truncated or corrupted selected command is rejected before HID input. The checksum is an accidental-corruption check, not an authenticity guarantee.

The ZIP contains the SD-card installation pair and supporting host/docs files. The optional Windows host script is a separate manually invoked workflow, not required for menu actions. Verify package checksum against the accompanying SHA256SUMS.txt from the same build. Never mix files from different artifacts.

## Authorized execution sequence

1. Use an authorized unlocked Windows workstation. Confirm US keyboard layout, Caps Lock off and a stable desktop focus.
2. Close software that holds the device connection. Start the menu and choose one clearly scoped action.
3. Read its notice. Network actions identify traffic; passive local observations do not add network requests.
4. Cancel or Back sends no action. Run initializes HID and begins the visible launch sequence.
5. The launcher waits for USB enumeration, opens Run, starts a visible PowerShell window for diagnostic actions, and streams the command. Do not interact with the keyboard or mouse during delivery.
6. Read the result on the workstation. Command sent is not proof of execution: there is no return channel or focus verification.
7. After interruption or incorrect focus, stop and clear the affected input on the PC before retrying. No automatic retry is provided.

The launcher waits 1.5 seconds for USB enumeration, 750 milliseconds for Run, and five seconds for PowerShell startup. Commands are typed in chunks of at most 256 bytes. These are timing assumptions, not guarantees on a busy workstation. Never compensate by disabling endpoint controls.

## New passive actions: what results mean

| Action | Selected evidence | What it cannot establish |
| --- | --- | --- |
| Domain membership state | Local PartOfDomain and DomainRole | A healthy trust channel, directory reachability or successful authentication |
| Time service state | Local Windows Time service status/start type | Actual clock offset, synchronization source validity or successful time service operation |
| Hello policy observation | Enabled at one local policy location | Resultant GPO/MDM precedence, user key readiness, PIN functionality or TPM health |

Unavailable/denied/unknown is an evidence gap. Do not convert it to success. The new actions do not call directory/tenant APIs, perform resynchronization, repair trust, re-enroll PINs or collect credentials. The existing All Windows health/report action retains its earlier scope; it does not automatically include the three new checks. Select them individually.

## Failure decision table

| Observation | Next step |
| --- | --- |
| SDK incompatibility | Stop; verify supported SDK/firmware before using this build |
| Missing/invalid command file | Reinstall the matching script and data pack from the reviewed artifact |
| USB disconnected before sending | Reconnect and manually select again after verifying focus |
| Interrupted transmission | Inspect and clear partial input; do not immediately resend |
| Command sent but no expected result | Inspect the PC window, keyboard mapping, focus and startup timing; the device cannot attest success |
| Provider unavailable | Check relevant permissions and applicability without treating absence as a healthy result |
| Report could not be completed | Inspect local storage/access; a partial report may remain |
| Unexpected destination or prompt | Stop and review the selected action and source before proceeding |

## Reporting and privacy

Only the selected report action requests a file write; other passive actions display results. Existing network/configuration reports can contain internal addresses and hardware details. Keep outputs private and outside synchronized/shared folders. The optional host workflow has additional path checks, but no software can infer every backup destination. Do not publish diagnostic reports, screenshots or raw evidence in issues.

## Test evidence versus hardware acceptance

The automated suite covers 31 optional-host assertions, 18 menu tests, 22 PowerShell payloads and six tool targets using fixtures. It exercises cancellation, exact streamed text, malformed data, disconnects, bounded reads and provider failures. The candidate menu source is 8,206 bytes. Source size and mocked bounded reads do not measure physical peak memory or prove firmware behavior.

Run tests/Validate.ps1 in both Windows PowerShell 5.1 and PowerShell 7 for a changed build. Node.js 22 or later is a development prerequisite. Run scripts/Package.ps1 from a fresh checkout; it deliberately refuses an existing dist directory. Treat build output and its checksum as a pair.

## Physical acceptance record

Keep a private record of candidate commit, package checksum, firmware/SDK, keyboard layout, workstation applicability and test outcome. Test cold start, every submenu, Cancel, Back, repeated navigation, each new action, missing/mismatched data, provider denial and controlled USB interruption. Observe actual memory behavior during the longest selected command and repeat launch. Use an isolated authorized lab and synthetic evidence. Mark every unperformed check as pending.

Publish only sanitized acceptance results. No stable release or physical compatibility claim follows merely from a green CI run. See RELEASE-v0.5.0.md for the acceptance checklist and README.md for the original action scope.
