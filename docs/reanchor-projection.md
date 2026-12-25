# 失败驱动的 Reanchor 提示投影

在保留 ftml 原始 `warnings` 的基础上，插件把每个 warning 的 `kind` 与 `rule` 投影为简短修复提示，供 AI 在验证失败后定向重锚，而不是反复注入整份语法手册。

实现位于 [reanchor.js](../lib/reanchor.js)：

- `reanchorForWarning(warning)`：按 ftml `ParseErrorKind` 返回 `{ id, hint }`；
- 若 `warning.rule` 能映射到已核对的官方章节，再附 `referenceChapter`（例如 `block-user` → `users`，`block-code` → `code-blocks`）；
- 未知 kind 使用通用的 `parse-warning` 提示，不会丢失原始 warning；
- `attachReanchorHints()` 将结果写入每条 warning 的 `reanchor` 字段。

示例（`[[user]]` 缺少目标）：

```json
{
  "kind": "block-missing-arguments",
  "rule": "block-user",
  "reanchor": {
    "id": "block-required-arguments",
    "hint": "A block is missing a required target/argument. Check the block header against the reference chapter.",
    "referenceChapter": "users"
  }
}
```

边界：`reanchor` 只解释 ftml 已报告的失败，不替代 ftml 解析、不构成第二份完整语法规范。详细写法仍应调用 `wikidot_syntax_reference` 查询对应章节，再用 `wikidot_render` 重验。

验证：`test/diagnostics.test.js` 覆盖 `block-user` 的提示/章节映射、`fallback` 的通用提示，以及模型面向文本中的投影。
