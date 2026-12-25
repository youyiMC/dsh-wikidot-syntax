# Wikidot Wiki Syntax 章节核对清单

- **来源**：[Wikidot Wiki Syntax](https://www.wikidot.com/doc-wiki-syntax:start)
- **范围**：官方页面左侧文档目录
- **整理日期**：2026-12-22
- **条目数**：36 个章节 + 26 个子项 = 62 项
- **当前状态（2026-12-25）**：**62 / 62 条全部核对完成**；全量 **341 项测试通过**。阶段总结与后续建议见 [阶段收尾](phase-wrap-up.md)，修复与验证记录见 [ftml 修复 manifest](ftml-fix-manifest.md)。

## 使用说明

- `[ ]`：待核对；`[x]`：已核对，并在本文末尾记录结论。
- 条目按官方左侧目录的顺序和层级排列，标题保留英文原文。
- 本清单只追踪官方左侧目录中的章节与子项；页面正文里的示例性标题不纳入清单。
- 核对时可在“核对记录”中补充对应的 ftml AST 节点、解析结果或测试位置，不要改动条目标题与层级。

## 待办清单

- [x] [Inline Formatting](https://www.wikidot.com/doc-wiki-syntax:inline-formatting)
- [x] [Text Size](https://www.wikidot.com/doc-wiki-syntax:text-size)
- [x] [Paragraphs and newlines](https://www.wikidot.com/doc-wiki-syntax:paragraphs-and-newline)
- [x] [Typography](https://www.wikidot.com/doc-wiki-syntax:typography)
- [x] [Literal Text](https://www.wikidot.com/doc-wiki-syntax:literal-text)
- [x] [Universal Escaping](https://www.wikidot.com/doc-wiki-syntax:universal-escaping)
- [x] [Comments](https://www.wikidot.com/doc-wiki-syntax:comments)
- [x] [Headings](https://www.wikidot.com/doc-wiki-syntax:headings)
- [x] [Table of Contents](https://www.wikidot.com/doc-wiki-syntax:table-of-contents)
- [x] [Horizontal Rules](https://www.wikidot.com/doc-wiki-syntax:horizontal-rules)
- [x] [Lists](https://www.wikidot.com/doc-wiki-syntax:lists)
  - [x] [Bulleted Lists](https://www.wikidot.com/doc-wiki-syntax:lists#bulleted)
  - [x] [Numbered Lists](https://www.wikidot.com/doc-wiki-syntax:lists#numbered)
  - [x] [Advanced Lists](https://www.wikidot.com/doc-wiki-syntax:lists#advanced)
- [x] [Definition Lists](https://www.wikidot.com/doc-wiki-syntax:definition-lists)
- [x] [Block Quotes](https://www.wikidot.com/doc-wiki-syntax:block-quotes)
- [x] [Collapsible blocks](https://www.wikidot.com/doc-wiki-syntax:collapsible-blocks)
- [x] [Foldable List Container](https://www.wikidot.com/doc-wiki-syntax:foldable-list)
- [x] [Links](https://www.wikidot.com/doc-wiki-syntax:links)
  - [x] [Internal links](https://www.wikidot.com/doc-wiki-syntax:links#internal)
  - [x] [URLs](https://www.wikidot.com/doc-wiki-syntax:links#urls)
  - [x] [Anchors](https://www.wikidot.com/doc-wiki-syntax:links#anchors)
  - [x] [Emails](https://www.wikidot.com/doc-wiki-syntax:links#emails)
  - [x] [InterWiki](https://www.wikidot.com/doc-wiki-syntax:links#interwiki)
  - [x] [Magic URIs](https://www.wikidot.com/doc-wiki-syntax:links#magicuris)
    - [x] [Hash Magic URIs](https://www.wikidot.com/doc-wiki-syntax:links#hashmagicuris)
- [x] [Images](https://www.wikidot.com/doc-wiki-syntax:images)
  - [x] [Single images](https://www.wikidot.com/doc-wiki-syntax:images#single)
  - [x] [Gallery of images](https://www.wikidot.com/doc-wiki-syntax:images#gallery)
- [x] [Notes](https://www.wikidot.com/doc-wiki-syntax:notes)
- [x] [HTML Blocks](https://www.wikidot.com/doc-wiki-syntax:html-blocks)
- [x] [Code Blocks](https://www.wikidot.com/doc-wiki-syntax:code-blocks)
- [x] [Tables](https://www.wikidot.com/doc-wiki-syntax:tables)
  - [x] [Simple tables](https://www.wikidot.com/doc-wiki-syntax:tables#simple)
  - [x] [Advanced (custom) tables](https://www.wikidot.com/doc-wiki-syntax:tables#advanced)
- [x] [Block formatting elements](https://www.wikidot.com/doc-wiki-syntax:block-formatting-elements)
  - [x] [Left, right, centered and justified](https://www.wikidot.com/doc-wiki-syntax:block-formatting-elements#left)
  - [x] [Custom div blocks](https://www.wikidot.com/doc-wiki-syntax:block-formatting-elements#custom)
- [x] [Math](https://www.wikidot.com/doc-wiki-syntax:math)
  - [x] [Equations](https://www.wikidot.com/doc-wiki-syntax:math#equations)
  - [x] [Inline math](https://www.wikidot.com/doc-wiki-syntax:math#inline)
- [x] [Footnotes](https://www.wikidot.com/doc-wiki-syntax:footnotes)
- [x] [Bibliography](https://www.wikidot.com/doc-wiki-syntax:bibliography)
- [x] [Date: How Long Ago?](https://www.wikidot.com/doc-wiki-syntax:date)
  - [x] [How it works](https://www.wikidot.com/doc-wiki-syntax:date#how)
  - [x] [Code Wizard](https://www.wikidot.com/doc-wiki-syntax:date#wizard)
  - [x] [Examples](https://www.wikidot.com/doc-wiki-syntax:date#examples)
- [x] [Include other pages](https://www.wikidot.com/doc-wiki-syntax:include)
- [x] [Embedding media](https://www.wikidot.com/doc-wiki-syntax:embedding)
  - [x] [Video](https://www.wikidot.com/doc-wiki-syntax:embedding#video)
  - [x] [Audio](https://www.wikidot.com/doc-wiki-syntax:embedding#audio)
- [x] [Embedding code](https://www.wikidot.com/doc-wiki-syntax:embedding-code)
  - [x] [embed tag](https://www.wikidot.com/doc-wiki-syntax:embedding-code#embed)
  - [x] [Iframe element](https://www.wikidot.com/doc-wiki-syntax:embedding-code#iframe)
- [x] [Iftags](https://www.wikidot.com/doc-wiki-syntax:iftags)
- [x] [Attached files](https://www.wikidot.com/doc-wiki-syntax:attachment)
- [x] [Users](https://www.wikidot.com/doc-wiki-syntax:users)
- [x] [Social bookmarking](https://www.wikidot.com/doc-wiki-syntax:social-bookmarking)
- [x] [Standalone buttons](https://www.wikidot.com/doc-wiki-syntax:buttons)
- [x] [Button for tag update](https://www.wikidot.com/doc-wiki-syntax:tag-buttons)
- [x] [Layout elements](https://www.wikidot.com/doc-wiki-syntax:layout)
  - [x] [Tab view](https://www.wikidot.com/doc-wiki-syntax:layout#tabview)

## 核对记录

| 日期 | 核对范围 | 结论 / 备注 |
|---|---|---|
| 2026-12-22 | Inline Formatting | 官方表格 12 条规则和正文 3 条规则均通过；`wikidot_render` 与 `wikidot_syntax_reference` 已上线并实测，证据见 `plugins/dsh-wikidot-syntax/docs/inline-formatting-verification.md`。 |
| 2026-12-22 | Text Size | 官方相对/绝对字号 16 条规则、嵌套规则全部通过；新增 `conformance` 检查以标出 ftml 过宽接受的非法字号，证据见 `plugins/dsh-wikidot-syntax/docs/text-size-verification.md`。 |
| 2026-12-22 | Paragraphs and newlines | 官方分段/换行示例通过；验证空行折叠、强制换行标记和 AST；`conformance` 新增对 ftml 专有 `[[lines]]` / `[[newlines]]` 块的提示，证据见 `plugins/dsh-wikidot-syntax/docs/paragraphs-and-newlines-verification.md`。 |
| 2026-12-22 | Typography | 7 条官网排版规则通过；加入行首 `>>...<<` 兼容处理与未按文档加空格的 em dash 提示，证据见 `plugins/dsh-wikidot-syntax/docs/typography-verification.md`。 |
| 2026-12-22 | Literal Text | 官方 `@@...@@` 两条示例通过；修复 raw 内 typography 被预处理的问题，证据见 `plugins/dsh-wikidot-syntax/docs/literal-text-verification.md`。 |
| 2026-12-22 | Universal Escaping | 官方 `@<...>@` 全部 Live example 通过；实现命名/数值/Unicode 实体解码并保持输出为字面文本，证据见 `plugins/dsh-wikidot-syntax/docs/universal-escaping-verification.md`。 |
| 2026-12-22 | Comments | 官方 `[!-- ... --]` 多行注释示例通过；验证单行注释、代码/raw 隔离、未闭合回退及与 HTML 注释语法的区别，证据见 `plugins/dsh-wikidot-syntax/docs/comments-verification.md`。 |
| 2026-12-23 | Headings | 官方 1–6 级标题示例通过；验证行首/空格条件、行内格式、超过 6 级、注释/raw 隔离及 AST/TOC 结构，证据见 `plugins/dsh-wikidot-syntax/docs/headings-verification.md`。 |
| 2026-12-23 | Table of Contents | 官方 `[[toc]]`、左右浮动与 `+*` 排除标题规则通过；验证嵌套链接、空目录及 AST，证据见 `plugins/dsh-wikidot-syntax/docs/table-of-contents-verification.md`。 |
| 2026-12-23 | Horizontal Rules | 官方 4+ 连字符规则通过；验证行首要求、行内隔离以及 ftml 误接受三连字符 `---` 的 conformance 提示，证据见 `plugins/dsh-wikidot-syntax/docs/horizontal-rules-verification.md`。 |
| 2026-12-23 | Lists（含 Bulleted / Numbered / Advanced Lists） | 官方 `*` 无序列表、`#` 有序列表、缩进/续行、混合列表及 `[[ul]]`/`[[ol]]`/`[[li]]` 高级列表通过；验证属性、underscore 空白裁剪和 `u-` ID，证据见 `plugins/dsh-wikidot-syntax/docs/lists-verification.md`。 |
| 2026-12-23 | Definition Lists | 官方 `: 术语 : 定义` 与多行 ` _` 续行示例通过；验证行内格式、三项合并及不完整语法回退，证据见 `plugins/dsh-wikidot-syntax/docs/definition-lists-verification.md`。 |
| 2026-12-23 | Block Quotes | 官方 `>`/`>>`、反斜杠续行和嵌套示例通过；验证独立 `>` 分段、空白/前导空格边界及 ftml 放宽的无空格写法，证据见 `plugins/dsh-wikidot-syntax/docs/block-quotes-verification.md`。 |
| 2026-12-23 | Collapsible blocks | 官方 `show`/`hide` 可折叠块通过；验证默认标签差异、`hideLocation="both"`、`folded="no"`、嵌套与行内宽松形式，证据见 `plugins/dsh-wikidot-syntax/docs/collapsible-blocks-verification.md`。 |
| 2026-12-23 | Foldable List Container | 重载后已实测 `foldable-list` 参考说明与官方嵌套列表示例；确认容器 class、三层列表和链接结构。折叠脚本运行时交互仍未验证，证据见 `plugins/dsh-wikidot-syntax/docs/foldable-list-verification.md`。 |
| 2026-12-23 | Links（含全部子项） | 已核对 Internal links、URLs、Anchors、Emails、InterWiki、Magic URIs、Hash Magic URIs。正常形式通过；空标签标题、带标签邮件、官方 InterWiki 语法有 ftml 限制，已输出 `conformance` finding 并记录于指南，证据见 `plugins/dsh-wikidot-syntax/docs/links-verification.md`。 |
| 2026-12-23 | Images（含 Single images、Gallery of images） | 单图语法/属性/链接/对齐通过；Gallery 未实现，`:first`/`flickr:` 未解析，`size` 未实际缩放，均已输出限制提示并记录于指南，证据见 `plugins/dsh-wikidot-syntax/docs/images-verification.md`。 |
| 2026-12-23 | Notes | 官方 `[[note]]...[[/note]]` 独立行语法通过；验证内部格式、行内回退和属性，记录 ftml 与 Wikidot 的 class/段落嵌套差异并输出 conformance 提示，证据见 `plugins/dsh-wikidot-syntax/docs/notes-verification.md`。 |
| 2026-12-23 | HTML Blocks | 官方 `[[html]]...[[/html]]` 原始内容保留在 AST，wiki 语法保持字面；记录 ftml 输出空 `https://example.com/` iframe 占位、无真实块 URL/内容的限制并输出 conformance 提示，证据见 `plugins/dsh-wikidot-syntax/docs/html-blocks-verification.md`。 |
| 2026-12-23 | Code Blocks | 官方 `[[code]]...[[/code]]` 字面内容与 include 保留通过；验证 `type` 语言、转义与 PHP 示例，记录 ftml `wj-code` 标记/无高亮/无唯一 URL 及未知 type 的 conformance 提示，证据见 `plugins/dsh-wikidot-syntax/docs/code-blocks-verification.md`。 |
| 2026-12-23 | Tables（含 Simple tables、Advanced (custom) tables） | 官方简单表格两条示例通过（表头、跨列、换行）；验证高级表格 class/style/colspan/rowspan 和嵌套，证据见 `plugins/dsh-wikidot-syntax/docs/tables-verification.md`。 |
| 2026-12-23 | Block formatting elements（含 Left/right/centered/justified、Custom div blocks） | 四种对齐块与单行居中、div/span 属性、嵌套、underscore、`u-` ID、`~~~~` 清浮动均通过；记录 ftml 容忍官方列表外属性，证据见 `plugins/dsh-wikidot-syntax/docs/block-formatting-verification.md`。 |
| 2026-12-23 | Math（含 Equations、Inline math） | 官方块公式/行内公式和 `\begin{...}` 环境通过；记录 ftml `type` 属性被当作标签、`eref` 不解编号及 MathJax 客户端渲染限制，并输出 conformance 提示，证据见 `plugins/dsh-wikidot-syntax/docs/math-verification.md`。 |
| 2026-12-23 | Footnotes | 官方 `[[footnote]]` 两条示例通过；验证编号/引用、自定义与空标题、尾部自动列表及正文格式，证据见 `plugins/dsh-wikidot-syntax/docs/footnotes-verification.md`。 |
| 2026-12-23 | Bibliography | 官方 `[[bibliography]]` 与 `((bibcite label))` 示例通过；验证编号、重复引用、自定义/空标题、未知标签与正文格式，证据见 `plugins/dsh-wikidot-syntax/docs/bibliography-verification.md`。 |
| 2026-12-23 | Date: How Long Ago?（含 How it works、Code Wizard、Examples） | 官方 date 时间戳/格式/`%O`/标题内用法与错误回退通过；记录 ftml 默认格式差异并输出 conformance 提示，Code Wizard 属页面交互组件，证据见 `plugins/dsh-wikidot-syntax/docs/date-verification.md`。 |
| 2026-12-23 | Include other pages | 核对普通 include、站点前缀、多行参数与变量语法；记录 ftml 不展开页面/不替换变量、产生 invalid-include 警告并输出 `include/not-resolved` conformance 提示，证据见 `plugins/dsh-wikidot-syntax/docs/include-verification.md`。 |
| 2026-12-23 | Embedding media（含 Video、Audio） | 核对 `[[embedvideo]]` / `[[embedaudio]]` 与旧示例；记录 ftml 不实现媒体嵌入、嵌入 HTML 保持转义字面文本并产生警告与 `embedding/embeds-not-supported` 提示，证据见 `plugins/dsh-wikidot-syntax/docs/embedding-verification.md`。 |
| 2026-12-23 | Embedding code（含 embed tag、Iframe element） | `[[iframe]]` 合法属性通过；`[[embed]]` 原始块未实现并输出提示，ftml 另有 undocumented youtube/vimeo 形式；非法 iframe 属性输出 conformance 提示，证据见 `plugins/dsh-wikidot-syntax/docs/embedding-code-verification.md`。 |
| 2026-12-23 | Iftags | `[[iftags +/-tag]]` 语法与条件结构已核对；当前渲染无页面 tags 输入，ftml 以空标签集求值（正向隐藏、负向显示），已输出 `iftags/page-tags-unavailable` 并记录限制，证据见 `plugins/dsh-wikidot-syntax/docs/iftags-verification.md`。 |
| 2026-12-23 | Attached files | 核对 `[[file filename | label]]` 与跨页路径；记录 ftml 未实现 file block、标签保持字面并产生警告，已输出 `attachment/file-links-not-supported`，证据见 `plugins/dsh-wikidot-syntax/docs/attachment-verification.md`。 |
| 2026-12-23 | Users | `[[user name]]` / `[[*user name]]` 链接、头像标记、行内与缺失参数回退已核对；记录 profile URL 使用空格路径而非官方连字符绝对 URL、头像为 base64 占位，证据见 `plugins/dsh-wikidot-syntax/docs/users-verification.md`。 |
| 2026-12-23 | Social bookmarking | 核对 `[[social]]` 默认与选定服务列表语法；记录 ftml 未实现 social block、标签保持字面并产生警告，已输出 `social/not-supported`，证据见 `plugins/dsh-wikidot-syntax/docs/social-bookmarking-verification.md`。 |
| 2026-12-23 | Standalone buttons | 核对 `[[button 类型 属性]]` 的 17 种类型与 text/class/style；记录 ftml 未实现 button block、保持字面并产生警告，已输出 `buttons/not-supported`，证据见 `plugins/dsh-wikidot-syntax/docs/buttons-verification.md`。 |
| 2026-12-23 | Button for tag update | 核对 `[[button set-tags ...]]` 的 +/-tag、-*、-_* 操作与所有官方示例；记录 ftml 未实现 set-tags、保持字面并产生警告，已输出独立 `tag-buttons/not-supported`，证据见 `plugins/dsh-wikidot-syntax/docs/tag-buttons-verification.md`。 |
| 2026-12-23 | Layout elements（含 Tab view） | 核对 `[[tabview]]`/`[[tab]]` 结构、标题/内容、非嵌套与 TOC/anchor/back 警告；验证 ftml wj-tabs 输出、随机 ID、首 tab 选中与错误回退，证据见 `plugins/dsh-wikidot-syntax/docs/layout-verification.md`。 |
