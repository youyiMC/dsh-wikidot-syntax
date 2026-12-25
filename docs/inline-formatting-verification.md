# Inline Formatting 核对记录

- **官方页面**：<https://www.wikidot.com/doc-wiki-syntax:inline-formatting>
- **核对日期**：2026-12-22
- **插件工具**：`wikidot_render`
- **ftml 版本**：1.42.1（提交 `3ea7d6d`，保留上游源码不变）
- **结构化样例**：[inline-formatting.json](../test/fixtures/inline-formatting.json)

## 结论

官方页面表格中的 11 行示例（拆开最后一个颜色单元格后为 12 条源码规则）全部通过；
页面正文中的 `[[span_ ]]` 空白裁剪规则、自动添加 `u-` 前缀、已有 `u-` 前缀不重复添加，
也全部通过。`wikidot_render` 对这些输入返回了预期的 HTML 与 AST，解析警告均为零。

ftml 的 HTML 与 Wikidot 旧渲染器并非逐字节相同，差异如下：

- 下划线、删除线、等宽文本分别输出语义等价的 `<u>`、`<s>`、`<code class="wj-monospace">`，
  Wikidot 页面则输出带内联样式的 `<span>` 或 `<tt>`。
- 颜色输出多一个可选的结尾分号，例如 `color: blue;` 与 `color: blue`。
- 对 `##44FF88|custom-code##`，ftml 保留源码颜色 `#44FF88`；Wikidot 文档页的预览
  把同一输入显示为 `#229966`。这属于两者在预览层的颜色差异，源代码写法没有分歧。

插件对外返回的是 **ftml 的渲染结果**，并不宣称逐字节复刻 Wikidot 的旧 HTML。
上述差异作为语义等价或已知渲染差异记录，而不是隐藏。

## 官方表格逐项核对

| # | 规则 | 官方输入 | 官方页面输出 | `wikidot_render` 的 HTML | 判定 |
|---|---|---|---|---|---|
| 1 | 斜体 | `//italic text//` | `<em>italic text</em>` | `<p><em>italic text</em></p>` | 通过；仅多段落包裹 |
| 2 | 粗体 | `**bold text**` | `<strong>bold text</strong>` | `<p><strong>bold text</strong></p>` | 通过；仅多段落包裹 |
| 3 | 斜体加粗 | `//**italic and bold**//` | `<em><strong>italic and bold</strong></em>` | `<p><em><strong>italic and bold</strong></em></p>` | 通过；嵌套层级一致 |
| 4 | 下划线 | `__underline text__` | `<span style="text-decoration: underline;">underline text</span>` | `<p><u>underline text</u></p>` | 通过；语义等价标签 |
| 5 | 删除线 | `--strikethrough text--` | `<span style="text-decoration: line-through;">strikethrough text</span>` | `<p><s>strikethrough text</s></p>` | 通过；语义等价标签 |
| 6 | 等宽文本 | `{{teletype (monospaced) text}}` | `<tt>teletype (monospaced) text</tt>` | `<p><code class="wj-monospace">teletype (monospaced) text</code></p>` | 通过；语义等价标签 |
| 7 | 上标 | `normal^^superscript^^` | `normal<sup>superscript</sup>` | `<p>normal<sup>superscript</sup></p>` | 通过；仅多段落包裹 |
| 8 | 下标 | `normal,,subscript,,` | `normal<sub>subscript</sub>` | `<p>normal<sub>subscript</sub></p>` | 通过；仅多段落包裹 |
| 9 | 行内注释 | `[!-- invisible comment --]` | 无可见输出 | 空字符串 | 通过 |
| 10 | 带样式的 span 与嵌套斜体 | `[[span style="color:red"]]custom //span// element[[/span]]` | `<span style="color:red">custom <em>span</em> element</span>` | `<p><span style="color:red">custom <em>span</em> element</span></p>` | 通过；样式和嵌套一致 |
| 11 | 预定义颜色 | `##blue\|predefined##` | `<span style="color: blue">predefined</span>` | `<p><span style="color: blue;">predefined</span></p>` | 通过；分号差异已记录 |
| 12 | 自定义颜色 | `##44FF88\|custom-code##` | `<span style="color: #229966">custom-code</span>` | `<p><span style="color: #44FF88;">custom-code</span></p>` | 通过源码规则；预览颜色差异已记录 |

## 官方正文中的附加规则

| 规则 | 核对输入 | 核对结果 | 判定 |
|---|---|---|---|
| `[[span_ ]]` 裁剪 span 外侧空行 | `[[span_ ]]\nparagraph\n\nin span\n[[/span]]` | `<p><span>paragraph<br>in span</span></p>` | 通过；外侧换行被裁剪，内部保留一个 `<br>` |
| 用户自定义 ID 自动加 `u-` | `[[span id="mySpan"]]My span element[[/span]]` | `<p><span id="u-mySpan">My span element</span></p>` | 通过 |
| 已带 `u-` 的 ID 不重复添加 | `[[span id="u-mySpan"]]My span element[[/span]]` | `<p><span id="u-mySpan">My span element</span></p>` | 通过 |

## 超过官方示例的容错检查

以下两项用于验证 ftml 的“记录问题并继续解析，而不是崩溃”特性；它们不是官方页面上的示例。

- 未闭合的 `**unclosed` 被保留为原文，工具正常返回，并在 `warnings` 中报告 `bold` 规则与 `end-of-input`。
- 未闭合的 `[!-- never closed` 被保留为原文，工具正常返回，并在 `warnings` 中报告 `comment` 规则与 `end-of-input`。

## 验证命令

`wikidot_render` 的集成测试直接加载插件入口，并以真实子进程调用随包的原生辅助程序。

```powershell
node --test --test-isolation=none
```

在本次核对环境中，Inline Formatting 相关断言全部通过；加入 Text Size、Paragraphs and newlines、Typography 与 Literal Text 后的当前全量测试为 340 项。
测试包含 `wikidot_render` 的真实子进程调用与 `wikidot_syntax_reference` 的已核对规则检索。Node 测试进程需要启动子进程，
因此在该 Windows 工作区中应于非沙箱模式运行；DSH Host 激活插件时不经过这个工作区沙箱。
