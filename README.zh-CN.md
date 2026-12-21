# Codex Theme Playground

**用同一段代码试 72 套配色，留下你读起来最舒服的一套。**

给 Codex 和 ChatGPT 桌面端用的离线主题编辑器。先看对话、代码差异和长文，再把一行 `codex-theme-v1` 主题码导入 Appearance。便携版只有一个 HTML 文件，无需安装、服务器或 API 密钥。

[**下载中文版**](https://github.com/ToussaintKnight/codex-theme-playground/releases/download/v2.0.1/Codex-Theme-Playground.zh-CN.html)　[**Download in English**](https://github.com/ToussaintKnight/codex-theme-playground/releases/download/v2.0.1/Codex-Theme-Playground.html)　[**直接挑选 144 份主题码**](docs/PALETTES.md)　[English](README.md)

![从外观设置打开配色库，在同一段代码上试三种颜色并导出主题](docs/assets/preview.gif)

[配色库静图](docs/assets/gallery.png) · [浅色代码对比](docs/assets/light.png) · [深色代码对比](docs/assets/dark.png) · [v2.0.1 下载和校验值](https://github.com/ToussaintKnight/codex-theme-playground/releases/tag/v2.0.1)

## 不下载也能试一套

**34 · 草木黄铜** 在深橄榄底上搭配浅色文字。这份快速体验码用系统字体和 Codex 语法预设。请先在真实客户端里复制原来的深色主题码留作备份。打开 **Settings → Appearance**，选 **Dark**，点 **Theme** 这行的向下箭头，粘贴下面一整行，选 **Import theme**。

```text
codex-theme-v1:{"variant":"dark","codeThemeId":"codex","theme":{"accent":"#D0DE99","ink":"#E5E8D9","surface":"#1B1E11","contrast":60,"semanticColors":{"diffAdded":"#40c977","diffRemoved":"#fa423e","skill":"#ad7bf9"},"accentSource":"custom","opaqueWindows":false,"fonts":{"code":null,"ui":null}}}
```

如果开启了深浅分开设置，请在对应的 **Dark theme** 或 **Light theme** 行导入。如果没有主题导入按钮，请先核对桌面客户端版本。网页版聊天颜色设置有自己的操作方式。

## 调出自己的主题

1. **下载并在本机打开 HTML**。点左下双色圆点，先看 **03 暮玫鸢尾**、**06 羊皮酒红** 或 **05 竹影青玉**。骰子只随机变换背景、文字和强调色。
2. **点预览对话，切到代码**。让同一段 diff 留在眼前，从侧栏改对比度、三色和字体。回到对话输入自己的样文，再切到页面看长文。样例都在本机运行。
3. **按住 O 看原样**。在历史里把当前方案设为对照，用书签收藏深浅一对方案，也能随时撤销。已有主题码可以从 Theme 行先导入模拟器。
4. **点导出主题，再点复制主题码**。回到客户端对应模式导入。剪贴板不可用时，选中主题码手动复制。深浅模式分别导出一次。

| 设置 | 主题码能带走的内容 |
| --- | --- |
| 背景、文字、强调色、增删行和技能色、对比度 | 当前一种模式 |
| 界面、正文和代码字体与字形、语法预设、半透明侧栏开关 | 可带走，实际显示取决于客户端和已安装的字体 |
| 字号、当前模式、玻璃细调、差异标记等界面偏好 | 在 HTML 版里仅供预览 |

配色库示例统一用基础默认值。编辑器打开时是定制的 Rose Pine，在这里选配色会保留已调好的其他参数。排版、语法高亮和玻璃质感是近似模拟。不同浏览器保存本地文件状态的方式有差别，喜欢的主题请另存主题码。

## 做一套新配色

编辑 [palettes.json](data/palettes.json) 中的深浅色三元组，按 **背景、文字、强调色** 排列。用 Python 3.11+ 和 Node.js 20+ 运行以下命令，只依赖标准库。然后打开 `dist/` 下任意一个单文件。

```sh
python3 -B tools/portable.py
node tests/model.cjs
python3 -B tests/check.py
node tools/gallery.cjs
```

[贡献说明](CONTRIBUTING.md) · [可选的 macOS 构建及恢复](docs/MAC.md) · [安全和隐私](SECURITY.zh-CN.md) · [变更记录](CHANGELOG.md) · [使用范围](LICENSE)

由独立开发者维护，与 OpenAI 无官方隶属或背书关系。适配提供 v1 主题导入入口的桌面版。可选的 Mac 源码版直接写入后，请先保存工作，切回 Codex（ChatGPT 桌面端），按 **⌘Q** 完全退出，再重新打开。只刷新或关窗口不会生效。便携版只导出文本。
