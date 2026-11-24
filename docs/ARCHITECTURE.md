# Architecture and protocol

The device uses `event_loop`, `gui`, `gui/submenu`, `gui/dialog` and `badusb` from official firmware. It has menu, confirmation and status states. Callback dependencies are passed explicitly because Flipper's mJS runtime does not provide JavaScript closures. No npm code or custom native firmware is shipped.

The USB HID transport types one allowlisted lowercase word without a newline. It does not launch a terminal, switch focus, type confirmation responses or execute shell text. USB connection state only tells us the host enumerated the device. It does not authenticate the host or prove the companion is focused. Operators must focus the visible Selection prompt; typing into another application remains possible. Incorrect layout or repeated sends may create a rejected token. Clear it on the host and retry.

Host input uses exact, case-sensitive matching. Whitespace, combined tokens, command syntax and unknown words are rejected. Dispatch is a literal switch, with no eval, dynamic function name, expression execution or remote target. `quit` exits the interactive host; Ctrl+C interrupts it. Empty or denied confirmation cancels the operation.

Collectors use local CIM queries with a 15-second operation timeout per query, then explicitly select report fields. No hostname or computer target is passed. Hardware uses two queries; `all` uses five, so this is not a 15-second total deadline. Provider/OS behavior may extend response time; Ctrl+C remains the operator escape. Each operation returns `ok` or `unavailable`; an empty collection is not a health claim. Provider exception text is replaced by a fixed message.

Module functions are exported for tests and deliberate PowerShell automation. `Invoke-FlipperOpsDiagnostics` is a read-only API and does not prompt; `Save-FlipperOpsReport` is an explicit write API. Only `Start-FlipperOpsSession` is the interactive consent boundary. The module is not a sandbox against a local user who can edit or invoke PowerShell code.

Reports include Product, Publisher, Version, SchemaVersion, GeneratedUtc, Selection and Results. Each result includes Operation, Status, Data (array), Error. No automatic storage, HTML rendering, telemetry, clipboard access or external transport exists. The optional local report is the only persistent host write performed by the product.

Path checks reduce accidental remote or synchronized saves. They are not an adversarial filesystem boundary: another local process may race path changes, or third-party backup software may copy a local directory. Run from a trusted folder and use a private report directory.
