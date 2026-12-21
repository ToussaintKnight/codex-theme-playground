# Security and privacy

## Offline HTML

Download an HTML file and SHA256SUMS from the same [release](https://github.com/ToussaintKnight/codex-theme-playground/releases/tag/v2.0.0). Compare its SHA-256 digest with the corresponding line before opening it. The manifest checks transfer integrity. A matching digest alone cannot establish the publisher's identity.

```sh
shasum -a 256 Codex-Theme-Playground.html
```

The portable editor has no external dependencies, remote assets, analytics or native settings bridge. Its content policy restricts scripts to the embedded hashes and blocks network connections. The browser can retain drafts, comparison history, bookmarks and sidebar material preferences in local storage. Sample text stays in the page session. Clipboard writing is requested by a copy action. Test with a synthetic example and avoid entering credentials or private chats.

Preview changes freely before copying. Save your old codes in both modes before using the desktop importer. If copy fails, select the whole line manually. Paste the previous code back into the same mode to revert. To remove the portable editor, close the page, remove the downloaded file and clear its local data using your browser's controls where available. Keep any backups you want first.

## Local Mac host

Review the [Mac build notes](docs/MAC.md) and code before building. This optional source build has no installer, elevated privileges, log-in agent or bundled credentials. It uses Apple frameworks, Python and the installed desktop CLI. Import and export remain available without applying changes. The helper reads the user's default Codex settings file locally and filters appearance fields. A confirmed write invokes the installed CLI over standard input and output. That client has its own operating permissions and network behavior.

Use a trusted account and installation. The helper checks the app identifier, destination, change list and configuration version. Backup and recovery files contain appearance values. Keep them private. A failure or stale version requires a fresh review. Stop if any proposed change is unexpected. See the Mac notes for recovery and removal.

## Reporting

Please report security issues privately to the repository owner through an available private channel, such as GitHub's private vulnerability reporting feature if enabled. Include the release, platform, minimal synthetic input and impact. Never post settings files, tokens, private text, logs with identifiers or full screenshots of real chats.
