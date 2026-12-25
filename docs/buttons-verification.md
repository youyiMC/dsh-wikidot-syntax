# Standalone buttons for page options 核对记录

- **官方页面**：<https://www.wikidot.com/doc-wiki-syntax:buttons>
- **核对日期**：2026-12-23
- **插件工具**：`wikidot_render`、`wikidot_syntax_reference`（`chapter: "buttons"`）
- **ftml 版本**：1.42.1 基线（提交 `3ea7d6d`）+ 本地修复补丁（含 `FIX-021`）

## 结论

已核对 `[[button type options]]` 的官方类型、属性及示例。`FIX-021` 已实现 17 种类型的 Wikidot 风格 anchor 输出与默认 label/handler；页面操作本身仍由站点运行时 JS/权限实现。全量 **341 个 JavaScript 测试全部通过**。

## 官方规则

- 语法：`[[button type options]]`。
- 17 种类型：`edit`, `edit-append`, `edit-sections`, `history`, `print`, `files`, `tags`, `source`, `backlinks`, `talk`, `delete`, `rename`, `site-tools`, `edit-meta`, `watchers`, `parent`, `lock-page`。
- 可选属性：`text`（替代显示文字）、`class`（A 元素的 class）、`style`（CSS 样式）。
- 官方示例给出 `[[button source style="background-image: ...; color: #444"]]` 与 `[[button print style="...document-print.png..."]]`，放在居中对齐块中；按钮渲染为可点击的 view source / print 操作。

## FIX-021：standalone button 解析与 anchor 生成

- 新增 `ftml/src/parsing/rule/impls/block/blocks/button.rs` 与 `BLOCK_BUTTON`（`BLOCK_RULES` 长度 68）；`ContainerType` 新增 `Anchor` 变体，使 button 可生成真实 `<a>` 容器。
- 17 种官方类型均映射到默认标签和 Wikidot listener handler：edit→editClick、edit-append→append、edit-sections→toggleEditSections、history→historyClick、print→printClick、files→filesClick、tags→editTags、source→viewSourceClick、backlinks→backlinksClick、talk→`window.location.href='/talk:'+WIKIREQUEST.info.pageUnixName`、delete→deletePage、rename→renamePage、site-tools→siteTools、edit-meta→editMetaClick、watchers→watchersClick、parent→parentClick、lock-page→blockClick。
- 输出 `<a class="wiki-standalone-button" href="javascript:;" onclick="WIKIDOT.page.listeners.<handler>(event)">label</a>`；`text` 替换 label，`class` 追加到 base class，`style` 原样输出到 anchor。实现在官方 live 页面 HTML 与 Wikidot listener bundle 中核对过 handler 名称。
- 支持行内、多块、属性带空格的 quoted value；未知类型/缺失类型保持字面并产生 `block-button` 的 malformed/missing-arguments warning。
- `[[button set-tags ...]]` 仍属于 FIX-022 tag-update buttons：目前会先匹配 button block 并因未知 type 给 `block-button` warning，同时插件继续报告 `tag-buttons/not-supported`。
- 插件删除 `buttons/not-supported` conformance 与 `countButtonBlocks` 扫描；更新按钮测试、参考指南与本记录。
- 新增 Rust 测试 `button_block_renders_documented_types_attributes_and_handlers`（source/custom text/class/style、17 类型、talk、缺失/未知类型）。

## 仍待运行时

- onclick 依赖 Wikidot 的 `WIKIDOT.page.listeners` JavaScript（本 parser 只输出 handler 标记，不内嵌站点 JS 或 action 实现）。
- 编辑、删除、重命名、标签、权限等实际动作依赖当前用户登录/权限/会话/站点路由；页面需在 Wikidot 运行时中执行按钮，不代表本地渲染即可完成操作。
- 样式中的 background image、外部 CSS 等由调用方自行保证可访问性。

## 验证命令

```powershell
node --test --test-isolation=none
```

当前全量 341 项测试通过，包含 FIX-021 17 种类型、text/class/style、未知/缺失、行内、多块、代码块隔离、参考说明以及前面三十二章回归。
