# Contributing

Keep changes small and run tests/Validate.ps1 under Windows PowerShell 5.1 and PowerShell 7. Test from a fresh checkout before scripts/Package.ps1.

Device menu commands must remain fixed and reviewable, with explicit Run confirmation. Keep local diagnostics read-only. Network probes must be separately selected, disclose their destinations and stay out of aggregate local checks. Tool shortcuts may open fixed Windows utilities without automating changes inside them. Do not add arbitrary shell input, credential collection, downloads, hidden windows, automatic elevation, policy changes or unsolicited network traffic. New collectors need named fields, failure handling, fixtures and privacy tests.

The optional host module keeps its separate token/RUN/SAVE interface. Preserve the "Created by Dewald" attribution and the MIT license.

Verify Flipper APIs against tagged source and record physical acceptance separately from mocks. Pass callback state explicitly; do not assume Node runtime features exist in mJS.

