# Universal Escaping 核对记录

- **官方页面**：<https://www.wikidot.com/doc-wiki-syntax:universal-escaping>
- **核对日期**：2026-12-22
- **插件工具**：`wikidot_render`、`wikidot_syntax_reference`（`chapter: "universal-escaping"`）
- **结构化样例**：[universal-escaping.json](../test/fixtures/universal-escaping.json)

## 结论

官方 Live example 的 9 个 `@<...>@` 转义全部通过，包括命名实体 `&copy;`、十进制实体
`&#252;`、Unicode 实体 `&#8212;` / `&auml;`、wikitext 样式文本以及内部的 `@@`、`@<`、`>@`。
本轮结束时全量 **341 个 JavaScript 测试全部通过**。

## 官方 Live example

输入：

```text
HTML entities: @<U umlaut: &#252;>@
@<[[code]]>@
@<Hello world @@ !!!!>@
@<Something **not** bold>@
@<[[module ListPages]]>@
@<Copyright sign: &copy;>@
@<[[/code]]>@
Or, @<@&lt;>@ and @<&gt;@>@
```

`wikidot_render` 的输出与页面渲染 HTML 一致（规范化掉 `<br>` 后的格式换行）：
每段解码后的内容位于 `<span style="white-space: pre-wrap;">...</span>` 中，`[[code]]`、
`[[module ListPages]]`、`**not**` 等保持字面文本，`&lt;`/`&gt;` 解码为可见的 `<`/`>`。

## 行为与实现

- **实体解码**：支持 HTML 命名实体（`&copy;` → ©）、十进制实体（`&#252;` → ü）、
  Unicode 数值实体（`&#8212;` → —、`&auml;` → ä）和十六进制实体（`&#x41;` → A）。
  未知命名实体保持原文；只解码一层，`&amp;lt;` 变成 `&lt;` 而非 `<`。
- **字面显示**：解码后的 `<b>bold</b> & more` 在 HTML 中显示为转义文本，不创建活动 HTML 标签；
  AST 中是 `raw` 节点。
- **不能提前终止**：解码得到的 `@`（如 `&#64;`）、引号、省略号点号以及换行控制会被内部占位保护，
  之后还原到 HTML/AST，不会破坏内部 raw 包装。官方示例里的 `@<@&lt;>@` 与 `@<&gt;@>@` 均通过。
- **隔离**：`[[code]]`、`@@...@@` raw 区间和注释里出现的 `@<...>@` 不做实体解码，
  因为它们在那里只是字面示例。
- **透明披露**：只要调用经过 Universal Escaping 解码，结果带 `entityEscapesDecoded: true`，
  模型输出追加 `Source note`，说明解析警告的 span 指向调整后的源码。
- **ftml 差异**：原始 ftml 把 `@<...>@` 当作不解码实体的 Raw，因此 `&#252;` 会被显示成字面
  `&amp;#252;`。插件在入口执行文档规定的实体解码和字面保护，保持 ftml 源码未改动。

## 与 Literal Text 的关系

前一轮只依据 Literal Text 页面和旧 Raw 解析器，曾把 `@<...>@` 当作未文档化分隔符。
本轮官方 Universal Escaping 页面确认它是正式语法，且与 `@@...@@` 不同：**`@<...>@` 解码实体，
`@@...@@` 不解码**。因此已移除上一轮的 `ftml-only-angle-raw` 提示，并更新 Literal Text 参考说明。

## 验证命令

```powershell
node --test --test-isolation=none
```

当前全量 341 项测试通过，包含官方 Live example、各类实体、HTML 转义、占位保护、
代码/raw/注释隔离、来源披露，以及前五章的回归测试。
