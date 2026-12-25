# Code Blocks 核对记录

- **官方页面**：<https://www.wikidot.com/doc-wiki-syntax:code-blocks>
- **核对日期**：2026-12-23
- **插件工具**：`wikidot_render`、`wikidot_syntax_reference`（`chapter: "code-blocks"`）
- **ftml 版本**：1.42.1 基线（提交 `3ea7d6d`）+ 本地修复补丁（含 `FIX-010`、`FIX-028`）

## 结论

官方 `[[code]] ... [[/code]]` 代码块可解析并完整保留字面内容，`type` 语言值、转义和 include 字面行为已验证；FIX-010 已让 Wikidot 布局输出 legacy `div.code` 结构并拒绝 inline code。
全量 **341 个 JavaScript 测试全部通过**。

## 行为核对

| 输入 | 结果 |
|---|---|
| `[[code]]\nThis is an example code block!\n[[/code]]` | ftml 输出 `<div class="code"><pre><code>This is an example code block!</code></pre></div>`，AST `element: "code"`，`contents` 完整保留 |
| 代码内含 `**not bold** [[[link]]] + heading` | 全部保持字面文本，不解析粗体/链接/标题 |
| 代码内含 `[[include foo]]` 和 ` [[include bar]]` | 二者均保持字面；前导空格保留 |
| `type="php"` + `<?php ... ?>` | 输出 legacy `div.code` 结构，代码 HTML 转义保留；`language: "php"` 保留在 AST |
| `type="javascript"` | `1 < 2` 转义为 `1 &lt; 2`；`language: "javascript"` 保留在 AST |
| 未知 `type="madeup"` | ftml 仍保留并渲染代码块，但产生 `block-code` warning（`block-malformed-arguments`）；reanchor 给出 12 个允许值并指向 `code-blocks` 参考 |

## FIX-028：未文档化 code type 的内核警告（已修复）

- 官方支持的类型：`php`, `html`, `cpp`, `css`, `diff`, `dtd`, `java`, `javascript`, `perl`, `python`, `ruby`, `xml`。
- 修改 `ftml/src/parsing/rule/impls/block/blocks/code.rs`：type 仍按原逻辑小写化；不在官方列表时新增非致命 `BlockMalformedArguments` warning，但保留并渲染代码块及其语言 class。
- 大小写不敏感的合法值（如 `CSS`）不警告；`rust` 等未文档化值仍可渲染但会警告。
- 新增 Rust 内核测试 `code_unknown_type_warns_but_preserves_the_code_block`；更新 `ftml/test/code/revert/errors.json` 快照。
- 插件删除 `code-blocks/unsupported-type` conformance 与 `CODE_LANGUAGES` 源码侧列表，改由 ftml warning + reanchor 特化提示 `code-type-or-arguments` 承担。

## FIX-010：Wikidot legacy 标记与行内拒绝（本地完成部分）

- 修改 `ftml/src/render/html/element/text.rs`：`Layout::Wikidot` 下 `render_code` 输出 `<div class="code"><pre><code>…</code></pre></div>`，不再生成 `wj-code` web component/copy panel；`Layout::Wikijump` 保留原组件。
- 修改 `ftml/src/parsing/rule/impls/block/blocks/code.rs`：`[[code]]` 必须从行首开始；mid-line `before [[code]]…[[/code]] after` 现在回退为字面并产生 `block-code` / `not-supported-inline` warning。
- 新增 Rust 测试 `code_blocks_require_own_line_and_render_wikidot_legacy_markup`；更新 `ftml/test/code/basic` 的 AST 快照并新增 `errors.json`（inline 示例被拒绝）。
- 插件 code-blocks 测试更新为 legacy `div.code`、无 wj-code panel、类型仅保存在 AST、inline fallback warning。
- 仍保留：PEAR::Text_Highlighter 的 token 颜色高亮未实现；唯一 `/code`、`/code/2`、`/code_` URL 属于站点路由，ftml 不生成；代码块内 include 例外仍需运行时会合。

## 已记录、留待后续统一处理的 ftml 差异

- **唯一 URL 缺失**：Wikidot 每个代码块有独立 URL（`/code`、`/code/2`，模板合并用 `/code_`），ftml 不生成。
- **无高亮**：官方用 PEAR::Text_Highlighter 和多种配色方案；本地 Wikidot renderer 只保留语言到 AST，输出普通 `<pre><code>`，不进行 token 颜色高亮。
- **include 例外**：官方称代码块内除 `[[include]]` 外均按字面处理；ftml 将 include 标签也保留为字面，include 展开需站点运行时。

## 验证命令

```powershell
node --test --test-isolation=none
```

当前全量 341 项测试通过，覆盖官方示例、字面内容、include、类型、转义、FIX-028 未知 type 警告与 reanchor、行内回退/宽松、输出标记差异以及前十九章回归。
