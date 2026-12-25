# 高频作者规则（Skill 软约束投影）

`wikidot_quick_rules` 提供 **6 条**高频预检规则，对应架构中的 Skill 软约束层。它不是第二份语法辞典：每条只是提醒去哪里查、如何避免常见结构性错误，权威语法仍来自 ftml 内核与 `wikidot_syntax_reference`。

| ID | 规则摘要 | 参考章节 |
|---|---|---|
| `block-pairing` | 块标签独立行、开闭名称匹配；块式语法不要写成行内 | block-formatting-elements / notes / code-blocks |
| `table-syntax` | 每行首尾 `||`，表头用 `||~ ... ||`，一行一行写 | tables |
| `list-syntax` | 项目单独一行，`*` / `#` 后必须有空格，嵌套重复标记 | lists |
| `quote-spacing` | 每行以 `>` 加空格开始，逐行组织引用 | block-quotes |
| `code-literal` | `[[code]]` 内容字面处理，不依赖嵌套语法；type 仅用 12 个文档值 | code-blocks / literal-text |
| `verify-before-finalize` | 不确定或新改语法先查章节，再调用 `wikidot_render`；按 warning 的 line/column/reanchor 修复后重验 | — |

`referenceChapters` 均为 `wikidot_syntax_reference` 的合法 chapter；`test/quick-rules.test.js` 校验数量上限、ID 唯一性、引用章节存在性和文本投影。

使用方式：写作前先取 quick rules 作为软预检；每次生成/修改 Wikidot 内容后仍以 `wikidot_render` 的结果作为校验依据。不要把 6 条规则当作完整 LaTeX/Wikitext 语法清单。
