# 嘉立创 EDA 标准版实测操作指南

标准版 6.5.61 · 现有 mcpbridge 0.3.0 · 2026-12-16。下文限原理图。本次用独立测试工程从零起步。不同版本出现不同控件时以本标签的实际界面为准。

## 1. 选择工具

| 要做什么 | 实际操作 | Python 系统鼠标 |
| --- | --- | --- |
| 打开标准版、选择工作区 | 本项目当前对话的 Codex 内置浏览器 | 不用 |
| 全部工程名、同名检查 | 内置浏览器只读工程树，一次取全，按完整标题比较 | 不用 |
| 新建工程 | 浏览器点击“新建工程”，有提示才点“新建标准版工程”，填标题，点击“保存”一次 | 不用 |
| 首张原理图 | 等编辑器自动创建，读图框和页签。确认保存后有必要才重载一次 | 不用 |
| 已持久化的页 | MCP 改名、读源码、查器件、放件、连线、整页提交、切页与保存 | 不用 |
| 追加子页 | MCP newSheet 一次，临时页用本标签 Ctrl+S 一次，确认保存后重开 | 不用 |
| 整工程交付 | MCP 原生导出 JSON、Protel、PDF，逐份验收 | 不用 |
| 首次安装或协议升级 | 独立的扩展维护任务。只有原生悬停或系统文件选择框确实无法处理，用户单独授权后才可退到 Python | 仅此场景作为备选，非必需 |

浏览器点击指当前标签内的可见控件操作。Ctrl+S 是向本标签发送按键。Python 系统鼠标会抢占桌面焦点。查重、绘制和导出失败都不能自动触发它。本次没有使用系统鼠标。

**绘图阶段只用本会话立创标准版及其内置库、商城和已核对归属的 MCP。** 禁止自行联网搜索、另开外站、抓取教程或调用其他工具。数据手册优先从商城内的同一商品获取。不能确认就标记待核，继续其余设计。下面的连接检查仅属于准备步骤，文件验收在绘图结束后执行。

## 2. 查重只做一次

在本项目自己的 Codex 对话使用内置浏览器技能。只新建自己的浏览器标签或复用本对话明确创建的标签，打开 [标准版](https://lceda.cn/editor)。不得接管其他对话的浏览器。**新建工程不需要等 MCP、抢占连接或先取得页面 ID。**

1. 在本标签确认“标准”、目标工作区和左侧“所有工程(N)”。不要用顶栏“搜索教程、开源工程等”。浏览器已打开时无需刷新。
2. 只读“所有工程”树的工程行，每行只取一次标题。浏览器快照若已提供完整行就直接使用。已打开树、重复的内层 span 和工程子页均不计入。不要逐项点击或逐个调用浏览器。以下是本次在工程树标题及结构已确认后的读取方式。tab 指当前会话的标签。先用页面证据确认实际选择器，不能跨版本盲用。

```js
const names = await tab.playwright.evaluate(() =>
  Array.from(document.querySelectorAll('#treeMyProject div.tree-node[title]'))
    .map(row => row.title)
    .filter(t => t.startsWith('标题: ') && t.includes('\n版本: '))
    .map(t => t.split('\n版本: ')[0].slice(4)))
const key = s => s.normalize('NFC').trim()
const matches = names.filter(s => key(s) === key(projectName))
```

3. 比较行数和 N。完整且零匹配就新建，唯一匹配就按工作区、完整名称和版本打开，多匹配只核对一次文件夹和版本。先判重再去重，不能用 Set 隐藏同名工程。若行数不符，只允许一次左侧“所有工程”过滤复核。仍不确定就明确报告缺少的证据，继续其他独立工作。禁止重查、刷新或无界轮询。
4. 实测 lceda_workspace 的 tabs 重载后只返回一个已加载的原理图工程。它不能列全工作区，也不能证明没有同名工程。

## 3. 新建工程和第一张原理图

1. 选择开始页标准模式下的链接“新建工程”。如果出现版本选择，点“新建标准版工程”，不要选带主色的专业版按钮。
2. 在“新建工程”窗口核对文件夹。在标题行找唯一的 textbox，替换 New Project，读回输入内容。描述可空。本次只填英文标题。不得并发填写。
3. 只点当前对话框的可见“保存”一次。提交后等工程出现。超时时先读取一次当前工程树与底部页签，不重复提交。本次自动出现带原生图框的 Sheet_1，工程数增加一。不要再为第一页发 newSheet。
4. 工程名、页签名、图框 TITLE、页内标题独立。若只有上方工程名，先检查左侧工程树的已有子项。没有明确证据时不要对空工程猜测补建命令。
5. 新建后地址栏可以先有页面 ID，此时 MCP 的 active 仍可能为空。确认已保存、同标签内无其他未保存内容后重开一次。本次重开后页面 UUID 与地址栏一致。若仍不一致，停用共享桥，不循环刷新。不要把临时页 ID、工程 ID 或别的页 UUID 当作当前页。

## 4. 连接共享 MCP

0.3.0 一次只接入一个编辑器。多个对话即使浏览器独立，也不能同时控制这个桥。只在**本标签已确认归属**时绑定。必须有该标签的连接证据和当前页 ID，不能拿其他项目、历史记录或别的会话的地址绑定。不同会话打开同一张图时，页面 ID 不能证明归属。

在本项目根目录、绘图前运行。除首次配置外，不要启动第二个服务、安装扩展或修改端口。脚本默认只查元数据，连接未就绪时仍可在自己的标签完成建工程。

```powershell
$skill = Join-Path $HOME '.codex/skills/easyeda-standard'
$probe = Join-Path $skill 'scripts/preflight.mjs'
node $probe
node $probe --schema lceda_sheet_action
# 将下面的 PAGE 换成本会话当前持久页的 32 位 UUID
node $probe --bind-page PAGE
node $probe --check
```

- 已移除建工程前预约。不要运行旧的 --reserve。绑定只验证当前活动页，不执行导航。active 为空时按第 3 节完成首次保存和重开。有其他会话占用、活动页冲突、连接归属不清时不得借用桥。不要循环等锁。
- 绑定记录按服务 PID 和连接时间区分。旧断线记录不再阻塞新连接。--check 返回 sameConnection 仅说明连接相同。浏览器重载后需基于屏幕重新核对并绑定。多人共用时这只是协作检查，不能拦截绕过脚本的调用。
- 结束时在原目录运行 `node $probe --release` 释放自己的记录。保留用户要求打开的浏览器。释放记录不会断开扩展或腾出连接。其他窗口可独立做浏览器操作，无法同时使用本机单连接桥。

以下用 MCP 工具名加参数对象表示调用，不是 PowerShell 命令。PAGE、NEXT、HASH、LOCAL_ID 均取本次结果。工具串行调用。

## 5. 识别活动页、建子页和排序

```text
lceda_workspace {"action":"tabs"}
lceda_inspect_sheet {}
lceda_workspace {"action":"project","expectDocument":"PAGE"}
get_design_source {"format":"compress"}
```

核对唯一 active 工程的完整名称和 uuid、其 selected 子页的标题及 uuid，再比对源码 head.uuid、docType=1 和原生图框。project 生成私有整工程快照。遇到用户未保存的修改要先保护现场。下列步骤按需执行，每次前后检查 tabs。切页和建页后不能沿用旧 PAGE。

| 操作 | MCP 参数 |
| --- | --- |
| 改当前页名 | `lceda_sheet_action {"action":"rename","expectDocument":"PAGE","title":"01 Input","apply":true}` |
| 新增一页 | `lceda_sheet_action {"action":"newSheet","expectDocument":"PAGE","apply":true}` |
| 当前页前移 | `lceda_sheet_action {"action":"earlier","expectDocument":"PAGE","apply":true}` |
| 当前页后移 | `lceda_sheet_action {"action":"later","expectDocument":"PAGE","apply":true}` |
| 切到已打开的本工程页 | `lceda_sheet_action {"action":"switch","expectDocument":"PAGE","target":"NEXT"}` |

**临时页首次保存**　先保存原有修改。newSheet 只发一次，确认子页增加一张、底部有星号、图框完整。本次新页在 tabs 里是 sheet_ 开头的临时编号，源码 head.uuid 为空。不能送给 lceda_save。确认没有弹窗且当前编辑器只有本次待存操作，在内置浏览器本标签按 Ctrl+S 一次。等星号消失、地址栏增加持久页 ID，再重开一次。即使 tabs 已返回正式 ID，源码仍可能暂时为空。重开后核实新页，再改名和绘制。

## 6. 画图风格和选型

### 让电路一眼能读懂

- 沿用用户指定的工程名和版本。新工程采用英文品牌与型号，页签从 01 开始连续编号，首张也命名。按功能拆页，优先让一个完整信号链或反馈回路留在一页。键盘类可按电源、键盘、振荡、分频、音色、输出分组。其他工程不套用电子琴的电气参数。
- 先放标题、模块和主通路，再补偏置、去耦、反馈和保护支路。输入在左、输出在右，供电母线在上、地或回流在下。同功能支路对齐。电位器滑臂、晶体管偏置和开关触点在附近完整画出。正电源回流的历史电路按原图保留并注明。
- 保留原生图框 LIB、内外边线、刻度、尺寸、比例、署名、日期和版本。右下标题栏留空。内容多时先整理支路，再拆页。禁止删框、拉长单页、拿旧工程整页覆盖、把元件排成逐脚打标签的等距阵列。图框标题 frame_title 和页码 frame_sheet 要分别核对。本次两页默认均为 1/1，改成 1/2 和 2/2 后重新导出确认。
- 模块标题放左上，旁边用简短普通文字说明输入、输出和作用。支路空白处注明估值、极性、调试点或替代依据。普通文字相当于画布按 T，使用独立 T~L 记录。复制已有标题需生成新 ID，不改原元件的 T~P 位号或 T~N 数值。文字不参与电气连接。

### 标准库、扩展库和常用库

| 入口 | 适合做什么 | 如何判断 |
| --- | --- | --- |
| 系统库 easyeda、立创关联库 lcsc | 找官方符号、具体型号和封装 | 核对实际库来源、名称、类别、符号和封装引用 |
| 基础库 basic、扩展库 extended | 按立创贴片分类筛已加载的官方结果 | 只代表本次加载行。某类零匹配不能判定其他库无货 |
| 左侧常用库 | 已确认的通用电阻、电容、电位器等符号 | 核实脚序、封装及属性。已存模板可用 local- ID，不能假称遍历了整个常用库 |
| 立创商城 shop | 按 C 编号查具体型号、数据表、封装与可放置状态 | 核对商品名、厂家和规格。componentAvailable 为真仍需核对符号与焊盘。商城价格和库存是当时值 |
| 用户贡献库 user、个人库 mine | 官方库缺项时的候选 | 与官方库分列，未经核对不能默认替换 |

先查官方库及常用库，按下列方式串行请求。查询前先看库窗口状态，保留用户已打开的工作。示例来自测试工程，按项目更换检索词。

```text
lceda_library {"action":"state"}
lceda_library {"action":"search","source":"easyeda","kind":"symbol","keyword":"R_0603_EU"}
lceda_library {"action":"search","source":"lcsc","kind":"symbol","keyword":"0603WAF1002T5E"}
lceda_library {"action":"search","source":"extended","kind":"symbol","keyword":"0603WAF1002T5E"}
lceda_library {"action":"search","source":"shop","keyword":"C25804"}
lceda_library {"action":"search","source":"shop","keyword":"C14663"}
lceda_library {"action":"close"}
lceda_search_parts {"keyword":"0603","online":false,"limit":10}
lceda_read_part {"id":"LOCAL_ID"}
```

本次 0603WAF1002T5E 在 lcsc 返回基础库，extended 无匹配，商城 C25804 为 10k。C14663 为 CC0603KRX7R9BB104、100nF。系统库按模板名未命中，随后从已存常用库模板里找到了 R_0603_EU 和 C_0603_US。保留模板的符号与封装引用，另填经商城核对的厂家型号及 C 编号。本例验证绘图流程，未认证量产选型。

- 本地检索的 local- ID 只对当前服务的模板有效。使用 C 编号直接调用 lceda_read_part 或 lceda_place_part 可能触发外部请求。严格绘图模式用 local- ID。不得自行开启 online=true 或自动调用 lceda_part_assets 下载外部资源。查数据表优先从立创内置商城同一商品的资料入口下载。该下载按钮本轮没有单独实测。
- 真实器件核对厂家型号、立创编号、符号 UUID、封装 UUID 和脚号。图面阻值保持 330r、1.8k、10k 等短值。优先真实可采购的标准值。原件、现代替代和仿真模型分列。稳压值、击穿电压和模型名不能冒充型号。电容看介质、耐压和极性，三极管核 B/E/C，二极管核 A/K，电位器核曲线和滑臂，开关和插座核公共端及常闭触点。缺数据就说明待核。
- 键盘阻链按各抽头累计阻值评估。用户授权做仿真时另开验证阶段。仿真拟合值和开关等效电阻不能直接当成实物 BOM。

### 导线、节点和网络标签

1. 以实际引脚连接点为准，按 5 px 网格正交布线。局部相邻器件用绿色 W 导线。真正的分支处拆成共享顶点并放 J 节点。单纯交叉不放节点，避免交叉点落在引脚或无关导线顶点。旋转、镜像后重新计算锚点。
2. 局部电源、地和共用偏置优先画连续母线。反馈、滤波、耦合路径沿线能追到底。远端、跨页或阻链换行才用蓝色 F 类 netPort。锚点与引脚或导线端点重合，文字朝向空白区，可用 Times New Roman 8 pt。不同电源域不能因缩写合并。
3. 同网保持大小写、前缀和拼写相同。逐个检查每个远端标签的另一端和用途。预期未用引脚单列 NC。勿把独立文本、公用线颜色、几何相交或相同页标题当作连接依据。
4. 测试工程第一页把 R1.2 和 C1.1 直接连成线，从中点分支引出 OUT。第二页 OUT 接 R2.1。R2 和 R3 的地端共用一根回线，只放一个 GND 端口。先看回路，再查各同名端口下的物理脚。

## 7. 放件、连线和批量写图

本例的 LOCAL_ID 换为上一节真实返回的电阻模板 ID。PAGE 为确认后的当前页 UUID。先在本页确认目标区为空且位号全工程未用。下列例子在新空页使用，不能照搬到已有电路。

```text
lceda_place_part {"id":"LOCAL_ID","ref":"R1","value":"10k","x":400,"y":-450}
lceda_place_part {"id":"LOCAL_ID","ref":"R1","value":"10k","x":400,"y":-450,"expectDocument":"PAGE","expectedHash":"HASH","apply":true}
```

第一次返回 uuid、hash 和带实际引脚位置的 component。核对目标及位置，第二次只增加身份、放件预览的 hash 和 apply。C1 换成电容模板，值 100n，坐标 (560,-450)，独立预览并提交，不能共用旧 hash。确认 applied 和 verified 后再接线。

```text
easyeda_connect_pins {"fromDesignator":"R1","fromPin":"2","toDesignator":"C1","toPin":"1","expectDocument":"PAGE"}
easyeda_connect_pins {"fromDesignator":"R1","fromPin":"2","toDesignator":"C1","toPin":"1","expectDocument":"PAGE","apply":true}
```

预览必须只合并预期物理端子。此次从 (420,-450) 连到 (540,-450)。简单连线工具支持直线和单折角。复杂支路、成组注释、图框标题和端口采用按页批量写入。

1. 取 `get_design_source {"format":"compress"}` 完整结果并留私有备份。深复制活动页，按明确 ID 或唯一属性最小修改。保留原生图框及未知字段。每个新图元分配唯一 ID。不得把整工程 schematics 外壳、统计摘要或旧页面当单页源码。
2. 检查位号、引脚、交叉点、网络名、标题栏、文字净空。写前再读取并比较完整基线。只要目标或内容变化就停止当前提交，基于新内容重新计划。禁止发任意网页脚本。
3. MCP 工具 `apply_design_source` 的参数为 `{source: JSON.stringify(nextPage), createNew: false}`。仅用于原地修改已持久化的当前页，无 expectedHash 参数。必须自行比较基线。大图在 MCP 客户端内传完整对象序列化结果，避免命令行截断。
4. 写后核对 backup、uuid、图元数、逐项差异和网络。exactShapes=false 不代表成功或失败。本次编辑器给普通文字尾字段补 pinpart，重编号端口内部 flag_gge 标识。只接受已核对的具体字段差异。未知变化先保留现场，不能直接保存、重发或盲目恢复。

## 8. 保存、重开和导出

只读检查先行。当前页必须已有持久 ID，临时页先按第 5 节处理。

```text
easyeda_list_nets {}
easyeda_trace_net {"net":"OUT"}
easyeda_get_bom {}
lceda_save {"expectDocument":"PAGE"}
lceda_save {"expectDocument":"PAGE","apply":true}
```

先核对工程级 dirty 和 changed，不能夹带其他编辑。干净工程无需重复保存。提交后记录备份并检查 editorClean、星号、保存按钮。cloudSaveConfirmed=false 时不能宣称云端已核验。确认本标签无未保存编辑后重开，重新确认归属，逐页核对页名、顺序、标题、图框、元件和网络。切页回读要和完整重开区分。

```text
lceda_probe_exports {}
lceda_export_sheet {"expectDocument":"PAGE"}
lceda_native_export {"expectDocument":"PAGE","formats":["json","protel","pdf"]}
```

- probe 只检查能力。export_sheet 只导出当前页 JSON、SVG、本地推导的 BOM 和网络。整工程直接调用 native_export 一次。PDF 合并全部子页，Protel 用于跨页验证。无需浏览器鼠标打开“文件”菜单。
- 先记本轮下载基线，导出期间不切页。内置浏览器自动化可能拦截下载，完成本标签 UI 操作后可按浏览器技能保留交付标签并释放控制，再通过已核实归属的桥请求导出。requested 不等于下载成功。实际检查新增文件，注意重名时的 (1) 后缀。网表可能按活动页名命名，仍要按内容核实归属。
- JSON 看工程、页名、图框和脚号，PDF 看合并页数、标题、页码、文字和导线，Protel 逐网核对物理引脚集合。按同名端口合并所有页，检查重号、意外单点、未标注悬空和错名。离线初筛可运行 `python (Join-Path $skill 'scripts/check_sheets.py') '项目导出.json'`，仅统计结构，不能代替电气核验。
- 交付记录分列本地生成、画布写入、已保存、重开核对、下载验收和仍待核实项。私有工程名列表、在线 ID、备份、配对包和图纸不得随技能公开。

## 9. 测试记录与适用范围

本机新建两页工程，第一页 01 Input，第二页 02 Load。两页都保存并重开，测试了前移、后移、切页、单件预览及落件、短线、按页批量写入、文字、端口和图框。页码最后单独修正，重新保存、切页并导出检查。两个图框的页码为 1/2、2/2。原生 JSON 与 Protel 对照为 4 件、8 脚、3 网，无单点网。PDF 两页均检查了图面。

| 网络 | 工程内完整端子集合 |
| --- | --- |
| VIN | R1.1、R3.1 |
| OUT | R1.2、C1.1、R2.1 |
| GND | C1.2、R2.2、R3.2 |

本轮没有把独立符号或封装编辑、空工程手工补首张、商城按钮直接落件、商城手动下载数据表、PCB、仿真或多个编辑器同时控制当成已验收操作。不要因工具表里有动作就保证可用。

首次部署或明确升级时才需要[配套 MCP](https://github.com/denjhang/easyeda-standard-mcp)。使用同一个 mcpbridge 和本机配对包。此前通过“高级 → 扩展 → 扩展配置”加载 manifest.json、main.js、icon.svg，自动显示 ID。悬停菜单必须先等父行蓝色高亮再水平进入子菜单。该步骤独立于日常绘图，不重复装扩展，不增加按钮，不自行接管桌面输入。
