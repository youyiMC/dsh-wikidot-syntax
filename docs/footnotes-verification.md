# Footnotes 核对记录

- **官方页面**：<https://www.wikidot.com/doc-wiki-syntax:footnotes>
- **核对日期**：2026-12-23
- **插件工具**：`wikidot_render`、`wikidot_syntax_reference`（`chapter: "footnotes"`）
- **ftml 版本**：1.42.1（提交 `3ea7d6d`，上游源码未修改）

## 结论

官方 `[[footnote]]...[[/footnote]]` 与 `[[footnoteblock]]` 示例通过，编号、正文、自定义标题和空标题均工作。
全量 **341 个 JavaScript 测试全部通过**。

## 行为核对

- 官方示例生成 `wj-footnote-ref-marker` 的编号 1、2 与对应 `wj-footnote-list-item`；脚注正文、句点与行内换行保留。
- 脚注正文支持 Wikitext（`**Bold**`、内部链接等），并在引用 tooltip 与底部列表中同时渲染。
- `[[footnoteblock]]` 默认标题为 `Footnotes`；`[[footnoteblock title="Custom title"]]` 输出自定义标题；`title=""` 输出空 `wj-title` div。
- 没有显式 `[[footnoteblock]]` 时，ftml 自动在文档末尾追加脚注列表。
- AST 中脚注引用是 `element: "footnote"`；显式块是 `element: "footnote-block"`，含 `title` 和 `hide: false`。

## ftml 差异记录

- ftml 使用自定义 `wj-footnote-ref`、`wj-footnote-ref-marker`、`wj-footnote-ref-tooltip`、`wj-footnote-list` 标记，不是旧 Wikidot 的脚注 HTML；编号、正文、标题和放置语义一致。
- 官方 `title=""` 表示不用标题；ftml 仍输出一个空的 `<div class="wj-title"></div>`。

## 验证命令

```powershell
node --test --test-isolation=none
```

当前全量 341 项测试通过，包含官方示例、编号与列表、自定义/空标题、自动尾部列表、正文格式以及前二十三章回归。
