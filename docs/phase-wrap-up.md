# 阶段收尾：官方 Wiki Syntax 清单 36/36 项已核对

- **日期**：2026-12-23
- **进度**：清单 **62 / 62 条**全部勾选（36 个章节 + 26 个子项）
- **测试**：`node --test --test-isolation=none`，**341 项全部通过**
- **插件**：`@local/dsh-wikidot-syntax`，已重载并做过 live 调用验证
- **详细证据**：每章 `docs/*-verification.md`；进度根文件 `wikidot-syntax-checklist.md`
- **长期范围（2026-12-25）**：只做 AI 理解/读写 Wikidot 语法与 Wikitext 文本；网页侧实际操作由人工完成，非目标；安全契约审查延后。ftml 本地冻结基线为 commit `0ee4e5b9` / tag `dsh-local-ftml-freeze-20261225`（未提交上游）；GUI 工具验收见 [2026-12-25 验收记录](gui-acceptance-2026-12-25.md)。

## 已完成范围

Inline Formatting、Text Size、Paragraphs and newlines、Typography、Literal Text、Universal Escaping、Comments、Headings、Table of Contents、Horizontal Rules、Lists（3 子项）、Definition Lists、Block Quotes、Collapsible blocks、Foldable List Container、Links（7 子项）、Images（2 子项）、Notes、HTML Blocks、Code Blocks、Tables（2 子项）、Block formatting elements（2 子项）、Math（2 子项）、Footnotes、Bibliography、Date（3 子项）、Include other pages、Embedding media（2 子项）、Embedding code（2 子项）、Iftags、Attached files、Users、Social bookmarking、Standalone buttons、Button for tag update、Layout elements（Tab view）。

## 当前插件能力边界

插件输出的是 **ftml 的解析/渲染结果**，不是旧 Wikidot 服务器的逐字节复刻。已核对可用的语法正常输出；已知差异通过以下三种方式透明处理：

1. `warnings`：ftml 自身的解析警告；
2. `conformance`：插件补充的 documented-syntax finding（未被 ftml warning 覆盖的缺口、过宽接受或输出差异）；
3. `wikidot_syntax_reference` 章节指南：说明正确写法、限制与迁移建议。

以下内容是当前**已知边界**（均已在各章核对记录与指南中记录）。本地可修的 FIX 项已经处理；未完成部分属于站点运行时、外部数据或站点托管，不再是本插件的本地缺陷 backlog。

### A. 需要站点/运行时或网络数据的功能

- **Include other pages**：`FIX-024` 已让 native helper 在提供 `includes` 映射时用 ftml 展开页面、`|key=value` 参数与 `{$variable}`（含站点限定 key）；未提供时保持字面与 finding。missing 页保留字面warning；网络抓取、递归/循环保护、权限/缓存仍属站点运行时。
- **Attached files**：`[[file ...]]` 的确定性附件链接已由 `FIX-023` 修复；附件是否存在、下载权限与元数据仍需站点附件运行时。
- **Users**：无真实用户存在性查询；`*user` 的 base64 占位头像可由 `FIX-019` 的 `userAvatars` 映射替换，未匹配用户仍为占位；真实头像网络查询仍属运行时。profile URL 的绝对连字符 slug 已由 `FIX-018` 修复。
- **Math**：`[[math type="..."]]` 环境属性已由 `FIX-011` 修复；`[[eref label]]` 已由 `FIX-012` 解析为公式编号（含前向引用）；FIX-013 已让 helper 输出 ftml 的静态 MathML（`display="block"/"inline"`），但不内嵌 MathJax JavaScript，复杂 TeX 扩展可能仍需客户端 MathJax。
- **HTML Blocks**：默认仍是 `https://example.com/` placeholder iframe；FIX-026 新增 `htmlBlocks:"sandbox"` 本地 opaque-origin `srcdoc` 预览，真实 Wikidot per-block hosting/站点资源仍属运行时。
- **Social bookmarking**：FIX-020 已实现当前 13 个服务的图标/外链、页面 URL/title 编码和别名；旧 connotea/simpy/spurl/wists 与第三方服务可用性仍属外部边界。
- **Standalone buttons**：FIX-021 已实现 17 种类型的 anchor 输出与默认 label/listener handler；onclick 所依赖的 Wikidot JS、会话与页面操作权限仍属站点运行时。
- **Tag-update buttons**：FIX-022 已实现 `[[button set-tags ...]]` 的 updateTagsByButton anchor、tag alterations 顺序、text/class/style、progress/success data 属性；实际 tag 变更、权限、提交与 reload 仍需站点运行时。
- **Embedding media**：`[[embedvideo]]`/`[[embedaudio]]` 解析已由 FIX-017 修复并保留原始 HTML；FIX-015 的 `htmlBlocks:"sandbox"` 可在 opaque-origin 内本地预览，实际播放/网络/provider 支持仍取决于浏览器与运行时。
- **Embedding code**：raw `[[embed]]` 解析已由 FIX-030 修复；FIX-015 可 `htmlBlocks:"sandbox"` 本地预览 raw scripts（无 same-origin）；默认仍为 placeholder；`[[iframe]]` 属性校验由 FIX-016 修复。
- **Tab view / Collapsible / Foldable List Container / Table of Contents 等**：客户端交互（tab 切换、折叠、TOC 行为、浮动清除视觉）未做浏览器行为实测；官方还注明 TabView 会破坏 TOC/anchor/back、不能嵌套。

### B. 仍有边界的语法/渲染差异（已做本地适配或属于运行时）

- **Images**：FIX-006 已支持 Gallery 显式逐图列表（容器/图片/size/alt/link）；空列表自动枚举、order/viewer/LightBox 仍属边界。FIX-007 已通过 `imageSources` 映射解析 `:first` / `flickr:`（真实附件/Flickr 数据由调用方提供）。FIX-008 已让本地图片 `square`/`thumbnail`/`small`/`medium` 生成 `local--resized-images` URL（含默认 alt）；Flickr 专用 `medium640`/`large`/`original` 未实现自动缩放。
- **Code Blocks**：FIX-010 已让 Wikidot 布局输出 legacy `div.code/pre/code` 并拒绝 inline code（`not-supported-inline`）；Wikijump 布局仍保留 wj-code 组件。未文档化 type 已由 `FIX-028` 产生 warning；唯一 `/code` URL 与 PEAR token 颜色高亮仍属运行时。
- **Links**：邮件未做 Wikidot 式混淆；空 label `[[[some page|]]]` 在调用方未提供标题数据时保留 TODO。官方单括号 InterWiki 已由 `FIX-002` 修复，带标签邮件已由 `FIX-003` 修复，空标签标题适配由 `FIX-004` 的 `pageTitles` 补齐，无标签页面 anchor link 显示文本已由 `FIX-005` 修复。
- **Date**：`%O` 相对年龄随当前时间变化。无 format 的默认日期格式已由 `FIX-014` 修复。
- **Paragraphs / Typography**：非法 size 值已由 `FIX-029` 移入内核，未加空格 `--` 的 em dash 问题已由 `FIX-031` 修复为字面回退+warning，`[[lines]]/[[newlines]]` 已由 `FIX-032` 在 Wikidot 布局拒绝（Wikijump 布局仍保留扩展）。整行 `>>...<<` 的 guillemet 兼容改写会设 `sourceAdjusted`；raw 内 typography 已保护还原。
- **已由修复性开发解决**：三连字符 `---` 不再被 ftml 误识别为横线（`FIX-001`）；官方单括号 InterWiki `[wikipedia:...]` 现可直接解析（`FIX-002`）；带标签邮件 `[support@example.com email me!]` 现生成 mailto 链接（`FIX-003`）；空标签内部链接可通过 `pageTitles` 适配补齐标题（`FIX-004`）；无标签页面锚点链接 `[[[doc#toc1]]]` 的显示文本现为 `doc`（`FIX-005`）；Gallery 显式逐图列表现解析为 gallery 容器与图片元素（`FIX-006`）；本地图片 size 预设生成官方 resized-images URL 并补默认 alt（`FIX-008`）；Notes 输出 `<div class="wiki-note"><p>…</p></div>`（`FIX-009`）；`[[math type="..."]]` 现正确选择 LaTeX 环境（`FIX-011`）；`[[eref label]]` 现解析为公式编号，前向引用也可解析（`FIX-012`）；无 format 的 date 默认输出官方风格 `15 Jul 2008 20:30`（`FIX-014`）；iframe 仅接受合法属性/值，非法属性回退警告（`FIX-016`）；`[[embedvideo]]`/`[[embedaudio]]` 现可解析并保留原始 embed HTML 到 AST（`FIX-017`）；用户 profile URL 现为绝对连字符 slug（`FIX-018`）；`*user` 占位头像可通过 `userAvatars` 映射替换（`FIX-019`）；`[[file ...]]` 现生成确定性附件链接（`FIX-023`）；提供 `includes` 映射时 include 页面、参数与变量会展开（`FIX-024`）；`wikidot_render` 新增 `tags` 参数，iftags 可按真实页面标签求值（`FIX-025`）；未文档化 code type 现由 ftml 警告并带特化 reanchor（`FIX-028`）；非法 Text Size 值现由 ftml 回退警告并带 `text-size-value` reanchor（`FIX-029`）；官方 raw embed 现解析为 `html` 元素并保留原始 HTML（`FIX-030`）；em dash 只在两侧字面空格时转换，否则保留 `--` 字面并警告（`FIX-031`）；Wikidot 布局拒绝 ftml 专有 lines/newlines 扩展并给 warning（`FIX-032`）。见 [ftml 修复 manifest](../../../ftml-fix-manifest.md)。

### C. 正常工作的核心语法（可作为当前稳定基础）

- 行内格式、字号、段落/换行与 typography（含已知差异检查）；
- Literal Text `@@...@@`、Universal Escaping `@<...>@`（实体解码、raw 保护）；
- Comments、Headings、TOC 标记（ftml wj-toc 语义/AST 结构，非旧 HTML）、Horizontal Rules；
- Bulleted/Numbered/Advanced Lists、Definition Lists；
- Block Quotes、Tables（Simple + Advanced）、Block formatting/div/span；
- Links 的常规内部/外部/锚点/裸链接形式；Images 的单图常用形式；
- Footnotes、Bibliography、Date 显式 format、Users 基本 link/avatar 标记、Math `\begin{...}` 方程与行内公式源码容器；
- Layout tabview 的 HTML/AST 结构和错误回退。

## 后续可选方向（不属于当前插件范围）

1. 网页侧操作（登录、编辑、发布、上传、权限、页面动作、真实站点 iframe hosting）由用户手动完成，本插件不处理。
2. 真实附件列表、Flickr 数据、include 页面内容、站点 tags、用户资料/头像、页面标题等数据如需自动获取，应由调用方/站点运行时提供；插件只接收映射或继续显示边界提示。
3. PEAR 语法高亮、唯一 `/code` 路由、真实 Gallery 附件枚举、旧第三方 social 服务等不纳入当前语法读写插件。
4. 保持当前 `warnings` / `conformance` / `sourceAdjusted` 等最小披露机制，避免静默改变源文本或隐藏差异。
5. 文风/临床腔/翻译风格由作者自己的文风插件负责，本插件不改写文风。

本阶段交付是可测试、可追溯的 Wikidot 语法读写与安全回退基线。本地可修 FIX 项均已完成并有测试/实测（见 `ftml-fix-manifest.md` 与 `gui-acceptance-2026-12-25.md`）。
