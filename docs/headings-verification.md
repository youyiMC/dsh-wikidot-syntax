# Headings 核对记录

- **官方页面**：<https://www.wikidot.com/doc-wiki-syntax:headings>
- **核对日期**：2026-12-23
- **插件工具**：`wikidot_render`、`wikidot_syntax_reference`（`chapter: "headings"`）
- **ftml 版本**：1.42.1（提交 `3ea7d6d`，上游源码未修改）

## 结论

官方 6 行示例（`+` 到 `++++++`）全部通过，`wikidot_render` 输出对应的 `<h1>`–`<h6>`；
本轮结束时全量 **341 个 JavaScript 测试全部通过**。

## 官方示例核对

输入：

```text
+ Level 1 Heading
++ Level 2 Heading
+++ Level 3 Heading
++++ Level 4 Heading
+++++ Level 5 Heading
++++++ Level 6 Heading
```

输出：

```html
<h1 id="toc0">Level 1 Heading</h1><h2 id="toc1">Level 2 Heading</h2><h3 id="toc2">Level 3 Heading</h3><h4 id="toc3">Level 4 Heading</h4><h5 id="toc4">Level 5 Heading</h5><h6 id="toc5">Level 6 Heading</h6>
```

## 额外核对

- 必须从行首开始；前导空格、段中 `+` 不会生成标题。
- ftml 要求 `+` 后有空格；`+Heading`、`++Heading` 等保持为普通段落。
- 仅 1–6 个 `+` 是标题；7 个及以上、只有一个 `+` 没有文字时均为普通文本。
- 允许跳级或乱序；每个标题按自己的 `+` 数量生成对应 `hN`。
- 标题文字支持行内格式，例如 `++ **Bold** //italic// heading` 输出
  `<h2 id="toc0"><strong>Bold</strong> <em>italic</em> heading</h2>`。
- AST 中每个标题是 `container.type.header`，包含 `level` 与 `has-toc`；
  `table-of-contents` 字段生成对应的 `#toc0`、`#toc1` 链接。
- 注释与 `@@...@@` raw 中的 `+` 文本不会生成标题。

## 验证命令

```powershell
node --test --test-isolation=none
```

当前全量 341 项测试通过，包含官方 6 级示例、行内格式、行首/空格边界、跳级标题、
TOC 链接、注释/raw 隔离以及前七章回归。
