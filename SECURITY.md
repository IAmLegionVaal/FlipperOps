# Security and responsible use

Use FlipperOps only on machines you own or are authorized to administer.

## Device launcher

In v0.2.0, choosing **Run** on the Flipper authorizes immediate launch of visible PowerShell and execution of the selected fixed read-only diagnostics. There is no additional PC-side RUN prompt in this mode. Cancel, Back and help do not launch commands.

The commands query OS, CPU, disk-capacity and IP/DNS configuration fields. They do not read credentials, browser data, Wi-Fi keys, product keys, recovery keys, private keys, authentication tokens, command history or security-event contents. They do not download software, upload results, probe network services, elevate privileges, change policies, make repairs or install persistence.

HID cannot authenticate the target, verify the foreground window or acknowledge execution. Use an unlocked authorized Windows desktop, US layout and Caps Lock off. Do not change focus during transmission. If input is interrupted, inspect and clear the PC before retrying. A transient disconnect may escape connection polling. Once Run is pressed, cancellation of an in-flight sequence is not guaranteed.

Outputs may expose internal IP addresses and hardware details on screen. No automatic report is written by the launcher; ordinary Windows and PowerShell history/auditing can still occur.

## Optional host reporting tool

The optional host scripts retain separate RUN and SAVE prompts. Reports stay local; inspect them before sharing and use a private unsynchronized folder. Files inherit folder permissions and are not encrypted by FlipperOps. Local path checks cannot detect all sync or backup products.

For vulnerabilities, use private vulnerability reporting if available or contact the maintainer privately. Never post workstation diagnostics or secrets publicly. There is no support SLA.

