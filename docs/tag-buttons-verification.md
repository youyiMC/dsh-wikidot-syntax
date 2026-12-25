# Button for tag update 核对记录

- **官方页面**：<https://www.wikidot.com/doc-wiki-syntax:tag-buttons>
- **核对日期**：2026-12-23
- **插件工具**：`wikidot_render`、`wikidot_syntax_reference`（`chapter: "tag-buttons"`）
- **ftml 版本**：1.42.1 基线（提交 `3ea7d6d`）+ 本地修复补丁（含 `FIX-022`）

## 结论

已核对 `[[button set-tags <alterations> text="..."]]` 的官方操作、示例与页面行为说明。
`FIX-022` 已实现 tag-update button 的 anchor 标记、tag alterations 顺序与 Wikidot listener 调用；真正的标签提交/重载仍属运行时。全量 **341 个 JavaScript 测试全部通过**。

## 官方规则与示例

- `+tag`：添加 tag（若不存在）；`-tag`：移除存在的 tag。
- `-*`：移除所有可见 tags（不以 `_` 开头的）；`-_*`：移除所有隐藏 tags（以 `_` 开头）。
- 同一 block 可以混用多个操作；官方说明 **任何移除先于添加执行**。
- 点击后仅在用户有编辑页面权限时执行标签修改，并重载页面（若页面有 iftags 则很有用）。
- `class`/`style` 像 standalone buttons 一样可用。

官方 5 条示例：

1. `[[button set-tags +tag1 -tag2 text="Change tags"]]`
2. `[[button set-tags +favorite +_book -_movie text="Change tags"]]`
3. `[[button set-tags +favorite -* text="Change tags"]]`
4. `[[button set-tags -* -_* text="Change tags"]]`
5. `[[button set-tags -* +favorite +_book text="Change tags"]]`

## FIX-022：tag-update button 解析与 anchor

- 扩展 `ftml/src/parsing/rule/impls/block/blocks/button.rs`：`set-tags` 形式输出 `<a class="wiki-standalone-button" href="javascript:;" onclick="WIKIDOT.page.listeners.updateTagsByButton(event, &#39;+tag1 -tag2&#39;)">label</a>`。
- 解析一个或多个 `+tag`/`-tag`/`-*`/`-_*` alterations，并按原始顺序传到 listener；官方说明实际执行时由 listener 保证“移除先于添加”。
- `text` 必填；`class`/`style` 与普通 standalone buttons 一致；`progress_text`/`success_text`（及 hyphen 别名 `progress-text`/`success-text`）转为 `data-progress-text`/`data-success-text` 属性，供 `updateTagsByButton` 的 progress/success 提示使用。
- 缺失 text/alterations 或 alteration 不以 `+`/`-` 开头时保持字面并给 `block-button` warning；未知 token/非法字符同样回退。
- 支持行内、多块、带 wildcard 的示例；代码块内仍保持字面。
- 插件删除 `tag-buttons/not-supported` conformance 与 `countTagUpdateButtons` 扫描；测试/参考指南/本记录更新。
- Rust 测试 `button_block_renders_documented_types_attributes_and_handlers` 已覆盖 set-tags 五类组合、progress/success、wildcard 与缺失/非法回退。

## 仍待运行时

- onclick 仅生成调用标记；实际需要 Wikidot `WIKIDOT.page.listeners.updateTagsByButton` JS、当前用户编辑权限、读取当前 tags、提交变更与页面 reload。
- parser/插件不执行标签提交、不做权限检查、不保证站点可用性；恶意/越权的 tag alterations 仍需运行时权限与服务端校验。

## 验证命令

```powershell
node --test --test-isolation=none
```

当前全量 341 项测试通过，包含五个官方示例、class/style、行内、多个块、按钮分类区分、代码块隔离、参考说明及前面三十三章回归。
