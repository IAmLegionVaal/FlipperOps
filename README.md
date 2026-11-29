# FlipperOps — Portable SysAdmin Toolkit

**Created by Dewald** · v0.5.0 development candidate · MIT

FlipperOps uses its Flipper menu as a BadUSB-style launcher for fixed, read-only Windows diagnostics. Select a check and confirm **Run** on the Flipper: it opens a visible Windows PowerShell window, types the selected command and presses Enter. Results remain on the PC. No host script installation or download is required.

**Status: v0.5.0 development candidate, not hardware validated.** The three new passive checks have mock coverage only. Install the matching 0.5.0 script and data pack together. Prior device observations below apply to earlier builds, not to v0.5.0.

 The user confirmed v0.2.0 PowerShell launch works. The new v0.4.1 submenus and actions have automated coverage; startup, Diagnostics/Windows health navigation, Cancel, Back, clean exit and a second startup were verified on MNTM-012. Command execution after the memory fix remains pending, and the final attribution-only build has not been installed or verified on a physical device.

## Use

1. Copy BOTH `flipper/FlipperOps.js` and `flipper/FlipperOps-0.5.0.dat` to `/ext/apps/Scripts/` using qFlipper. Keep their names unchanged, then close qFlipper.
2. Use an authorized, unlocked Windows 10/11 desktop with a US keyboard layout and Caps Lock off.
3. Launch FlipperOps on the Flipper, open a submenu, select an action, and review the confirmation.
4. Choose **Run**. This opens PowerShell and executes immediately; **Cancel** and Back send nothing.
5. Leave the PC keyboard and mouse alone while the launch and typing complete. Read the results in the new PowerShell window, then close it yourself.

Each selection opens a new window. After Run it initializes USB HID and waits 1.5 seconds for enumeration. It then waits 750 ms for the Run dialog and five seconds for PowerShell startup, then types at 5 ms per character. Slow startup, focus changes, a locked desktop, layout mismatch, application restrictions or USB interruption can prevent completion. The device cannot verify window focus or delivery. If the result is wrong or incomplete, stop and clear the affected PC window before another attempt; there is no automatic retry.

## Menu actions

The main menu has five submenus. Cancel, Back and the status Menu button return to the current submenu; Back again returns to the main menu.

| Submenu | Actions |
| --- | --- |
| Diagnostics | The five original checks listed below |
| Quick health check | Uptime/memory, fixed-disk space, CPU load snapshot, top 10 processes by working set, all health checks |
| Network tests | Adapter status, ping configured gateways, DNS lookup for example.com, TCP connection to example.com:443 |
| Windows health | Recent errors, stopped automatic services, Windows Update restart requirement, all Windows health, save local report, local domain membership, time-service state, Hello policy observation |
| Windows tools | Task Manager, Event Viewer, Services, Device Manager, Resource Monitor, Network Connections |

Network probes run only when explicitly selected and confirmed. Their confirmation identifies the destination; they are excluded from All diagnostics and All health checks. Gateway ping sends two packets to each of at most four configured gateways. A failed ping can mean ICMP is blocked. TCP success does not certify TLS or website health, and network commands may take time to finish. Ctrl+C in PowerShell interrupts a running check.

Windows tools open directly without a PowerShell window; no settings are changed automatically. Normal Windows access restrictions and prompts still apply. Health numbers are snapshots, not health verdicts. Memory values are KiB for the OS summary, GiB for disks, and MiB for process working sets.

### Original diagnostics

| Action | Local information shown |
| --- | --- |
| System overview | OS/version/build, architecture, boot time and total/free memory in KiB |
| Hardware / storage | CPU name/core counts and fixed logical disk size/free space in bytes |
| Network config | IP-enabled interfaces, DHCP, IP addresses, subnet and gateways |
| DNS config | Configured DNS servers; no DNS lookups or reachability tests |
| All diagnostics | All four sections, with provider failures handled independently |

Diagnostic queries use built-in Windows PowerShell 5.1, CIM and Windows networking commands, without automatic administrator elevation, execution-policy changes, downloads, repairs or unrequested report saving. Network probes are opt-in as described above. Provider denial is displayed as unavailable. PowerShell and Windows may retain normal command history or audit logs.

**There is no return channel:** “Command sent” does not prove execution succeeded. Results are not displayed on the Flipper.

## Windows health and saved reports

Recent errors shows the newest 20 critical/error records per System and Application log from the last 24 hours: timestamp, event ID, provider and level. Event message bodies and the Security log are excluded. No matching events is distinct from access denied/unavailable. Stopped automatic services are candidates for investigation, not proof of failure (delayed/trigger starts can be normal). Restart status covers Windows Update only.

**Windows health > Save local report > Run** writes a new dated, uniquely named text file under `%LOCALAPPDATA%\FlipperOps\Reports`. It collects fresh system overview, disk space and all Windows health checks; it does not save earlier console output, process lists or IP/DNS details. The console prints the full path. Individual unavailable checks are recorded and remaining checks continue. A storage failure is reported and may leave a partial file. Reports inherit folder permissions, are not encrypted and should be reviewed before sharing. This location is normally local; redirection, backup and synchronization settings remain outside FlipperOps control.

Typing the report command can take roughly half a minute. Keep focus unchanged until finished. No report is created by the other menu actions.

## Optional host reporting tool

The `host/` scripts remain available for manually entered selections and optional JSON reports. They are separate from the new device launcher and are not required by it. To use them, inspect the files, run `host/Start-FlipperOps.ps1` yourself in a trusted local folder, then follow its Selection, RUN and SAVE prompts. Follow organizational signing policy if scripts are restricted.

Reports may contain internal addresses and hardware details. Keep them in a private local folder outside synchronization or sharing. The host rejects UNC/mapped network paths, alternate streams, reparse points and known OneDrive roots; this cannot detect every backup or synchronization product.

## Memory fix in v0.4.1

The user reported an out-of-memory reboot each time v0.4.0 opened. The former script embedded all commands and built eight GUI views. This version keeps commands in a separate data file, reads at most 256 bytes at a time, and reuses one section view (four GUI views total). Neither HID nor storage is loaded during menu startup; both are loaded only after Run. Command-file size, header, selected-command checksum and printable ASCII are checked before sending keys. This checksum detects accidental corruption, not malicious modifications; treat the data file as executable instructions and install it only from trusted source.

The whole command is preflighted, then streamed from the same open file. A missing, mismatched or truncated file causes an error rather than input. A read failure or USB loss while sending suppresses the final Enter and requires inspecting/clearing the PC. Startup of the memory-fix build was observed twice on MNTM-012; native peak memory during real command transmission and the final attribution-only build remain unverified. Mocked tests cannot establish a memory ceiling.

## Development

`scripts/Build-Menu.cjs` generates the menu and data file from `flipper/actions.json` and `flipper/menu.template.js`. Regenerate both together after changes.

`tests/Validate.ps1` checks PowerShell syntax, 31 optional-host assertions, 18 menu tests, 22 PowerShell payloads using fixtures, and six fixed tool targets. Tests do not send network probes or open Windows tools. Node.js 22+ is needed only for development tests. `scripts/Package.ps1` builds a portable package from a fresh checkout.

[Architecture](docs/ARCHITECTURE.md) · [SDK verification](docs/SDK.md) · [Testing and physical acceptance](docs/TESTING.md) · [Security](SECURITY.md) · [v0.4.1 pre-release notes](docs/RELEASE-v0.4.1.md)

FlipperOps is an independent project created by Dewald, not an official Flipper Devices product.


## v0.5.0 scope and acceptance

Created by Dewald. The Windows health submenu adds local domain-membership flags, Windows Time service status and one Hello policy location. These checks do not validate a domain trust channel, measure clock offset, calculate resultant policy or perform PIN re-enrollment. Provider denial is unavailable/unknown, not success. No directory, tenant or network queries are added. The optional host script retains its original four collectors.

The original 256-byte streaming, four reusable views, preflight checks and visible Run confirmation are retained. Older command data remains in source history; install only the matching 0.5.0 pair. No v0.5.0 physical command-delivery, keyboard-focus or peak-memory claim is made. Complete [the acceptance runbook](docs/RELEASE-v0.5.0.md) before treating this as a stable release.

## Detailed operating reference

[Version 0.5.0 operator guide](docs/OPERATOR-GUIDE-v0.5.0.md) covers installation pairing, execution timing, result interpretation, failure handling and physical acceptance records.
