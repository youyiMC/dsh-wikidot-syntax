# 结构化诊断投影

`wikidot_render` 的 `warnings` 保留 ftml 原始字段：

- `token`：触发问题的 Token；
- `rule`：正在尝试或失败的 ftml Rule；
- `span`：预处理文本中的半开 UTF-8 字节区间 `[start, end]`；
- `kind`：ftml 的解析错误/回退类别。

插件在 [diagnostics.js](../lib/diagnostics.js) 中把字节 span 投影为 AI 可直接使用的定位：

- `line`：1-based 行号；
- `column`：1-based 列号，按 Unicode 码点计数，不是 UTF-16 code unit 或字节数。

计算方式是直接在 UTF-8 字节上确定行起点，再定位字节偏移，因此多字节中文、Emoji 不会造成列号偏移。投影发生在 native helper 返回之后，不改动 ftml AST、HTML 或原始 warning 字段。

边界：`line`/`column` 与 `span` 一样指向 **ftml 实际解析的预处理文本**。当插件为反向引号 guillemet shim 调整了源码，或 Universal Escaping / raw typography 保护改写了中间文本时，结果会通过 `sourceAdjusted`、`entityEscapesDecoded` 等字段透明提示；不要假设定位必然等于用户原文的字符位置。

验证：`test/diagnostics.test.js` 覆盖多行定位与中文前缀的 UTF-8 span → 码点列号转换。
