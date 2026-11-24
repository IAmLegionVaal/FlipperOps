# Contributing

Keep changes small and run `tests/Validate.ps1` on Windows. CI tests both Windows PowerShell 5.1 and PowerShell 7. Test changes in a fresh checkout before running `scripts/Package.ps1`.

New collectors need an explicit field list, local-only behavior, failure handling, fixtures and privacy tests. Do not add arbitrary commands, credential access, automatic submissions, repair actions or downloads to the existing selection protocol. Network activity needs a separately reviewed opt-in design. Preserve DelTrix Technology attribution and the MIT license.

For Flipper changes, verify against a tagged official firmware release and record physical testing separately from mocks. Pass callback state explicitly; do not assume Node's language/runtime features exist in mJS.
