# Collapsible Blocks 核对记录

- **官方页面**：<https://www.wikidot.com/doc-wiki-syntax:collapsible-blocks>
- **核对日期**：2026-12-23
- **插件工具**：`wikidot_render`、`wikidot_syntax_reference`（`chapter: "collapsible-blocks"`）
- **ftml 版本**：1.42.1（提交 `3ea7d6d`，上游源码未修改）

## 结论

官方隐藏的 Collapsible Blocks 文档正文中所有规则均核对：自定义 `show`/`hide`、独立行标签、默认标签、
`hideLocation`、`folded="no"`、普通 Wikitext 格式与嵌套。全量 **341 个 JavaScript 测试全部通过**。

## 官方示例与规则核对

官方短示例：

```text
[[collapsible show="+ Show whatever" hide="- Hide whatever"]]
Whatever text to show/hide.
[[/collapsible]]
```

ftml 输出 `<details class="wj-collapsible" data-show-top>`，摘要中同时包含
`+ Show whatever` 与 `- Hide whatever`，正文为 `Whatever text to show/hide.`；AST 为
`collapsible` 元素。无警告、无 conformance。

| 规则 | 核对结果 |
|---|---|
| 默认 `[[collapsible]]` | 渲染默认标签；ftml 显示 `+ open block` / `- hide block` |
| `hideLocation="both"` | 外层同时带 `data-show-top data-show-bottom`，底部出现 hide 控件 |
| `hideLocation="top"`（默认） | 只有顶部控件 |
| `hideLocation="bottom"` | `data-show-bottom`，底部 hide 控件 |
| `folded="no"` | `<details class="wj-collapsible" open data-show-top>`，默认展开 |
| 嵌套 | 可生成嵌套 `<details>`，内部普通标记如 `**bold**` 正常解析 |
| 行内形式 | ftml 也接受 `before [[collapsible]]x[[/collapsible]] after`，但官方要求标签独立成行 |

## 与官方描述的差异

- 官方页面说默认 show 标签是 `+ show block`，而 ftml 内建默认是 `+ open block`。需要官方标签时
  应显式写 `show="+ show block"`（可同时写 `hide="- hide block"`）；参考说明已注明。
- ftml 使用 `<details class="wj-collapsible">`、`<summary>` 和 `wj-collapsible-content` 等自有 HTML，
  不保证与旧 Wikidot 的 `collapsible-block` HTML 逐字节一致；折叠行为、标签与嵌套语义均保留。
- 官方要求开始/结束标签独立成行，ftml 也接受行内形式；参考说明要求按官方独立行书写。

## 验证命令

```powershell
node --test --test-isolation=none
```

当前全量 341 项测试通过，覆盖官方短示例、默认/自定义标签、`hideLocation`、`folded="no"`、嵌套、
普通格式化、行内宽松形式以及前十三章回归。
