# Table of Contents 核对记录

- **官方页面**：<https://www.wikidot.com/doc-wiki-syntax:table-of-contents>
- **核对日期**：2026-12-23
- **插件工具**：`wikidot_render`、`wikidot_syntax_reference`（`chapter: "table-of-contents"`）
- **ftml 版本**：1.42.1（提交 `3ea7d6d`，上游源码未修改）

## 结论

官方页面的 `[[toc]]`、`[[f>toc]]`、`[[f<toc]]` 以及 `+*`/`++*` 排除标题规则均通过。
本轮结束时全量 **341 个 JavaScript 测试全部通过**。

## 官方规则核对

| 规则 | 核对结果 |
|---|---|
| `[[toc]]` | 生成标题链接列表，含 `#toc0`、`#toc1` 等链接 |
| `[[f>toc]]` | TOC 外层带 `wj-float-right` |
| `[[f<toc]]` | TOC 外层带 `wj-float-left` |
| `+* Hidden` / `++* Also hidden` | 生成标题但不进 TOC，且没有生成的 `id="tocN"` |
| `+ Visible` | 进入 TOC，生成 `id="toc0"` |
| 无标题时 `[[toc]]` | 输出空 TOC 列表，不崩溃 |
| 嵌套/跳级标题 | TOC 中按层级生成嵌套列表，链接编号按标题出现顺序 |

AST 的 `table-of-contents` 字段与生成目录的 `#tocN` 链接一致；示例见 `test/table-of-contents.test.js`。

## 与官方旧渲染的差异及注意事项

- ftml 在 `Layout::Wikidot` 下仍输出自己的 Wikijump 风格结构：
  `<div id="wj-toc">`、action bar、`<div class="title">Table of Contents</div>` 和 `wj-toc-list`。
  它与旧 Wikidot 的 TOC HTML 不是逐字节相同，但链接与层级语义通过核对。
- 页面说明 TOC 创建 bookmark `#toc`；ftml 当前输出使用 `id="wj-toc"`，没有确认生成旧版的 `id="toc"`。
  因此不要依赖 `[#toc]` 在 ftml 输出中跳转到目录；目录内标题链接 `#toc0`、`#toc1` 已验证可用。
- 官方页面要求把 TOC 标签放在独立一行；ftml 实测也接受行内或后接文本，这是额外宽松行为。
  参考说明仍要求遵循官方的独立行写法。
- `+*` 后必须有空格；`+*Hidden` 在 ftml 中是普通段落，不是标题。

## 验证命令

```powershell
node --test --test-isolation=none
```

当前全量 341 项测试通过，覆盖普通/左右浮动 TOC、排除标题、空目录、TOC 嵌套 AST、
行内宽松形式以及前八章回归。
