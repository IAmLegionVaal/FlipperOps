# FlipperOps — Portable SysAdmin Toolkit

**DelTrix Technology** · v0.2.0 · MIT

FlipperOps uses its Flipper menu as a BadUSB-style launcher for fixed, read-only Windows diagnostics. Select a check and confirm **Run** on the Flipper: it opens a visible Windows PowerShell window, types the selected command and presses Enter. Results remain on the PC. No host script installation or download is required.

**Status: development candidate.** The earlier keyboard initialization fix was confirmed working by the user. The new application-launch sequence has automated coverage; physical launch acceptance is still pending.

## Use

1. Copy `flipper/FlipperOps.js` to `/ext/apps/Scripts/FlipperOps.js` using qFlipper, then close qFlipper.
2. Use an authorized, unlocked Windows 10/11 desktop with a US keyboard layout and Caps Lock off.
3. Launch FlipperOps on the Flipper, select a diagnostic, and review the confirmation.
4. Choose **Run**. This opens PowerShell and executes immediately; **Cancel** and Back send nothing.
5. Leave the PC keyboard and mouse alone while the launch and typing complete. Read the results in the new PowerShell window, then close it yourself.

Each selection opens a new window. The script waits 750 ms for the Run dialog and five seconds for PowerShell startup, then types at 5 ms per character. Slow startup, focus changes, a locked desktop, layout mismatch, application restrictions or USB interruption can prevent completion. The device cannot verify window focus or delivery. If the result is wrong or incomplete, stop and clear the affected PC window before another attempt; there is no automatic retry.

## Menu actions

| Action | Local information shown |
| --- | --- |
| System overview | OS/version/build, architecture, boot time and total/free memory in KiB |
| Hardware / storage | CPU name/core counts and fixed logical disk size/free space in bytes |
| Network config | IP-enabled interfaces, DHCP, IP addresses, subnet and gateways |
| DNS config | Configured DNS servers; no DNS lookups or reachability tests |
| All diagnostics | All four sections, with provider failures handled independently |

Queries use built-in Windows PowerShell 5.1 and CIM, without administrator elevation, execution-policy changes, downloads, active network probes, repairs or automatic report saving. Provider denial is displayed as unavailable. PowerShell and Windows may retain normal command history or audit logs.

**There is no return channel:** “Command sent” does not prove execution succeeded. Results are not displayed on the Flipper.

## Optional host reporting tool

The `host/` scripts remain available for manually entered selections and optional JSON reports. They are separate from the new device launcher and are not required by it. To use them, inspect the files, run `host/Start-FlipperOps.ps1` yourself in a trusted local folder, then follow its Selection, RUN and SAVE prompts. Follow organizational signing policy if scripts are restricted.

Reports may contain internal addresses and hardware details. Keep them in a private local folder outside synchronization or sharing. The host rejects UNC/mapped network paths, alternate streams, reparse points and known OneDrive roots; this cannot detect every backup or synchronization product.

## Development

`tests/Validate.ps1` checks PowerShell syntax, 31 optional-host assertions, menu behavior and the exact embedded diagnostic commands using fixtures. Node.js 22+ is needed only for development tests. `scripts/Package.ps1` builds a portable package from a fresh checkout.

[Architecture](docs/ARCHITECTURE.md) · [SDK verification](docs/SDK.md) · [Testing and physical acceptance](docs/TESTING.md) · [Security](SECURITY.md)

FlipperOps is an independent DelTrix Technology project, not an official Flipper Devices product.

