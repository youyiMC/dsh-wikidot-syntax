# Literal Text 核对记录

- **官方页面**：<https://www.wikidot.com/doc-wiki-syntax:literal-text>
- **核对日期**：2026-12-22
- **插件工具**：`wikidot_render`、`wikidot_syntax_reference`（`chapter: "literal-text"`）
- **ftml 版本**：1.42.1（提交 `3ea7d6d`，上游源码未修改）
- **结构化样例**：[literal-text.json](../test/fixtures/literal-text.json)

## 结论

官方页面的两条示例全部通过：普通段落中的 `//text//` 与 `**parsed**` 被解析成格式；
用 `@@...@@` 包围的同一段内容保持原样并以 `<span style="white-space: pre-wrap;">` 输出。
本轮结束时全量 **341 个 JavaScript 测试全部通过**。

## 官方示例核对

官方代码块：

```text
This //text// gets **parsed**.

@@This //text// does not get **parsed**.@@
```

| 规则 | 官方页面输出 | `wikidot_render` 输出 |
|---|---|---|
| 普通行内解析 | `<p>This <em>text</em> gets <strong>parsed</strong>.</p>` | 完全一致 |
| 双 `@@` 包围的原文 | `<p><span style="white-space: pre-wrap;">This //text// does not get **parsed**.</span></p>` | 完全一致 |

实时页面提取出的两行输入、两条渲染 HTML 与 fixture 逐字符一致。AST 中第二条是单个
`{ "element": "raw", "data": "This //text// does not get **parsed**." }`，没有把 `//` 或 `**`
解析成容器。

## 边界行为与兼容处理

### 字面文本不执行标记

- `@@<b>bold</b> & stuff@@` 被 HTML 转义为可见字符，不产生活动的 `<b>` 标签。
- `@@**bold** [[span]]x[[/span]] [!-- no --]@@` 在 AST 中保持单个 `raw` 元素，内部标记不解析，
  也不会产生 size、span 或 comment 等其他 AST 节点。
- `@@@@`、`@@@@@`、`@@@@@@` 分别输出空 raw、`@`、`@@`，与原 ftml 的特殊处理一致。
- 原始文本区间必须写在同一行。`before @@unclosed\nnext` 会使 raw 解析失败、回退为原文显示，
  并在 `warnings` 中报告 `raw` 规则；未闭合的 `before @@unclosed` 同理。

### 修复 raw 内的 typography 预处理

ftml 的 `preprocess` 在解析 raw 之前运行，实测会把 raw 内的 ``` ``quotation'' ``` 变成
“quotation”、把 `...` 变成 `…`。官方定义是“escape parsing and produce raw text”，
并且经典 Text_Wiki 的 [规则顺序](https://github.com/scpwiki/text_wiki/blob/master/Text/Wiki.php)
先执行 `Raw`、后执行 `Typography`。因此 raw 内的排版标记应保持原样。

插件在送入 ftml 之前，把 `@@...@@` 内容中的反引号、单引号、点临时替换为**单字节**
控制字符占位符，ftml 的排版预处理不会再改写它们；解析后按 HTML 转义规则还原到 HTML，
并按原字符还原到 AST。占位符与替换字符等长，所以解析警告的字节偏移不会被这项处理改变。

实测 `@@``quotation'' -- dots...@@` 现在输出：

```html
<p><span style="white-space: pre-wrap;">``quotation&#39;&#39; -- dots...</span></p>
```

AST 的 raw 数据是精确的 ``` ``quotation'' -- dots... ```，没有弯引号或省略号。
该处理仅在 `rawProtected.changed` 为真时执行，不会改动没有 raw 区间的调用。

### 与 Universal Escaping 的 `@<...>@` 区分

前一轮曾把 `@<...>@` 当作 ftml 专有分隔符；下一项官方 Universal Escaping 页面确认它是正式语法。
它与 `@@...@@` 不同：`@<...>@` 会解码 HTML 实体并把结果作为字面文本显示，而 `@@...@@` 不解码实体。
因此已移除 `ftml-only-angle-raw` 提示和对应测试，并把该语法归入 `universal-escaping` 章节。
`[[code]]`、raw 区间、注释中的 `@<...>@` 仍保持字面上的 `@<...>@`。

## 验证命令

在插件目录运行：

```powershell
node --test --test-isolation=none
```

本轮全量 341 项测试通过，覆盖前 136 项回归、Literal Text 官网两条示例、完整两行示例、
AST raw 节点、HTML 转义、typography 保真、raw 跨行/未闭合回退、额外分隔符提示以及各保护的代码/注释区间。
