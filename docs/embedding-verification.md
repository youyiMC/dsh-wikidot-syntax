# Embedding media 核对记录

- **官方页面**：<https://www.wikidot.com/doc-wiki-syntax:embedding>
- **核对日期**：2026-12-23
- **覆盖子项**：Embedding media、Video、Audio
- **插件工具**：`wikidot_render`、`wikidot_syntax_reference`（`chapter: "embedding"`）
- **ftml 版本**：1.42.1 基线（提交 `3ea7d6d`）+ 本地修复补丁（含 `FIX-017`）；适配层 `FIX-015`/`FIX-026` sandbox 预览

## 结论

官方 Video 子项的 `[[embedvideo]]...[[/embedvideo]]` 与 Audio 子项的 `[[embedaudio]]...[[/embedaudio]]` 语法、提供者示例已核对。
原 ftml 没有实现这两个嵌入块；`FIX-017` 已支持解析并将原始 embed HTML 保留进 AST；`FIX-015`/`FIX-026` 提供 `htmlBlocks:"sandbox"` 的本地 `srcdoc` 预览。全量 **341 个 JavaScript 测试全部通过**。

## 官方规则 / 示例来源

- Video：把视频站点生成的 embed HTML 放进 `[[embedvideo]]` … `[[/embedvideo]]`；页面列出 Google Video、YouTube 示例，使用 `<embed ...>`（旧式 Flash 播放器 URL）。
- Audio：把音频宿主生成的 embed HTML 放进 `[[embedaudio]]` … `[[/embedaudio]]`；页面列出 Odeo.com 示例与 Flash audio player HTML，并可带 `<br />`/provider link。
- 这些提供者、URL 和 Flash 播放器都是旧技术；官方页面本身未给出当前可用的现代嵌入方式。本轮没有播放/验证真实音视频。

## FIX-017：媒体嵌入块解析

- 修改 `ftml/src/parsing/rule/impls/block/blocks/embed.rs`：扩展 `BLOCK_EMBED.accepts_names` 识别 `embedvideo` / `embedaudio`；无参数或立即闭合 head 时走 raw-media 分支，把 body 原样保存为 `Element::Html.contents` 并调用 `push_html_block`。
- 对 `embedvideo` / `embedaudio` 的原始 `<embed ...>`、`<br>` 等 HTML 不再转义成字面标签，也不再报 `no-such-block`；AST 为 `element: "html"`，`contents` 保留提供者示例。
- 默认 HTML renderer 输出 `https://example.com/` 占位 iframe，插件报告 `[html-blocks/iframe-placeholder]`；传 `htmlBlocks:"sandbox"` 时返回 opaque-origin `sandbox="allow-scripts"` + `srcdoc` 预览（finding 变为 `sandboxed-preview`），脚本只在浏览器显示该 HTML 时的 sandbox 内运行，不在 parser/tool 进程执行；Flash/provider 端是否可播放仍取决于浏览器/网络/站点策略。
- 解析宽松度与上游一致：空块、行内写法也可进入 html 解析路径；`[[code]]` 内媒体标签仍仅为代码字面。
- 原有 undocumented `[[embed youtube ...]]` / `[[embed vimeo ...]]` 路径保持不变，不改为官方 raw block。
- 新增/扩展 Rust 内核测试 `raw_embed_block_parses_into_html_element`，同时覆盖 embedvideo、embedaudio；插件删除 `embedding/embeds-not-supported` conformance，更新 `embedding` 测试/参考指南。
- 插件 embedding 测试覆盖：video/audio 的 AST contents、占位 HTML、两次占位 finding、空/行内形式和代码块隔离。

## 仍待运行时处理

- 真实媒体播放、第三方 Flash/`<embed>` 的安全执行、每块 URL、CSP/sandbox 权限仍是站点运行时范围；不能用旧 Flash 端点直接假定现代浏览器可播放。
- 若要安全渲染，应基于 `html-blocks` 集成对原始 contents 做 allowlist/清洗并提供 hosted document；当前语法检查器只保留 AST contents 并透明提示占位。

## 验证命令

```powershell
node --test --test-isolation=none
```

当前全量 341 项测试通过，包含 FIX-017 video/audio 解析与占位、空/行内形式、代码块隔离、参考说明内容以及前面二十六章回归。
