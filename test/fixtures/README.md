# Test fixtures

`tokens.json` and `logos/` are SENTINEL values in the shape of docs/tokens.md: a green family, on
purpose not the portal's palette, so layout can be tested and screenshotted without a hand-copied token
ever entering the repository. They are used only through `npm run gen:fixture` (unit tests and the e2e).
The pinned, checksum-verified tokens in `tokens/` are what a release is built from.
