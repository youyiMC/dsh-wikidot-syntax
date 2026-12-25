# Notes 核对记录

- **官方页面**：<https://www.wikidot.com/doc-wiki-syntax:notes>
- **核对日期**：2026-12-23
- **插件工具**：`wikidot_render`、`wikidot_syntax_reference`（`chapter: "notes"`）
- **ftml 版本**：1.42.1 基线（提交 `3ea7d6d`）+ 本地修复补丁（含 `FIX-009`）

## 结论

官方 `[[note]]` / `[[/note]]` 独立行语法可解析，内容格式与行内失败行为已验证；官方块级标记与段落结构已由 `FIX-009` 修复。
全量 **341 个 JavaScript 测试全部通过**。

## 行为核对

| 输入 | 结果 |
|---|---|
| `[[note]]\nThis is an example note.\n[[/note]]` | 输出 `<div class="wiki-note"><p>This is an example note.</p></div>`，无警告 |
| note 内 `**Formatted** text` | 正常生成 `<strong>Formatted</strong> text` |
| `before [[note]]x[[/note]] after` | 行内标签不受支持，保持字面文本并产生 `block-note` 相关警告 |
| `[[note class="x"]]\nHello\n[[/note]]` | 输出 `<div class="wiki-note x"><p>Hello</p></div>` |
| `[[code]]` 内的 `[[note]]` 文本 | 不当作 note，不产生 Notes finding |

## FIX-009：Notes 标记与段落结构（已修复）

- 原 ftml 输出 `<p><div class="wj-note">…</div></p>`，class 不同且将块级 div 非法嵌套在段落中。
- 修改 `ftml/src/tree/container.rs`：Note 的 HTML class 改为 `wiki-note`。
- 修改 `ftml/src/parsing/rule/impls/block/blocks/note.rs`：note body 使用 paragraph-aware 解析，生成 `<div class="wiki-note"><p>…</p></div>`；note 始终声明为块级元素，即使为空或只含嵌套 note，也不会被父段落 `<p>` 包裹。
- 支持 note 内多段：`First.\n\nSecond.` → 两个 `<p>`；内部 inline 格式保留。
- 行内 `[[note]]` 仍按上游兼容行为回退为字面并给出警告。
- 新增 Rust 内核回归测试 `note_renders_wiki_note_with_paragraph_children`；仅刷新了 `ftml/test/note/basic` 的 AST 与 output 快照。
- 删除 `notes/markup-difference` conformance 检查与源码扫描。
- 仍存在的宽松点：ftml 接受 `class="..."` / `style="..."` 等额外 note 属性，官方页面未说明 note 参数；插件当前不对此报警。

## 验证命令

```powershell
node --test --test-isolation=none
```

当前全量 341 项测试通过，包含官方 note 示例、内部格式、行内回退、额外属性、代码隔离以及前十七章回归。
