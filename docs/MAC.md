# Build the optional Mac app

[中文](MAC.zh-CN.md)

The [offline HTML](../README.md) is the simplest way to try a theme. This source build adds a local settings adapter and Chinese confirmation dialogs. Keep it in one stable, user-writable checkout. A local build is tied to its build directory, ad hoc signed, and intended for its builder. No compiled app is distributed here.

## Requirements

- macOS 13 or later as the deployment floor. The integration was tested on Apple silicon using a local desktop installation. Other configurations may differ.
- Apple command-line developer tools with Clang, AppKit, WebKit, iconutil, codesign and ditto. Python 3.11+ is required. The native adapter calls `/opt/homebrew/bin/python3`.
- Direct settings access is designed for `/Applications/ChatGPT.app` with bundle ID `com.openai.codex`, its bundled CLI and an existing, user-owned `~/.codex/config.toml`. Reference build 26.1215.61830 and CLI 0.179.0. Use theme codes for custom profiles or other builds. This integration depends on client behavior that may change.

## Build, check and activate

Review the source and run the [portable tests](../README.md) first. The optional local integration suite runs WebKit, compiles isolated test builds and exercises the installed CLI with temporary profiles. It requires the above tools and client. The suite does not target your real configuration.

```sh
bash tests/mac.sh
tag="$(python3 -B tools/build.py build)"
printf '%s\n' "$tag"
```

The candidate archive stays under `.build/`. Quit any running build in this checkout. Activate only after a successful build.

```sh
python3 -B tools/build.py activate "$tag"
open "Codex Theme Playground.app"
```

Inspect the outer application signature with `codesign --verify --strict "Codex Theme Playground.app"`. The checkout's active version and process lock prevent an inactive app from starting in its place. Keep one checkout as the installation. Never use the test host as a launcher, or bypass OS security warnings. For a build rollback quit the app, review the prior identifier in `.previous` and activate that identifier using the same command.

## Apply and recover

1. In the real desktop client copy both current theme codes to a safe place. Begin in Preview. The optional read button in the Theme import dialog loads existing custom variants, mode and sizes from your default profile.
2. Choose **应用到 ChatGPT**. By default the selected variant and code preset are in scope. Applying text sizes and switching the active color mode are independent, optional changes. Switching the mode overrides automatic appearance. Check the native confirmation dialog and cancel if the listed changes are unexpected.
3. The adapter runs the installed CLI using standard I/O, reads the configuration version, uses `config/batchWrite`, and checks the saved appearance values. After the confirmation, **save your work, wait for active tasks to finish, switch to Codex (ChatGPT desktop), press ⌘Q to quit completely, then reopen it**. Refreshing or closing the window alone leaves the running client on the old appearance. Check the matching color mode after relaunch. The editor never quits the client for you.
4. Use **恢复上一次应用** to review and reverse the previous direct change. After a successful restore, fully quit and reopen the desktop client again. Recovery records live in `~/Library/Application Support/Codex Theme Playground/`. If interrupted or a later edit conflicts, keep those records and recheck the active theme. When automatic restore refuses, use the old codes via the client and restore any optional sizes and mode manually.

For removal, restore desired settings first. Quit the host. Remove its app, generated checkout files and local support data only after preserving any wanted codes or backups. Local WebKit preferences may also remain under the app identifier `io.github.codex-theme-playground`. Leave the desktop client's configuration in place.
