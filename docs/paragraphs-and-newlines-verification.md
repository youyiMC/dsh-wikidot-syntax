# Paragraphs and newlines 核对记录

- **官方页面**：<https://www.wikidot.com/doc-wiki-syntax:paragraphs-and-newline>
- **核对日期**：2026-12-22
- **插件工具**：`wikidot_render`、`wikidot_syntax_reference`（`chapter: "paragraphs-and-newline"`）
- **ftml 版本**：1.42.1 基线（提交 `3ea7d6d`）+ 本地修复补丁（含 `FIX-032`）
- **结构化样例**：[paragraphs-and-newlines.json](../test/fixtures/paragraphs-and-newlines.json)

## 结论

官方页面的两段示例语义全部通过：

1. 两个段落由空行分隔；段内每个单换行成为可见的换行，且不会拆成新段落。
2. 连续 5 个 ` _` 强制换行标记在**同一个段落**内生成 5 个 `<br>`。

页面正文中“只含空格的空白行”“多个空行”在 ftml 中会折叠成一个段落分隔，不会产生额外空段落。
本轮结束时 **341 个 JavaScript 测试全部通过**，包含前两项及后续章节的回归测试。

## 官方示例核对

| 规则 | 官方源码 | Wikidot 页面输出（规范化后） | `wikidot_render` 输出 |
|---|---|---|---|
| 段落与普通换行 | `First paragraph. Lorem ipsum dolor sit amet, consectetuer adipiscing elit.\n\nSecond paragraph. ... elit.\nJust a new line.\nAnother new line.` | `<p>First paragraph. ... elit.</p><p>Second paragraph. ... elit.<br />Just a new line.<br />Another new line.</p>` | `<p>First paragraph. ... elit.</p><p>Second paragraph. ... elit.<br>Just a new line.<br>Another new line.</p>` |
| 5 个强制换行标记 | `With special Line-Break: _\n _\n _\n _\n _\nLast line after 5 x special line-Break` | `<p>With special Line-Break:<br /><br /><br /><br /><br />Last line after 5 x special line-Break</p>` | `<p>With special Line-Break:<br><br><br><br><br>Last line after 5 x special line-Break</p>` |

完整字符串见 [JSON 样例](../test/fixtures/paragraphs-and-newlines.json)。核对时从实际页面重新提取了代码块中的源文本与渲染 HTML，
并把页面 HTML 中的换行/缩进规范化后逐字符比对；`<br />` 与 `<br>` 是 XHTML 与 HTML5 的序列化差异，语义相同。

官方页面的第二段示例在代码块后还包含一个页面排版用的裸 `<br />` 和引导文字 `Only 5x space+ Enter:`；
这不是代码块中演示源码的一部分。本清单核对的是代码块内的段落结构、空行规则和 ` _` 强制换行规则本身。

## 正文规则与扩展核对

| 行为 | 核对输入 | ftml HTML / AST | 结论 |
|---|---|---|---|
| 段内单换行 | `alpha\nbeta` | `<p>alpha<br>beta</p>`，一个 `paragraph`，内含 `line-break` | 通过 |
| 两个换行分段 | `alpha\n\nbeta` | `<p>alpha</p><p>beta</p>`，两个 `paragraph` | 通过 |
| 多个空行折叠 | `alpha\n\n\n\nbeta` | `<p>alpha</p><p>beta</p>` | 通过；只生成一个段落分隔 |
| 仅空格/制表符的行 | `alpha\n   \n\t\nbeta` | `<p>alpha</p><p>beta</p>` | 通过；按空白行处理 |
| 首尾空行 | `\n\n\nalpha\n\n\n` | `<p>alpha</p>` | 通过；不产生空段落 |
| Windows/旧 Mac 换行 | CRLF、单独 CR 的等价输入 | 与 LF 产生相同的段落/`<br>`结构 | 通过 |
| 合法强制换行 | `alpha _\nbeta` | `<p>alpha<br>beta</p>` | 通过；恰好移除空格和下划线 |
| 标记必须在行尾 | `alpha _ \nbeta` | `<p>alpha _ <br>beta</p>` | 通过；下划线后多一个空格而不触发 |
| 5 个连续标记 | 官方示例 | 一个 `paragraph` 内 5 个 `line-break` | 通过 |

## ftml 比官方文档宽松或额外的地方

- **FIX-032：ftml 专有的 `[[lines N]]` / `[[newlines N]]` 块**：它们是 Wikijump 布局扩展，不是官方 Wikidot 语法，经典的 Text_Wiki 解析器也没有对应块。修改 `ftml/src/parsing/rule/impls/block/blocks/lines.rs`，在 `Layout::Wikidot` 下返回 `NotSupportedMode`。`wikidot_render` 中现在保持字面文本并产生 `block-lines` / `not-supported-mode` warning，不再生成 `<br>`；Wikijump 布局仍保留上游扩展供其自身测试使用。
  插件删除 `paragraphs-and-newline/ftml-only-lines-block` conformance；该限制现在由 ftml warning 承担，代码块/raw/注释中的字面文本仍不会被解析为 block。
- 新增 Rust 内核测试 `lines_blocks_are_disabled_in_wikidot_layout_but_kept_for_wikijump`；插件测试更新为拒绝字面回退、重复 warning 与 clean conformance。
- **行首裸 `_`**：ftml 也会把行首单独的 `_` 加换行当作强制换行；官方页面明确写的是“空格 + 下划线”。
  参考说明要求写官方形式 ` _`。这项宽松行为保留在 ftml 的内部行为中，不推荐作为 Wikidot 源码写法。
- **HTML 序列化**：ftml 输出 `<br>`，官方页面使用 `<br />`；两者在 HTML 中相同。

### 旧解析器的补充证据

上述判断另外对照了 Wikidot 的经典 Text_Wiki 源码，而不是只凭当前文档页面推断：

- [Break.php](https://github.com/scpwiki/text_wiki/blob/master/Text/Wiki/Parse/Default/Break.php) 的匹配规则是 `/ _\n/`，
  即明确要求空格、下划线、换行。这支持页面所写的 ` _` 形式，也说明 ftml 额外接受的“行首裸 `_`”不是这套规则。
- [Text/Wiki/Parse/Default](https://github.com/scpwiki/text_wiki/tree/master/Text/Wiki/Parse/Default)
  的解析器目录中只有 `Break.php`、`Newline.php` 等相关文件，没有 `Lines` / `Newlines` 块解析器；
  因此 `[[lines N]]` / `[[newlines N]]` 按 ftml 扩展处理，不应当作 Wikidot 块。

## 验证命令

在插件目录运行：

```powershell
node --test --test-isolation=none
```

本轮全量 341 项测试通过，包含前 62 项回归、Typography、Literal Text、官网两个示例、空行/空白折叠、换行类型、强制换行标记、
AST 结构、代码块排除及 FIX-032 对 ftml 专有 Lines 块的布局拒绝/warning。
