# FlipperOps — Portable SysAdmin & Security Toolkit

**DelTrix Technology** · v0.1.0 · MIT

Infrastructure diagnostics. Endpoint security. Pocket-sized IT operations.

FlipperOps pairs an interactive Flipper Zero JavaScript menu with a local, read-only Windows diagnostic engine. This first release covers system, hardware/storage, network and DNS configuration. Endpoint security, directory services and repair modules are future work.

**Status: initial release candidate; physical Flipper testing is pending.** Official firmware 1.5.1 APIs were inspected. The app requires JS SDK 1.0-compatible firmware. Desktop tests are not hardware certification.

## How it works

1. You launch the host script in a visible PowerShell window.
2. You focus its **Selection** prompt and choose an operation on the Flipper.
3. After **Type** on the Flipper, it types only `system`, `hardware`, `network`, `dns` or `all`. It never presses Enter.
4. You inspect the token and press Enter on the PC, then type **RUN** to approve collection.
5. Results appear on the PC. Type **SAVE** to save JSON locally, or anything else to skip saving.

The Flipper has no return channel and cannot determine whether Windows accepted or completed a request. “Selection typed” is a transmission notice, not a diagnostic result. You can also enter tokens manually without a Flipper.

## Quick start

Requirements: Windows 10/11, Windows PowerShell 5.1 or PowerShell 7, JS SDK 1.0-compatible firmware with matching SD resources (official 1.5.1 or Momentum mntm-012; physical acceptance remains pending). No administrator rights, downloaded runtime dependencies, internet connection or firmware modifications are needed for diagnostics.

1. Download and inspect the source or portable package. Place `host/` in a trusted local directory.
2. Copy `flipper/FlipperOps.js` (or the package's `sd-card/apps/Scripts/FlipperOps.js`) to `/ext/apps/Scripts/FlipperOps.js` using qFlipper. Exit qFlipper before running the app.
3. Open PowerShell yourself, change to the extracted project directory, and run:

   ```powershell
   .\host\Start-FlipperOps.ps1
   ```

4. Launch FlipperOps through the Flipper's JavaScript application, connect USB, and follow the steps above. The default HID layout is US: use a US host keyboard layout with Caps Lock off, or type the tokens manually.

If organizational execution policy blocks unsigned scripts, follow your organization's review/signing process. FlipperOps does not change policy, unblock files, elevate privileges or bypass controls.

## Included checks

| Token | Collected information | Limits |
| --- | --- | --- |
| `system` | OS/build, architecture, boot time, total/free RAM | A snapshot, not performance monitoring |
| `hardware` | CPU name/core counts, fixed logical disk capacity/free space | No SMART, serial numbers or health verdict |
| `network` | Interface index, DHCP state, IP/subnet, default gateway | No active probes, MACs or connection history |
| `dns` | Configured DNS servers and missing-server finding | No lookups, cache, suffixes or reachability claims |
| `all` | All four checks with independent error handling | One failure does not prevent later checks |

## Reports and privacy

Saving is optional and separately confirmed. Default: `%LOCALAPPDATA%\FlipperOps\Reports`. Each UTF-8 JSON file has a unique name and schema version 1. No report is uploaded or sent back to the Flipper. Reports contain internal addressing and hardware details: inspect them before sharing.

Use a private, unsynchronized local folder. UNC/mapped network destinations, alternate streams, reparse-point paths and known OneDrive roots are rejected. Other sync/backup software cannot be reliably detected; choose the folder carefully. Reports inherit that folder's permissions and are not encrypted by FlipperOps.

```powershell
.\host\Start-FlipperOps.ps1 -ReportDirectory 'C:\LocalReports\FlipperOps'
```

## Develop and validate

Node.js 22+ is needed only for tests. Tests have no package dependencies.

```powershell
.\tests\Validate.ps1
.\scripts\Package.ps1
```

CI runs behavioral and syntax tests on Windows PowerShell 5.1 and PowerShell 7, then creates a portable ZIP and SHA-256 checksum. Packaging requires a fresh `dist/` directory. [Testing record and device checklist](docs/TESTING.md) · [Architecture](docs/ARCHITECTURE.md) · [SDK verification](docs/SDK.md) · [Security](SECURITY.md) · [Contributing](CONTRIBUTING.md)

## Roadmap

After physical verification: richer hardware checks and opt-in network tests. Later releases may add Active Directory, Entra ID, Intune, endpoint security auditing and a bidirectional companion. Repairs require a separate design and explicit authorization; none are included here.

FlipperOps is an independent DelTrix Technology project, not an official Flipper Devices product.

