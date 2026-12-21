# Codex Theme Playground

**Same diff. Different light.** Try 72 palettes for Codex and ChatGPT desktop, then copy your pick into Appearance.

[**Try the live playground →**](https://toussaintknight.github.io/codex-theme-playground/)　[Rose & Iris · dark](https://toussaintknight.github.io/codex-theme-playground/#03-dark)　[Burgundy Parchment · light](https://toussaintknight.github.io/codex-theme-playground/#06-light)　[Bamboo Jade · dark](https://toussaintknight.github.io/codex-theme-playground/#05-dark)

[**Download in English**](https://github.com/ToussaintKnight/codex-theme-playground/releases/download/v2.1.0/Codex-Theme-Playground.html)　[**下载中文版**](https://github.com/ToussaintKnight/codex-theme-playground/releases/download/v2.1.0/Codex-Theme-Playground.zh-CN.html)　[**Browse 144 theme codes**](docs/PALETTES.md)　[中文说明](README.zh-CN.md)

[![Starting in Appearance, picking a palette, reviewing the same code in three color schemes and exporting a theme](docs/assets/preview.gif)](https://toussaintknight.github.io/codex-theme-playground/)

[Still gallery](docs/assets/gallery.png) · [Light diff](docs/assets/light.png) · [Dark diff](docs/assets/dark.png) · [v2.1.0 downloads and checksums](https://github.com/ToussaintKnight/codex-theme-playground/releases/tag/v2.1.0)

Use the arrow keys to compare colors, switch modes and copy a code or a link to your pick. For custom fonts, size, semantic colors or chat samples, open the offline HTML locally. No installer, server or API key required.

## Try one without downloading anything

**34 · Verdant Brass** pairs pale type with an olive surface. This quick-start code keeps system fonts and the Codex syntax preset. First copy your original dark theme from the desktop app. In **Settings → Appearance**, choose **Dark**, use the import arrow on the **Theme** row, paste this whole line and choose **Import theme**.

```text
codex-theme-v1:{"variant":"dark","codeThemeId":"codex","theme":{"accent":"#D0DE99","ink":"#E5E8D9","surface":"#1B1E11","contrast":60,"semanticColors":{"diffAdded":"#40c977","diffRemoved":"#fa423e","skill":"#ad7bf9"},"accentSource":"custom","opaqueWindows":false,"fonts":{"code":null,"ui":null}}}
```

If your client has separate themes, use the matching **Dark theme** or **Light theme** row. If you don't see theme import, check your desktop build before changing any configuration. The web chat color selector uses a different workflow.

## Find your own combination

1. **Open the downloaded HTML locally.** Click the two swatches at bottom left. Try **03 Rose & Iris**, **06 Burgundy Parchment** or **05 Bamboo Jade**. The dice shuffle only the background, text and accent.
2. **Choose Preview → Code.** Keep the diff on screen while tuning contrast, text and fonts in the sidebar. Switch to Chat and type your own sample. Use Pages for longer reading. All examples run locally.
3. **Hold O to compare.** Set a baseline under History, bookmark a pair you like or undo a change. You can also import a code into the editor from the Theme row.
4. **Choose Export theme → Copy theme code.** Import it in the matching desktop mode. If clipboard access is blocked, select the code and copy manually. Repeat for the other mode.

| What changes | What travels in a theme code |
| --- | --- |
| Surface, text, accent, diff and skill colors, contrast | Yes, for one mode |
| UI, body and code fonts, faces, syntax preset, translucent sidebar switch | Yes, subject to client support and installed fonts |
| Text sizes, current mode, glass adjustments, diff markers and other interface preferences | Preview only in the HTML edition |

The gallery starts with neutral defaults. The editor starts with a customized Rose Pine preset. Applying a palette there preserves your other choices. Rendering, syntax highlighting and glass effects are approximations. A saved code is the most portable backup since local file storage varies by browser.

## Make a palette

Edit a light and dark triple in [palettes.json](data/palettes.json). Use the order **surface, text, accent**. Run the commands below with Python 3.11+ and Node.js 20+. The build uses only their standard libraries. Open either file in `dist/`.

```sh
python3 -B tools/portable.py
node tests/model.cjs
python3 -B tests/check.py
node tools/gallery.cjs
node tools/demo.cjs
node tests/demo.cjs
```

The live pages build into `dist/site/`. Both languages are checked against all 144 catalog codes. [Suggest a palette](https://github.com/ToussaintKnight/codex-theme-playground/issues/new?template=palette.md) and tell us which change it makes easier to spot. Use synthetic examples only.

Available for personal use and evaluation. The author retains rights to the original work. No general open-source or redistribution license is granted.

[Contribution guide](CONTRIBUTING.md) · [Optional macOS build and restore](docs/MAC.md) · [Security and privacy](SECURITY.md) · [Changes](CHANGELOG.md) · [Usage terms](LICENSE)

Independent project. OpenAI does not maintain or endorse it. Compatibility targets desktop versions with the v1 theme importer. After a confirmed direct write in the optional Mac build, save your work, switch to Codex (ChatGPT desktop), press **⌘Q** to quit fully, then reopen the client. Refreshing or closing a window alone is insufficient. The portable editions only export text.
