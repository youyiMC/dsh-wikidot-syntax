# Include other pages 核对记录

- **官方页面**：<https://www.wikidot.com/doc-wiki-syntax:include>
- **核对日期**：2026-12-23
- **插件工具**：`wikidot_render`、`wikidot_syntax_reference`（`chapter: "include"`）
- **ftml 版本**：1.42.1 基线（提交 `3ea7d6d`）+ 本地修复补丁；native helper 适配层 `FIX-024`（includes 映射）

## 结论

已核对官方 Include 的语法、站点前缀、多行参数、变量名和附件路径建议。
ftml 自带 include 展开器；`FIX-024` 让 native helper 接受调用方提供的 `includes` 映射并展开页面内容。全量 **341 个 JavaScript 测试全部通过**。

## 官方规则

- `[[include pagename]]` 或 `[[include :sitename:pagename]]`；标签应以换行开始/结束。
- 官方称 `[[include]]` 在代码块内仍会被解析；前置一个空格可阻止。跨站 include 称为 CSI，sitename 可为子域名或自定义域名。
- 参数语法为多行 `|var1=value1` 等；被包含源码中用 `{$var1}`、`{$number_books}`、`{$title}`、`{$variable_name}`、`{$variableName}` 等占位。
- include 等同插入源码；被包含页的图片/附件建议使用 `[[image included-page/filename.jpg]]` 形式。

## FIX-024：includes 映射驱动的页面展开

- `native/src/main.rs` 的 Request 新增 `includes: HashMap<String, String>`（默认空）；`wikidot_render` 输入 schema 新增同名对象参数并校验 value 必须为字符串。
- `includes` 非空时，helper 用 `MapIncluder` 调用 `ftml::include`，再 preprocess/tokenize/parse；页面 key 支持 `pagename`、`site:pagename`、`site/pagename`、`:site:pagename`。
- `[[include pagename]]` 可展开为页面内容；多行 `|var1=value1` 参数可替换 `{$var1}`；`:www:pagename` 可按 `www:pagename` 查找。
- 缺失的 include 页面保持可见字面 `[[include ...]]` 并产生 `invalid-include` warning；`includes` 为空/省略时维持原有字面回退，插件继续报告 `[include/not-resolved]`。
- 非空 `includes` 传参时 suppress `include/not-resolved` conformance（缺失项由 warning 报告）。
- 新增 Node 测试 `FIX-024: includes map expands page content, parameters, variables, and site-qualified keys`，覆盖页面内容、参数/变量、站点限定、缺失页及非法参数。
- 不进行递归展开、站点网络抓取、权限/缓存/模板作用域校验；调用方负责提供实际页面内容，真实站点运行时仍需负责访问控制、递归/循环保护与缓存。

## 验证命令

```powershell
node --test --test-isolation=none
```

当前全量 341 项测试通过，包含 FIX-024 include 展开/参数/变量/站点限定/缺失页、默认字面回退与 finding、非法参数及前二十九章回归。
