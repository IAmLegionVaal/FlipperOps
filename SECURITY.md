# Security and responsible use

Use FlipperOps only on machines you own or are authorized to administer. v0.1.0 is read-only apart from optional report files. It never reads credentials, browser data, Wi-Fi keys, product keys, recovery keys, private keys, authentication tokens or security event contents. It performs no active network tests, remote commands, transfers, repairs, persistence, stealth, elevation or policy bypass.

Reports may expose internal IP addresses, DNS servers and hardware details. Keep reports outside source control and cloud-synchronized/shared folders. Report files inherit the directory's ACLs; FlipperOps does not encrypt or automatically delete them. No example report from a real workstation belongs in a public issue.

The host confirmation prevents accidental device selections from initiating diagnostics; it is not a defense against a malicious keyboard or a compromised local administrator. The Flipper cannot verify foreground focus, host identity or successful completion. Operator review is required.

For a vulnerability, use GitHub's private vulnerability reporting if enabled, or contact the maintainer privately through their published profile. Do not post secrets or private diagnostics in a public issue. Only the current v0.1.x development line is in scope for fixes; no support SLA is offered.
