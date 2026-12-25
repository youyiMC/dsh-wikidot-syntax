# Layout elements 核对记录

- **官方页面**：<https://www.wikidot.com/doc-wiki-syntax:layout>
- **核对日期**：2026-12-23
- **覆盖子项**：Layout elements、Tab view
- **插件工具**：`wikidot_render`、`wikidot_syntax_reference`（`chapter: "layout"`）
- **ftml 版本**：1.42.1（提交 `3ea7d6d`，上游源码未修改）

## 结论

官方 3-tab 示例通过，Tab view 可由 ftml 解析并输出完整按钮/面板结构。全量 **341 个 JavaScript 测试全部通过**。

## Tab view 行为核对

- `[[tabview]]` 内每个 `[[tab Title of Tab No. N]] ... [[/tab]]` 生成一个 tab；`[[/tabview]]` 结束。
- 官方示例输出 `<wj-tabs class="wj-tabs">`，含 3 个 `wj-tabs-button` 和 3 个 `wj-tabs-panel`；第一 tab `aria-selected="true"`、其余 `false`，内容面板第 2/3 个带 `hidden`。
- AST 顶层 `element: "tab-view"`，data 为各 tab 的 `label` 与 `elements`。
- **tab 标题按字面文本显示**：`[[tab **Bold** and //italic//]]` 的标题保留星号/斜杠字面，并不解析为粗斜体；但 tab 内容 `**content**` 正常渲染为 `<strong>content</strong>`。
- 单 tab、错误/空 tabview 已核对：空 view 与非 tab 内容触发 `block-tabview` 警告并回退字面文本。
- ftml 生成的 `wj-id-*` 标识每次渲染变化，测试比较两次渲染 ID 不相同；不要依赖固定 ID。

## 官方注意事项 / 限制

- TabView **breaks TOCs, anchor links and back button**：
  - 不能链接到 tab 内的 anchor；
  - TOC 无法正确链接到 tab 内的 heading；
  - 在 tab 内点击链接后返回会总显示第一个 tab。
- 官方说明当前不能嵌套 tabviews。
- 实际 tab 切换依赖客户端 JavaScript；本轮验证生成的带 ARIA 的 wj-tabs 结构，未做浏览器点击交互或上述 TOC/anchor/back 行为实测。
- ftml 使用自定义 `wj-tabs`、`wj-tabs-button`、`wj-tabs-panel` 标记（含随机 ID），与旧 Wikidot 输出并非逐字节一致；语义结构、首 tab 选中和 hidden 面板已核对，未发现需要额外 conformance finding 的缺陷。

## 验证命令

```powershell
node --test --test-isolation=none
```

当前全量 341 项测试通过，包含官方三 tab、标题字面/内容格式、单 tab、随机 ID、空/畸形回退以及前面三十五章回归。
