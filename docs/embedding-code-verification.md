# Embedding code from other sites 核对记录

- **官方页面**：<https://www.wikidot.com/doc-wiki-syntax:embedding-code>
- **核对日期**：2026-12-23
- **覆盖子项**：Embedding code、embed tag、Iframe element
- **插件工具**：`wikidot_render`、`wikidot_syntax_reference`（`chapter: "embedding-code"`）
- **ftml 版本**：1.42.1 基线（提交 `3ea7d6d`）+ 本地修复补丁（含 `FIX-016`、`FIX-030`）；适配层 `FIX-015` / `FIX-026` sandbox 预览

## 结论

官方 `[[iframe url attributes]]` 的合法形式可用；官方 `[[embed]]...[[/embed]]` 原始 HTML 封装已由 `FIX-030` 在解析器识别并保留到 AST；`FIX-015`/`FIX-026` 提供 `htmlBlocks:"sandbox"` 的本地 opaque-origin `srcdoc` 预览。
ftml 另有 undocumented 的 `[[embed youtube video="..."]]` / `[[embed vimeo video="..."]]` 形式。全量 **341 个 JavaScript 测试全部通过**。

## [[embed]] tag

- 官方 `[[embed]]` 块用于包裹第三方站点生成的 HTML/script，例如 del.icio.us tag cloud 的 `<script>`。
- **FIX-030（已修复）**：修改 `ftml/src/parsing/rule/impls/block/blocks/embed.rs`，无参数且 head 立即闭合的 `[[embed]]...[[/embed]]` 走 raw embed 分支：body 以 `Element::Html` / `contents` 保留并调用 `push_html_block`。
- 解析 AST 现在是 `element: "html"`，`contents` 包含原始 `<script>`/HTML，无解析警告；默认 HTML renderer 仍只输出占位 iframe（`src="https://example.com/"`），不执行脚本。插件因此保留 `[html-blocks/iframe-placeholder]` 提示，而不再报告 `[embedding-code/raw-embed-not-supported]`。
- **FIX-015（本地 sandbox 预览）**：传入 `htmlBlocks:"sandbox"` 时，插件用 AST `html.contents` 生成 `<iframe sandbox="allow-scripts" referrerpolicy="no-referrer" srcdoc="…"></iframe>`，raw embed 的脚本只在 opaque-origin sandbox 内运行，无 allow-same-origin；conformance 变为 `html-blocks/sandboxed-preview`。默认 placeholder 及旧 finding 不变。该模式不提供 Wikidot 站点 hosting，相对 URL/网络/provider 支持与站点权限策略仍可能不同。
- 新增 Rust 内核测试 `raw_embed_block_parses_into_html_element`；`[[embed youtube ...]]`/`[[embed vimeo ...]]` undocumented provider 形式仍保持原路径。
- ftml 的 undocumented 形式 `[[embed youtube video="dQw4w9WgXcQ"]]` 生成 `<div class="wj-embed"><iframe ...youtube.com/embed/...>`；`[[embed vimeo video="76979871"]]` 生成 Vimeo iframe。该形式不是官方页面的 raw embed 语法，文档中已明确标注。

## [[iframe]] element

- 官方语法 `[[iframe url-source attributes]]` 被 ftml 正确解析为 `<iframe src="..." ...></iframe>`。
- 合法示例 `frameborder="0" align="left" height="300px" width="100%" scrolling="no" class="x" style="border:0;"` 全部保留；ftml 还自动加上 `crossorigin`。
- 官方允许属性：`frameborder` (0/1)、`align` (left/right/top/bottom/middle)、`height` (px/%)、`width` (px/%)、`scrolling` (yes/no)、`class`、`style`。
- **FIX-016（已修复）**：修改 `ftml/src/parsing/rule/impls/block/blocks/iframe.rs`，按官方允许列表校验属性与值：
  - `frameborder="2"`、`align="center"`、`scrolling="maybe"`、非数字/百分比的 height/width 等会被拒绝；
  - `title` 等额外未知属性会被拒绝；
  - `onclick` 等事件处理器不再仅被过滤，而是与未知属性一样触发 `BlockMalformedArguments` 回退；
  - 被拒绝的 block 保持字面文本并产生解析警告；不再使用 `embedding-code/invalid-iframe-attribute` conformance 检查。
  - 保留 ftml 的安全 `id` 扩展并施加 `u-` 前缀（如 `id="frame"` → `id="u-frame"`）。
- 新增 Rust 内核回归测试 `iframe_rejects_undocumented_attributes_and_invalid_values`。
- URL 缺失、属性值未加引号（例如 `width=400`）会回退为字面文本并产生警告。
- iframe 加载远端页面与脚本执行是浏览器/运行时行为，本轮仅验证生成的 iframe 标记，未做远程内容加载测试。

## 验证命令

```powershell
node --test --test-isolation=none
```

当前全量 341 项测试通过，包含 FIX-030 raw embed 解析与渲染占位、youtube/vimeo undocumented 形式、FIX-016 合法/非法 iframe 属性与事件处理器拒绝、缺 URL/未加引号回退以及前二十九章回归。
