# Bibliography 核对记录

- **官方页面**：<https://www.wikidot.com/doc-wiki-syntax:bibliography>
- **核对日期**：2026-12-23
- **插件工具**：`wikidot_render`、`wikidot_syntax_reference`（`chapter: "bibliography"`）
- **ftml 版本**：1.42.1（提交 `3ea7d6d`，上游源码未修改）

## 结论

官方 `[[bibliography]]` 与 `((bibcite label))` 示例通过，条目编号、引用、标题和格式均正常。全量 **341 个 JavaScript 测试全部通过**。

## 行为核对

- 官方两条条目输出两个 `wj-bibliography-item bibitem`，引用为编号 1、2 的 `wj-bibliography-ref-marker`；默认标题 `Bibliography`。
- 条目正文中的 `//italics//` 解析为 `<em>`，同时出现在引用 tooltip 和文末列表中。
- `title="Custom title"` 输出自定义标题；`title=""` 输出空的 `wj-bibliography-title` div。
- 同一 label 多次引用输出相同编号。
- 未知 label (`((bibcite nope))`) 渲染 `<span class="wj-error-inline">Bibliography item not found</span>`，不产生解析警告。
- AST 引用是 `element: "bibliography-cite"`；显式块是 `element: "bibliography-block"`（含 `index`、`title`、`hide`）。

## ftml 差异记录

- ftml 使用自定义 `wj-bibliography-ref`、`wj-bibliography-ref-marker`、`wj-bibliography-ref-tooltip`、`wj-bibliography bibitems` 等标记，不是旧 Wikidot HTML；编号、正文、标题及引用语义一致。
- `title=""` 时仍输出空标题 div。
- 引用格式为 `((bibcite label))`（双圆括号）；不是 `[[...]]` 形式。

## 验证命令

```powershell
node --test --test-isolation=none
```

当前全量 341 项测试通过，包含官方示例、编号引用、重复引用、自定义/空标题、未知标签、格式化条目以及前二十四章回归。
