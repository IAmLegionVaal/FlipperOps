# Security and responsible use

Use FlipperOps only on machines you own or are authorized to administer.

## Device launcher

In the v0.4.1 device launcher, choosing **Run** on the Flipper authorizes immediate execution of the selected fixed action: diagnostics in visible PowerShell or opening a Windows tool. There is no additional PC-side RUN prompt in this mode. Cancel, Back and help do not launch commands.

The diagnostic commands query OS, CPU, disk-capacity, process memory and IP/DNS configuration fields. They do not read credentials, browser data, Wi-Fi keys, product keys, recovery keys, private keys, authentication tokens, command history or security-event contents. They do not download software, upload results, automatically elevate privileges, change policies, make repairs or install persistence.

The separate Network tests submenu can send gateway ICMP probes, resolve example.com through configured DNS, or test TCP connectivity to example.com:443. Destinations and network activity are disclosed before Run. Aggregate local checks do not include probes. The gateway test is limited to two packets per gateway and four configured gateways; there is no subnet or port scanning. DNS servers and destination operators may observe ordinary requests and source addresses.

Windows-tool actions only open fixed built-in utilities. They do not inspect Event Viewer contents, stop services, change devices, terminate processes or modify adapters automatically. Any later manual changes in those utilities are outside the launcher.

HID cannot authenticate the target, verify the foreground window or acknowledge execution. Use an unlocked authorized Windows desktop, US layout and Caps Lock off. Do not change focus during transmission. If input is interrupted, inspect and clear the PC before retrying. A transient disconnect may escape connection polling. Once Run is pressed, cancellation of an in-flight sequence is not guaranteed.

Outputs may expose internal IP addresses and hardware details on screen. Only the explicitly selected Save local report action writes a report; ordinary Windows and PowerShell history/auditing can still occur.

## Optional host reporting tool

The optional host scripts retain separate RUN and SAVE prompts. Reports stay local; inspect them before sharing and use a private unsynchronized folder. Files inherit folder permissions and are not encrypted by FlipperOps. Local path checks cannot detect all sync or backup products.

For vulnerabilities, use private vulnerability reporting if available or contact the maintainer privately. Never post workstation diagnostics or secrets publicly. There is no support SLA.


Windows health reads System/Application event metadata (not message bodies), stopped automatic service fields and Windows Update restart status. Save local report writes system/disk/health results into `%LOCALAPPDATA%/FlipperOps/Reports` with a timestamp and unique suffix, using CreateNew to prevent replacement. Files inherit permissions and are not encrypted; backup/redirection may affect storage. No report is uploaded. Failed writes can leave partial files.

## v0.4.1 command data
The matching .dat file is executable command data, not an untrusted import format. Its version/size and per-command additive checksum detect accidental mismatch/corruption, not malicious edits. Selected commands are preflighted before HID setup and streamed in 256-byte chunks from a read-only file handle. Missing/invalid data sends no keystrokes. Read/USB interruption suppresses the final Enter; inspect and clear any partial PC input before retrying. Startup and navigation do not load HID or open the command file.
