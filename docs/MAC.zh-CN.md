# 构建可选的 Mac 应用

[English](MAC.md)

优先用[离线 HTML](../README.zh-CN.md) 试色。源码版另外提供本机设置接口及中文确认框。请在自己有写入权限的固定目录中构建，保留这一份安装。程序会绑定构建目录，采用本机临时签名，供构建者自己使用。发布包不提供编译好的应用。

## 环境

- 最低部署目标为 macOS 13。集成验证使用装有桌面客户端的 Apple 芯片 Mac，其他环境的表现可能不同。
- 需要 Apple 命令行开发工具及 Clang、AppKit、WebKit、iconutil、codesign、ditto，以及 Python 3.11+。本机适配器会调用 `/opt/homebrew/bin/python3`。
- 直接读写设置的适用条件为安装在 `/Applications/ChatGPT.app` 的客户端、标识 `com.openai.codex`、随附 CLI 和已有的用户本人所有的 `~/.codex/config.toml`。参考版本为 26.1215.61830 和 CLI 0.179.0。自定义配置目录和其他版本请使用主题码。客户端行为可能改变。

## 构建、检查和启用

先审阅源码并完成[便携版测试](../README.zh-CN.md)。可选的本机集成测试需要上述工具和客户端。测试会运行 WebKit，编译隔离构建，并用临时配置调用已安装的 CLI。测试不会写入真实配置。

```sh
bash tests/mac.sh
tag="$(python3 -B tools/build.py build)"
printf '%s\n' "$tag"
```

候选归档保存在 `.build/`。先退出这个目录下正在运行的版本，构建成功后再启用。

```sh
python3 -B tools/build.py activate "$tag"
open "Codex Theme Playground.app"
```

用 `codesign --verify --strict "Codex Theme Playground.app"` 检查外层签名。目录里的活动版本记录和进程锁会拦截未启用的版本。保留单一安装目录。请勿把测试工具当作启动器，也请勿绕过系统安全警告。需要回退时先退出应用，核对 `.previous` 中的上一版标识，再用相同的启用命令指定该标识。

## 应用和恢复

1. 在真实桌面客户端中，把深浅两份主题码复制到安全位置。先在预览里试用。从 Theme 行的导入面板可选读默认配置里已有的自定义主题、模式和字号。
2. 选择 **应用到 ChatGPT**。默认写入选中模式的主题和代码预设。全局字号与切换当前颜色模式分别可选。切换会覆盖跟随系统。请仔细核对原生确认框，如有预期外的变更请取消。
3. 适配器经标准输入输出调用已安装的 CLI，读取配置版本，使用 `config/batchWrite` 并核对保存结果。写入成功后，**先保存工作，等进行中的任务结束，切回 Codex（ChatGPT 桌面端），按 ⌘Q 完全退出，再重新打开**。只刷新或关闭窗口会让运行中的客户端继续显示旧主题。重新启动后核对深浅模式。编辑器不会替你退出客户端。
4. 选择 **恢复上一次应用** 审阅并撤销上次直接写入。恢复成功后再次完全退出并重新打开客户端。恢复记录保存在 `~/Library/Application Support/Codex Theme Playground/`。如流程中断或后续编辑有冲突，保留记录并重新核对主题。如果自动恢复被拒绝，请在客户端导入旧码，手动恢复可选的字号和模式。

如需卸载，先恢复想要的设置，再退出应用。保存要保留的主题码和备份后，才移除应用、生成文件和本机支持数据。应用标识 `io.github.codex-theme-playground` 下也可能保留 WebKit 偏好。请保留桌面客户端配置。
