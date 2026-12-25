# Foldable List Container 核对记录

- **官方页面**：<https://www.wikidot.com/doc-wiki-syntax:foldable-list>
- **核对日期**：2026-12-23
- **插件工具**：`wikidot_render`、`wikidot_syntax_reference`（`chapter: "foldable-list"`）
- **ftml 版本**：1.42.1（提交 `3ea7d6d`，上游源码未修改）

## 结论

官方完整示例通过：`[[div class="foldable-list-container"]]` 包住三层 `*` 嵌套列表、外链 `[*URL label]` 与占位链接 `[# label]`，ftml 保留容器 class、7 个 `<ul>`、链接及嵌套结构。全量 **341 个 JavaScript 测试全部通过**。

## 公开页面规则核对

- 官方说明 Foldable List 是可在 `[[div]]` 中使用的特殊 class，用于创建可折叠展开的导航列表；更新说明称它已可在任意位置使用。
- 官方示例包含 3 级嵌套：顶层分类、次级分组、第三级链接。
- `[*http://www.wikidot.com/doc Documentation]` 渲染为带 `target="_blank"` 的 `<a>`。
- `[# Main 1 - Sub 1]` 渲染为 `<a href="javascript:;">Main 1 - Sub 1</a>`。
- 外层 AST 为 `container.type = "div"`，属性 `class="foldable-list-container"`；内部为原生列表和链接节点。

## 重要限制

- **折叠交互不由解析器实现**：页面所述折叠/展开依赖 Wikidot 主题的 JavaScript。ftml 只保留 `foldable-list-container` class 和列表结构，不会生成折叠脚本；本轮验证的是源码解析、class 保留、三层结构及链接，未验证浏览器中的点击折叠行为。
- ftml 原生嵌套列表会把子 `<ul>` 渲染为父 `<li>` 之后的兄弟节点（与 Lists 章节一致）；三层缩进与语义仍保留。

## 验证命令

```powershell
node --test --test-isolation=none
```

当前全量 341 项测试通过，覆盖官方完整示例、容器/三层列表/链接结构及前十四章回归。
