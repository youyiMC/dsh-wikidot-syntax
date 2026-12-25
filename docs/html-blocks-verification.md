# HTML Blocks 核对记录

- **官方页面**：<https://www.wikidot.com/doc-wiki-syntax:html-blocks>
- **核对日期**：2026-12-23
- **插件工具**：`wikidot_render`、`wikidot_syntax_reference`（`chapter: "html-blocks"`）
- **ftml 版本**：1.42.1 基线（提交 `3ea7d6d`）+ 本地适配（`FIX-026` sandbox 预览）

## 结论

`[[html]] ... [[/html]]` 的原始内容在 ftml AST 中完整保留，块内 wiki 语法不处理。
默认渲染仍是占位符；`FIX-026` 新增 `htmlBlocks:"sandbox"` 可选本地预览，将原始 HTML 放入 opaque-origin `srcdoc` iframe。全量 **341 个 JavaScript 测试全部通过**。

## 行为核对

| 输入 | 结果 |
|---|---|
| 官方 `[[html]]` 内 `<h1>`、`<p>`、`<img>` 示例 | HTML 输出 `<iframe src="https://example.com/" crossorigin></iframe>`；AST `element: "html"`，`contents` 为完整原始 HTML |
| 块内 `**not bold** [[[link]]] + heading` | AST 中保持字面字符串，不解析 Markdown/Wikidot 标记 |
| 带 `style="..."` 的 wrapper `<div>` | 原始样式与结构保留在 AST contents |
| `<script>alert(1)</script>` | 脚本原文保留在 AST，但占位 iframe 不输出脚本内容 |
| 两个 HTML blocks | 每个输出同一占位 iframe，conformance `occurrences: 2` |
| 行内使用、额外 `class` 属性 | ftml 宽松接受并保留属性；官方要求标签独立成行 |

## ftml 与官方差异

- 官方每个 HTML block 由独立 URL 的 iframe 显示（页面实际为
  `<iframe src="/.../html/<hash>" allowtransparency="true" frameborder="0" class="html-block-iframe">`）。
- ftml 固定输出 `<iframe src="https://example.com/" crossorigin></iframe>`，没有真实 per-block URL，
  也没有 class `html-block-iframe`，iframe 内容为空。
- 插件对每个 AST `html` 节点产生 `[html-blocks/iframe-placeholder]` finding，明确告知渲染内容缺失；
  原始 HTML 可从 AST 的 `data.contents` 获取。
- 官方说明不能直接给隐式 `html`/`body` 设样式；建议用带 style 的 `div` 包裹。ftml 只保留原文，
  不做顶层样式注入。

## FIX-026：`htmlBlocks:"sandbox"` 本地预览

- 新增 `lib/html-blocks.js`；默认 `htmlBlocks:"placeholder"` 保持 ftml 的 `<iframe src="https://example.com/" crossorigin></iframe>` 与 `html-blocks/iframe-placeholder` finding。
- 显式设置 `htmlBlocks:"sandbox"` 时，按 AST `html.contents` 顺序替换返回 HTML 中的占位 iframe 为 `<iframe sandbox="allow-scripts" referrerpolicy="no-referrer" srcdoc="…转义后的原始 HTML…"></iframe>`。
- raw contents 在 `srcdoc` 属性中做 HTML 实体转义（`<`、`>`、`"`、`&`），浏览器解析属性后恢复原始文档；脚本只在 opaque origin sandbox 内运行，**不给予 allow-same-origin**，不能访问外层 DSH 页面。
- 该模式是本地预览，不是 Wikidot per-block hosting：相对 URL、站点 CSS/JS、popups/downloads/forms、部分 provider 脚本可能不同或被 sandbox 阻止；仍可能依赖浏览器策略/网络。
- sandbox 模式下 conformance 规则由 `iframe-placeholder` 切换为 `html-blocks/sandboxed-preview`；未设置或 `placeholder` 时保持旧行为。非法 `htmlBlocks` 值拒绝。
- HTML blocks 测试新增 sandbox 输出、实体转义、finding 切换、warning 为空与非法参数断言。

## 验证命令

```powershell
node --test --test-isolation=none
```

当前全量 341 项测试通过，覆盖官方块示例、原始内容保留、wiki 语法字面、style/div、script、多个块、
行内/属性宽松行为、默认 iframe finding、FIX-026 sandbox srcdoc/转义/finding 以及前十八章回归。
