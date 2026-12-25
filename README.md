# EasyEDA Standard Skill

技能 v1.6.0 支持在嘉立创 EDA 标准版中建工程、分页画原理图、核对导出文件，以及在已转换的双层 PCB 上布局、走线和标注丝印。配套中文版标准版 6.5.61 和 [EasyEDA Standard MCP 0.4.0](https://github.com/denjhang/easyeda-standard-mcp/releases/tag/v0.4.0)。额外的服务端功能按实际工具清单启用。

新版要求新器件使用同一标准库条目配套的原理图符号、PCB 封装和 3D 模型。布局定稿前和换件后按[3D 装配检查](easyeda-standard/references/pcb.md#3d-装配检查)核对方向、高度、插拔空间和机械干涉。旧板缺模型时按位号列出，保留已有布线，交由用户复核。安装包不含布线引擎。

在仓库根目录运行 `node easyeda-standard/scripts/keys.mjs PCB 铺铜` 或 `node easyeda-standard/scripts/keys.mjs 原理图 Alt+U` 离线查键。省略参数可列出全部 120 条。不需要浏览器和登录。

[下载安装包](https://github.com/denjhang/easyeda-standard-skill/releases/latest) · [实测操作指南](easyeda-standard/references/workflow.md) · [技能入口](easyeda-standard/SKILL.md)

## 安装和使用

[快捷键速查](easyeda-standard/references/shortcuts.md)收录标准版 6.5.61 设置窗口的 120 条记录，含通用、原理图和 PCB 三类。[离线筛选表](easyeda-standard/references/shortcuts.html)下载后可按键位和功能搜索。

1. 从 GitHub Release 下载带版本号的 ZIP，将其中的 `easyeda-standard` 文件夹放到 `~/.codex/skills/` 下。升级前保留自己修改过的文件。
2. 在项目自己的 Codex 会话中打开内置浏览器，登录标准版。自动绘图需要配套的 `lceda_std` MCP。0.3.0 使用者写入 PCB 前要用同 ID 升级一次本机配对扩展。已配对 0.4.0 的用户无需为这次技能更新重装扩展。
3. 用下面的指令开始。其他 AI 可直接读取技能入口和相对目录中的操作指南。

> 使用 $easyeda-standard，在当前对话的内置浏览器查重一次并新建标准版工程。按功能分页，保留原生图框，用 MCP 放件、连线、保存并重开核验，最后导出 JSON 和 Protel 网表。

## 工具分工

| 步骤 | 使用方式 |
| --- | --- |
| 查重、新建、临时页首次保存 | 当前对话的内置浏览器。工程树只读一次，临时页按 Ctrl+S |
| 放件、接线、批量改图、排序、保存、导出 | 确认本会话的活动页和桥连接后使用 MCP |
| PCB 转换、布局布线、引脚丝印、保存及 DRC | [实板工作流程](easyeda-standard/references/pcb.md) |
| 检查本机服务及页面绑定 | Node.js 22 或更高版本运行 [preflight.mjs](easyeda-standard/scripts/preflight.mjs) |
| 离线检查标准版 JSON 结构 | Python 3.10 或更高版本运行 [check_sheets.py](easyeda-standard/scripts/check_sheets.py) |
| 对比两版原生 Protel 网表 | 运行 [compare_protel.py](easyeda-standard/scripts/compare_protel.py)，区分网名变化和端点变化 |

[绘图风格和设计规则](easyeda-standard/references/design-rules.md)分别说明 TTL、模拟与混合图的处理。[改版与验收](easyeda-standard/references/revisions.md)说明如何定位实装版、检查分支和空脚、按物理脚交接改线。当前页查线工具按服务实际清单使用。

浏览器建工程无需先预约 MCP。桥一次只连接一个编辑器。预检脚本提供协作检查，不能鉴别浏览器所属的 Codex 会话，也不支持并行控制多个编辑器。不要跨会话接管或重启服务抢占连接。

本版在两页测试工程上验证了创建、绘图、保存、重开和三种导出。其他功能的验证范围见[指南第 9 节](easyeda-standard/references/workflow.md)。安装包不包含配对材料、在线工程或用户的全局配置。

[MIT License](LICENSE)
