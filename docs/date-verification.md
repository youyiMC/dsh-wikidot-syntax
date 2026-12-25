# Date: How Long Ago? 核对记录

- **官方页面**：<https://www.wikidot.com/doc-wiki-syntax:date>
- **核对日期**：2026-12-23
- **覆盖子项**：Date: How Long Ago?、How it works、Code Wizard、Examples
- **插件工具**：`wikidot_render`、`wikidot_syntax_reference`（`chapter: "date"`）
- **ftml 版本**：1.42.1 基线（提交 `3ea7d6d`）+ 本地修复补丁（含 `FIX-014`）

## 结论

`[[date timestamp]]`、`format="..."|agohover`、`%O`、标题中的 date 内联使用和 malformed timestamp 回退均已核对。
全量 **341 个 JavaScript 测试全部通过**。

## How it works / Examples

- `[[date 1216153821 format="%d. %m. %Y|agohover"]]` 输出 `class="odate time_1216153821 format_..."` 的 span，文本为 `15. 07. 2008`，style 含 `cursor: help`。
- AST `element: "date"`，含 `format: "%d. %m. %Y"`、`hover: true`、解析后的日期值。
- `+++ Minutes from [[date 1234567890 format="%e %B|agohover"]]` 在标题中正常插入日期 `13 February`。
- `[[date 681746400 format="James is %O young"]]` 会生成相对天数文本（当前环境示例 `12,919 days ago`，随当前时间变化）。
- 无效 `[[date abc]]` 和缺少 timestamp 的 `[[date]]` 保持字面文本并产生 `block-date` 解析警告。
- `format` 内容会被 HTML 转义，不能借此注入 HTML。

## FIX-014：默认日期格式修复

- 原 ftml 在无 `format` 时输出 locale 短日期时间，例如 `7/15/2008, 8:30:21 PM`；与官方示例 `15 Jul 2008 20:30` 不同。
- 修改 `ftml/src/render/html/element/date.rs`：在 `Layout::Wikidot` 且未指定 format 时，使用官方示例风格 `%d %b %Y %H:%M` 格式化，但仍不向 class 添加 `format_`；显式 format 与错误回退逻辑保持不变。
- 现在 `[[date 1216153821]]` → `15 Jul 2008 20:30`，`[[date 681746400]]` → `09 Aug 1991 14:00`。
- 新增 Rust 内核回归测试 `wikidot_default_date_matches_official_example_without_format_class`。
- 不再产生 `date/default-format-difference` finding。

## 剩余 ftml 差异 / 注意

- `%O` 相对年龄随当前日期变化，测试只校验其形式，不固定具体天数。
- 日期格式的本地化/时区表现可能取决于 ftml 运行时设置；建议显式 format 并验证。

## Code Wizard

官方页面的 Code Wizard 是站点交互式 JavaScript 小部件，不是 wiki 语法块；插件不重新实现该 UI。用户可在页面用它计算 Unix 时间戳，或外部计算后传入 `[[date timestamp ...]]`。本子项的页面说明已纳入参考指南，但未进行浏览器中 Wizard 控件交互测试。

## 验证命令

```powershell
node --test --test-isolation=none
```

当前全量 341 项测试通过，包含显式格式、FIX-014 默认格式、标题内使用、相对 `%O`、警告回退以及前二十九章回归。
