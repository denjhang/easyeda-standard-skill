# 配合 EasyEDA Standard MCP

使用 [配套 MCP](https://github.com/denjhang/easyeda-standard-mcp) 时先列工具。其他实现应以其自身工具描述为准。

优先在既有桥上热加载业务工具。先核实页面 API，再用 MCP 实测调用范围和结果。默认不增加工具栏按钮或扩展，也不自动转用会抢焦点的系统鼠标。网页脚本能调用的菜单不一定在桥的允许列表中。

0.3.0 通过“高级 → 扩展 → 扩展配置”管理同一个 mcpbridge。安装和协议升级后先运行 lceda_workspace，正常业务迭代只热更新服务端。工具列表可能被客户端缓存，以实际版本和返回值为准。

- 用 lceda_workspace 的 tabs 核对所有已打开工程和未保存状态。project 保存带在线标识的整工程私有副本。已打开工程间切页用 lceda_sheet_action 的 switch，传 expectDocument 和 target，回读后再编辑。
- lceda_save 先查星号和目标 UUID，获授权后 apply 为 true 才备份并保存。无改动时跳过。未保存标记消失与重开核验分别记录。新建、改名、排序及库文档写入只在目标明确且已获授权时使用。
- lceda_library 搜索时核对实际库名、类型和关键词。easyeda 为系统库，user 为用户贡献，lcsc 为立创关联库，extended、basic 从加载结果按贴片分类筛选。shop 提供商城浏览，componentAvailable 为真表示有关联库件，不能保证库存或适用性。符号、封装和 3D 模型分别用 symbol、footprint 和 model3d。
- 商城能直接放置部分商品。自动化优先用同一 C 编号调用 lceda_part_assets，核对数据表、库符号、封装、焊盘和模型，download 为 true 时下载实际文件。检查 files 和 errors，封装说明不能代替元件数据表。用 lceda_place_part 预览后再按约定写入。独立库文档用 lceda_library_document，符号类型 2，封装类型 4。
- lceda_native_export 传 expectDocument 和 formats 数组，可选 json、protel、pdf。不要抢占下载或在处理时切页。确认新增文件实际落盘，校验页序、PDF 页数和物理脚号。仅有 requested 不能判为成功。

- 如果有 `lceda_menu_info` 和同版本的本地索引，用 `{"query":"Netlist"}` 等参数查询。direct 和 parameterized 只表示源码存在相应分支，unresolved 表示分发方式未查明。看 transport 判断桥的实测范围，再另行验证目标操作结果。查询本身不执行菜单。

- 如果有 `lceda_probe_exports`，先检查活动页、整工程读取和空命令分发结果。空命令只测试传输，不能据此认定某个菜单执行成功。配对版 0.2.0 对整工程读取和菜单分发返回不支持。
- 如果有 `lceda_export_sheet`，用 `expectDocument` 指定当前页 UUID。检查前后回读、文件摘要和网络诊断。原生 JSON 和 SVG 限于当前页，BOM 与网络由服务端推导。整工程原生 JSON、PDF 和 Protel 网表须另行核验页序、图框、网络名与物理脚号。不要用单页导出覆盖工程归档。

- lceda_hot_status 返回进程、代数、连接时间和编译错误。连接成功后再查 easyeda_get_context 和 lceda_inspect_sheet。只看到工具列表不能证明已连接。开发业务工具时可核对代数递增、进程和连接保持。刷新编辑器会重新握手。
- lceda_open_schematic 接受 UUID，返回链接和目标是否活动。目标不在已打开工程时才考虑经授权的浏览器导航，复查目标。
- lceda_search_parts 默认查本地和活动页。online 为 true 时向外部库发送关键词和分页参数。lceda_read_part 接受本地 ID 或 C 编号。不要把私有工程数据发往公开检索接口。
- lceda_place_part 默认预览，例如 `{"id":"C25804","ref":"R1","x":250,"y":-200}`。仅在当前页有相应空白、位号未用且已获授权时提交。预览后传同一参数及 apply、expectDocument、expectedHash。坐标和物料仅为示例。
- get_design_source 的 compress 适合检查标准版记录，json 便于查询结构。apply_design_source 需要完整源码字符串及 createNew=false。检查最新 UUID 和摘要，备份后只换目标图元。不要向配对桥发送任意脚本。
- 活动画布回读后仍需界面保存。检查原生框、符号、位号、引脚和端子集合。保存重开可能改变 LIB 实例字段，字节差异要逐字段解释。禁止忽略未知差异或仅凭图元数相同判定成功。涉及完整源码的备份和本机配对包均应保持私有。
