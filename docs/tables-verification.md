# Tables 核对记录

- **官方页面**：<https://www.wikidot.com/doc-wiki-syntax:tables>
- **核对日期**：2026-12-23
- **覆盖子项**：Tables、Simple tables、Advanced (custom) tables
- **插件工具**：`wikidot_render`、`wikidot_syntax_reference`（`chapter: "tables"`）
- **ftml 版本**：1.42.1（提交 `3ea7d6d`，上游源码未修改）

## 结论

Simple tables 与 Advanced (custom) tables 的官方规则均通过，ftml 原生支持良好。全量 **341 个 JavaScript 测试全部通过**。

## Simple tables

官方第一条示例的输出：

```html
<table class="wiki-content-table"><tbody><tr><th>head 1</th><th>head 2</th><th>head 3</th></tr><tr><td>cell 1</td><td>cell 2</td><td>cell 3</td></tr><tr><td colspan="2">long cell 4</td><td>cell 5</td></tr><tr><td>cell 6</td><td colspan="2">long cell 7</td></tr><tr><td colspan="3">looong cell 8</td></tr></tbody></table>
```

- `~` 表头 → `<th>`，普通单元格 → `<td>`。
- 开头额外 `||` 的支持跨列（2 列、3 列等）均正确。
- 官方第二条示例通过；单元格行尾 ` _` 后接下一行，渲染为同一 `<td>` 内的 `<br>`。
- AST 顶层为 `table`，包含 `rows`、每行 `cells`；表头 `header: true`，跨列 `column-span`。

## Advanced (custom) tables

- 官方 `[[table]]` / `[[row]]` / `[[hcell]]` / `[[cell]]` 示例通过；`hcell` 输出 `<th>`，`cell` 输出 `<td>`。
- `style`、`class` 可在 table、row、cell、hcell 上使用；`colspan`、`rowspan` 在单元格上生效。
- `[[table style="border-collapse:collapse;"]]` 等样式正确保留。
- 嵌套 advanced table 正确输出两层 `<table><tbody><tr><td>...`。
- AST 的 advanced table `type: "advanced"`，cell 属性、`column-span` 等与 HTML 一致。

## 验证命令

```powershell
node --test --test-isolation=none
```

当前全量 341 项测试通过，包含两条官方简单表示例、高级表的属性与行列跨度、嵌套以及前二十章回归。
