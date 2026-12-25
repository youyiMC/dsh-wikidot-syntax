# Typography 核对记录

- **官方页面**：<https://www.wikidot.com/doc-wiki-syntax:typography>
- **核对日期**：2026-12-22
- **插件工具**：`wikidot_render`、`wikidot_syntax_reference`（`chapter: "typography"`）
- **ftml 版本**：1.42.1 基线（提交 `3ea7d6d`）+ 本地修复补丁（含 `FIX-031`）
- **结构化样例**：[typography.json](../test/fixtures/typography.json)

## 结论

官方表格中的 **7 条排版替换规则全部通过**。同时验证了页面特别说明的 em dash 间距规则，
并为 ftml 在“行首 `>>...<<`”上的解析冲突增加了透明兼容处理。最终全量 **341 个 JavaScript
测试全部通过**。

## 官方示例逐项核对

官方页面这一节只给出字符输出，不含 HTML 标签；`wikidot_render` 返回的是包含这些字符的 `<p>` 文本。

| # | 规则 | 官方输入 | 官方页面输出 | `wikidot_render` 的 HTML |
|---|---|---|---|---|
| 1 | 双弯引号 | ``` ``quotation'' ``` | `“quotation”` | `<p>“quotation”</p>` |
| 2 | 单弯引号 | `` `quotation' `` | `‘quotation’` | `<p>‘quotation’</p>` |
| 3 | 低双引号 | `,,quotation''` | `„quotation”` | `<p>„quotation”</p>` |
| 4 | 左指双角引号 | `<<quotation>>` | `«quotation»` | `<p>«quotation»</p>` |
| 5 | 右指双角引号 | `>>quotation<<` | `»quotation«` | `<p>»quotation«</p>` |
| 6 | 省略号 | `dots...` | `dots…` | `<p>dots…</p>` |
| 7 | em dash | `em -- dash` | `em — dash` | `<p>em — dash</p>` |

核对时从实时页面重新提取表格左右两列实际文本，与 fixture 逐字符比较：
7 行输入、7 行输出完全一致。

## 兼容处理与边界行为

### 行首反向双角引号

ftml 原版会把行首的 `>>quotation<<` 当成嵌套 blockquote，输出
`<blockquote><blockquote><p>quotation«</p></blockquote></blockquote>`，丢失开头的 `»`。
官方页面则明确要求它输出 `»quotation«`。

插件在把源码交给 ftml 前做了一处最小兼容处理：在**非代码、非 raw、非注释区域**里，只有某行
从行首开始、整行形如 `>>...<<`（开头的 `>>` 和结束的 `<<` 之外不能有其他 `<` 或 `>`）时，
才会在行首插入一个空注释 `[!-- --]`。ftml 随后把 `>>` 当作双角引号处理，隐藏的注释不产生
任何可见 HTML，也不改变 AST 文本。

- `>>quotation<<` 及段落后新起的 `>>quotation<<` 均输出 `<p>»quotation«</p>`；
- 真正的嵌套引用 `>>quoted text` 以及引用中带左角引号的 `>>quoted <<yes>>` 仍输出两级
  `<blockquote>`，不会被改写；
- `[[code]]`、`@@...@@` 与 `[!-- ... --]` 中的同类文本保持原样，不被兼容处理改写。

这项修复位于插件入口的输入预处理中，没有改动克隆的 ftml 源码。

改写发生时，`wikidot_render` 的规范结果会带 `sourceAdjusted: true`，模型可见文本追加
`Source note: ...`，并明确说明解析警告的 span 指向插入不可见注释后的源码。未发生改写时
不出现该字段和提示。例如输入第一行是 `>>quotation<<`、第二行有未闭合粗体时，警告偏移量会
相对于调整后的文本计算。

### FIX-031：em dash 只在两侧有字面空格时转换

官方页面的 Note 写明：`em dash works only when surrounded by spaces.` 原 ftml 会把
`word--word`、`word --word`、`word-- word`、单独的 `--` 等两侧并非都有空格的剩余 `--`
也转成 `—`，且不给解析警告。

- 修改 `ftml/src/parsing/rule/impls/dash.rs`：`RULE_DASH` 仅在前后字符都是字面空格 `' '` 时把 `--` 转成 em dash；否则返回 `RuleFailed` 并走 fallback，保留 `--` 字面文本与解析警告。
- `em -- dash` / `a -- b` 正常得到 `—`；`word--word`、`word --word`、`word-- word`、`word --\nnext`、单独 `--` 保持 `--` 并产生 `dash`/fallback warning。
- 合法的 `--strikethrough--` 仍优先作为删除线解析；`---` 现在保持字面 `---`（不再由 dash rule 变成 `—‑`），`----+` 横线规则不变。
- 新增 Rust 内核测试 `em_dash_requires_surrounding_whitespace`；刷新 `misc/hr`、`strikethrough/fail` 的受影响快照。
- 插件删除 `typography/em-dash-spacing` conformance 与 `countUnspacedEmDashes` 扫描；原提示现在由 ftml warning 承担，无需平行检查。
- 模型可见输出在 fallback warning 中带行号/列号与 reanchor；已修正的合法空格 em dash 无 warning/conformance。

### 其他宽松行为

ftml 还接受 `. . .`、`. . ...` 等带空格的省略号写法，官方本页只展示了连续三个点
`dots...`。插件测试记录了这种额外宽松形式，但参考说明仍建议使用官方的 `...`。
普通直引号 `"` 与撇号 `'` 不会触发这些替换，需要使用文档中的反引号组合。

## 验证命令

在插件目录运行：

```powershell
node --test --test-isolation=none
```

本轮结束时全量 341 项测试通过，覆盖前 82 项回归及 Literal Text、7 个官网示例、AST 文本、行首引号兼容、
真实嵌套引用不被误改、`sourceAdjusted` 披露、代码块/raw/注释隔离、FIX-031 em dash 字面空格规则、
合法删除线与 fallback warning，以及模型可见输出。
