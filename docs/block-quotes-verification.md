# Block Quotes 核对记录

- **官方页面**：<https://www.wikidot.com/doc-wiki-syntax:block-quotes>
- **核对日期**：2026-12-23
- **插件工具**：`wikidot_render`、`wikidot_syntax_reference`（`chapter: "block-quotes"`）
- **ftml 版本**：1.42.1（提交 `3ea7d6d`，上游源码未修改）

## 结论

官方整段 Block Quotes 示例（含反斜杠续行、`>` 分段和 `>>` 二级嵌套）输出与预期一致。
本轮全量 **341 个 JavaScript 测试全部通过**。

## 官方示例核对

官方源码包含普通段落、`>` 引用、行尾反斜杠续行、独立 `>`、`>>` 第二级引用以及回到普通文本。
`wikidot_render` 实测输出：

```html
<p>This is normal text here.</p><blockquote><p>Indent me! The quick brown fox jumps over the lazy dog. Now this the time for all good men to come to the aid of their country. Notice how we can continue the block-quote in the same &quot;paragraph&quot; by using a backslash at the end of the line.</p><p>Another block, leading to…</p><blockquote><p>Second level of indenting. This second is indented even more than the previous one.</p></blockquote></blockquote><p>Back to normal text.</p>
```

无解析警告、无 `conformance` finding；AST 顶层依次为 `paragraph`、`blockquote`、`paragraph`。

## 额外核对

- `> Hello` 生成 `<blockquote><p>Hello</p></blockquote>`。
- 连续 `> one\n> two` 在同一引用段落内生成 `<br>`；单独 `>` 行开启新的 `<p>`。
- `> one\n>> two\n> three` 生成嵌套 blockquote，最后恢复第一层内容。
- 行尾 `\` 将下一行合并到同一引用段落：`> first \\\nsecond` 输出 `<blockquote><p>first second</p></blockquote>`。
- 空行结束引用块；前后普通文本仍为独立段落。
- 前导空格 ` > quote` 不启动引用，按普通段落转义显示。
- ftml 接受缺少空格的 `>Hello` 并生成引用；官方要求 `>` 后跟一个空格，参考说明按官方形式要求。

## 验证命令

```powershell
node --test --test-isolation=none
```

当前全量 341 项测试通过，包含官方完整示例、空行/独立 `>` 分段、嵌套、反斜杠续行、前导空格、
无空格宽松写法以及前十二章回归。
