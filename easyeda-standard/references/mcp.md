# MCP 0.4.0 入口

PCB 任务请读[布局、布线、丝印与验收](pcb.md)。先用 lceda_bridge_capabilities 确认当前协议，核对活动标签后用 lceda_document_state 和 lceda_pcb_inspect 读取板图。PCB 单独用 lceda_document_save 保存。以下说明适用于原理图。

读[实测指南第 4–9 节](workflow.md)。只用本会话核实归属的桥。tabs 只能列出已加载的原理图页签。持久化图纸用 lceda_save，新增临时页先在本标签保存。禁止默认调用外部检索、重复安装或自动接管系统鼠标。

画图前读[设计规则](design-rules.md)。纯数字 TTL 和模拟区分开执行。日常回读不重复导出 PDF。

先看工具清单。支持时按[改版与验收](revisions.md)调用 lceda_check_sheet_wiring 只读检查当前页。旧服务缺该工具时用已导出的 JSON、SVG 和 Protel 核对，勿为此重启共享桥。
