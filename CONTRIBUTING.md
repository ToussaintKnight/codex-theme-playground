# Try a palette on the same diff

A useful theme suggestion includes a dark and light triple, a short name, and one sentence about the reading problem it solves. Try one of the existing pairs in [the catalog](docs/PALETTES.md) as a starting point. Review [usage terms](LICENSE) before distributing any work.

1. Work on a branch you have permission to edit. Change only your entry in [the palette data](data/palettes.json). Keep existing IDs stable. For a new pair use the next unused numeric string, a short English and Chinese name, both descriptions, collection coordinates and two arrays of six-digit hex values. Each array is ordered surface, text, accent.
2. Preview Chat, Code and Pages with both modes. Check small text and the distinction between inserted and removed lines. Include a synthetic example or a cropped screenshot generated from the playground. Avoid client screenshots containing private work.
3. Run the [build and checks](README.md), then inspect the generated catalog. Update any displayed counts, translations and test expectations when changing the collection size. Keep the UI and Markdown examples consistent.
4. Describe the result at a normal desktop width and a narrow width. Include the version and test commands. Use data and illustrations you have permission to share.

The source is plain JavaScript, CSS, HTML and Python. The optional Mac shell uses Objective-C. The portable build inlines the UI and pins each script with a content hash. Keep assets local. The macOS-only `bash tools/screens.sh` uses the WebKit test host, sips and an already installed FFmpeg to regenerate the gallery stills and GIF from the editor.

## 贡献配色

在有写入权限的分支修改配色 JSON。保留原编号，填写中英文名称和说明，深浅两组都按背景、文字、强调色排列。检查两种模式在对话、代码差异与长文里的表现。运行首页的构建与检查命令，提交更新后的色库，并说明改善了哪个阅读场景。仅使用可分享的素材和虚构样文。

## Review expectations · 审阅说明

Feedback on readability, accessibility and importer compatibility is welcome. Reviews are on a best-effort basis. There is no guaranteed response time. Use the issue templates for ordinary feedback and the private route in [Security](SECURITY.md) for sensitive matters. A palette suggestion can be as small as one numbered demo link and a description of a hard-to-read line.

欢迎反馈可读性、无障碍和主题导入兼容性问题。维护者按可用时间审阅，无法承诺具体回复时间。一般反馈使用问题模板，敏感问题请参阅[安全说明](SECURITY.zh-CN.md)。一条包含编号的演示链接，加上哪一行不易读，就足以开始讨论。
