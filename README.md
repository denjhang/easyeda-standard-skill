# EasyEDA Standard Skill

适用于嘉立创 EDA 标准版原理图工作的可复用 AI 技能。记录真实的多页工程操作、扩展自动 ID、元件放置、原图框保护、网络标签与回读验收。支持中文任务。无需访问作者的工程。

从 [Releases](https://github.com/denjhang/easyeda-standard-skill/releases) 下载带版本号的 ZIP。将其中的 `easyeda-standard` 文件夹放入 Codex 的 `~/.codex/skills/`，然后在新会话中调用 `$easyeda-standard`。其他 AI 可直接阅读 [SKILL.md](easyeda-standard/SKILL.md)，并保留相对目录。技能本身不能授权访问电脑或网站。

例如，要求 AI “使用 $easyeda-standard 检查当前工程，保留原生图框，按模块拆页，保存后核对网络”。有 [EasyEDA Standard MCP](https://github.com/denjhang/easyeda-standard-mcp) 时可配合使用。只读文件检查只需 Python 3.10 或更高版本。

发布包包含技能入口、界面元数据、操作参考及离线检查脚本。MIT 许可见 [LICENSE](LICENSE)。
