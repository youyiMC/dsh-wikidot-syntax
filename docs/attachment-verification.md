# Attached files 核对记录

- **官方页面**：<https://www.wikidot.com/doc-wiki-syntax:attachment>
- **核对日期**：2026-12-23
- **插件工具**：`wikidot_render`、`wikidot_syntax_reference`（`chapter: "attachment"`）
- **ftml 版本**：1.42.1 基线（提交 `3ea7d6d`）+ 本地修复补丁（含 `FIX-023`）

## 结论

官方 `[[file filename | custom-text]]` 与 `[[file /another-page/filename | custom-text]]` 语法已核对。
原 ftml 未实现该 file block；`FIX-023` 已支持解析并生成确定性附件链接。全量 **341 个 JavaScript 测试全部通过**。

## 官方规则

- `[[file filename | custom-text]]`：链接到当前页面附件；`custom-text` 替换显示的文件名。
- `[[file /another-page/filename | custom-text]]`：链接到其他页面的附件。
- 附件必须先用页面 files/upload UI 上传；file 语法不负责创建附件。
- 文件名开头的 `/` 只应用于默认（start）页或明确的跨页路径。

## FIX-023：file block 解析与附件链接

- 新增 `ftml/src/parsing/rule/impls/block/blocks/file.rs`：新增 `BLOCK_FILE`（accepts `file`），解析头部 `filename | custom-text`（无 pipe 时显示文件名），通过已有的 `FileSource` 区分当前页/跨页/外链。
- 生成与 ftml `Handle::get_file_link` 相同的确定性 URL 约定：`https://{site}.wjfiles.com/local--files/{page}/{file}`；输出 `Element::Link`（direct）并带自定义或默认 label。
- 当前页示例 `[[file example.pdf | Download the file]]` 与跨页 `/another-page/filename.pdf` 均可解析，无 warning；多个 file 独立生成链接；代码块内 file-like 文本仍为字面。
- 插件删除 `attachment/file-links-not-supported` conformance 与 `countFileLinks` 源码扫描。
- 新增 Rust 内核测试 `file_block_renders_current_and_cross_page_attachment_links`；插件 attachment 测试更新为确定性 URL、标签、无标签、多个与代码隔离。

## 仍待运行时处理

- ftml/本插件仍不查询附件是否存在、上传元数据、页面归属或下载权限；生成的链接只是按 URL 约定构造，不保证目标文件可下载。真实附件可用性需站点附件 API/运行时确认。
- 外部 URL 形式也按 `FileSource::Url` 保留，不进行可达性检查。

## 验证命令

```powershell
node --test --test-isolation=none
```

当前全量 341 项测试通过，包含 FIX-023 当前页/跨页/前导斜杠/无标签/多个/代码隔离、参考说明及前三十章回归。
