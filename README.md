# Wikidot syntax for DeepSeek Harness

这个 Host 插件把 [ftml](https://github.com/scpwiki/ftml) 的解析与渲染能力提供给 DSH 中的 Agent。插件包名为 `@local/dsh-wikidot-syntax`，在 Plugins 页面显示为“Wikidot 语法 / Wikidot syntax”。

产品目标是让 AI 能**理解和使用 Wikidot 语法、读写 Wikitext 文本**：ftml 是可复用的语法解析资源，不是要另做一套“插件版 ftml”。工作按四类分工推进：ftml 代码侧修复、DSH 插件/helper 适配层修复、插件侧额外规则补齐最后缺口、把修复后的 ftml 能力与结果投影回插件参考/检查/工作流。

## 快速使用

1. 在 Wikidot 页面点击编辑或查看源码，复制**原始 Wikidot 源码**（不是浏览器渲染后的 HTML），粘贴到 DSH 聊天框，或保存为 `.txt` 发送。
2. 直接告诉 AI 要做什么：语法速查、解释某段代码、翻译、改写、插入/删除内容，或只做语法检查。
3. AI 会按需调用三个工具：
   - `wikidot_syntax_reference`：查询指定章节的正确写法；
   - `wikidot_quick_rules`：先过一遍六条高频预检规则；
   - `wikidot_render`：渲染/检查 Wikitext 并返回 warnings、conformance 和可选 AST。
4. 让 AI 把修改结果以 Wikidot 源码输出（聊天代码块或 `.txt`），复制回 Wikidot 页面预览/保存即可。建议在沙盒或预览中确认后再保存；插件不会登录、编辑或发布网页。

常见提示词：

```text
先检查下面 Wikidot 源码的语法，再把正文翻译成中文。
只翻译人类可读文本，保留所有 Wikidot 标记、链接目标、标签、变量、代码和数学公式。
输出完整的 Wikidot 源码，并用 wikidot_render 验证。
```

插件只处理**语法和文本**：不会改写作者文风/临床腔/翻译风格，也不会抓取真实站点数据、操作页面或执行权限动作。需要实际 include、附件、Flickr、用户、tags 等数据时，通过 `wikidot_render` 的可选参数（`includes`、`imageSources`、`tags`、`userAvatars`、`pageTitles`）由调用方提供，或保留边界提示。

## 工具

### `wikidot_render`

解析并渲染一段 Wikidot 源码，返回：

- `html`：ftml 的 HTML 渲染结果；
- `warnings`：ftml 解析期间记录的问题。每项含 `token`、`rule`、`span`、`kind`、由 span 投影得到的 1-based `line`/`column`（列按 Unicode 码点计数，指向预处理后的文本），以及失败驱动的 `reanchor` 提示（`id`、`hint`，规则名可映射时附 `referenceChapter`）。畸形构造通常回退为原文并继续解析，不会让工具因语法错误崩溃；
- `conformance`：按已核对官方文档补充的一致性检查结果。ftml 比 Wikidot 更宽松、额外或未完整复现时，这里会标出 `warnings` 没有覆盖的问题；覆盖范围与每个 finding 的说明、后续整合建议见 [阶段收尾](docs/phase-wrap-up.md)；
- `ast`：仅当 `includeAst: true` 时返回的 ftml 语法树。

参数：

- `wikitext`（必填，字符串）：要检查的 Wikidot 源码；
- `includeAst`（可选，布尔值，默认 `false`）：是否附带完整 AST。
- `tags`（可选，字符串数组）：供 `[[iftags]]` 求值的页面标签；省略时使用空标签集并输出 `iftags/page-tags-unavailable` 提示，显式传入（包括 `[]`）时按所给标签求值。
- `pageTitles`（可选，对象 `页面引用 → 标题字符串`）：为 `[[[some page|]]]` 这类空标签内部链接补齐目标页面标题；key 可为 `some-page`、`site/some-page` 或 `site:some-page`。缺省时保留 ftml 的 TODO 占位并报告 `links/empty-link-label-title-unavailable`。
- `includes`（可选，对象 `页面引用 → 页面源码字符串`）：非空时由 native helper 用 ftml 的 include 展开器展开匹配的 `[[include page]]`，替换 `|key=value` 参数到 `{$key}`；key 支持 `page`、`site:page`、`site/page`、`:site:page`。缺失页面保持字面并 warning；未提供该参数时维持字面回退和 `include/not-resolved` 提示。
- `userAvatars`（可选，对象 `用户名或 slug → 头像 URL`）：仅替换 `[[*user ...]]` avatarhover 中的 base64 占位图 `src`；键与用户名按小写、空格→连字符规范化。未匹配用户保留占位图；不做真实用户/头像查询。
- `imageSources`（可选，对象 `特殊图像源 → 具体图片 URL`）：解析 `:first` / `flickr:<id>`；例如 `{":first":"first.jpg","flickr:83001279":"https://live.staticflickr.com/...jpg"}`。命中时同步替换 AST 图像源与 HTML `src`（含 FIX-008 的 resized placeholder）；未映射 token 保留占位并报告 `images/special-sources-not-resolved`。
- `htmlBlocks`（可选，`"placeholder"` 默认 / `"sandbox"`）：`"sandbox"` 把每个 HTML/raw embed block 的 AST 原文放入 `<iframe sandbox="allow-scripts" referrerpolicy="no-referrer" srcdoc="…">` 本地预览（opaque origin、无 allow-same-origin），finding 变为 `html-blocks/sandboxed-preview`；默认保留 `example.com` placeholder 与 `iframe-placeholder`。sandbox 不是 Wikidot per-block hosting，网络/相对路径/forms/popups/站点脚本仍可能不同。

示例：

```json
{
  "wikitext": "//**italic and bold**//",
  "includeAst": true
}
```

工具按 ftml 的 page 模式、Wikidot 布局执行 `preprocess → tokenize → parse → HtmlRender`，并启用用户 ID 隔离（输出中的用户 `id` 带 `u-` 前缀）。`conformance` 检查以 AST 为主，并辅以受保护区域之外的源码扫描。只有整行形如 `>>...<<` 且该行没有其他尖括号时，入口才会插入不可见注释以兼容嵌套引用冲突；发生这种调整时结果带 `sourceAdjusted: true`，警告偏移量指向调整后的源码。Raw 区间 `@@...@@` 中的排版标记会在预处理期间被等长保护并在输出前还原。Universal Escaping `@<...>@` 会先按 HTML 实体解码再作为字面文本输出；含这种转义的调用带 `entityEscapesDecoded: true`。

### `wikidot_syntax_reference`

在编写或审查 Wikidot 源码之前，查询已经完成官网核对的写法规则：

- `chapter`（必填，字符串）：目前接受 `inline-formatting`、`text-size`、`paragraphs-and-newline`、`typography`、`literal-text`、`universal-escaping`、`comments`、`headings`、`table-of-contents`、`horizontal-rules`、`lists`、`definition-lists`、`block-quotes`、`collapsible-blocks`、`foldable-list`、`links`、`images`、`notes`、`html-blocks`、`code-blocks`、`tables`、`block-formatting-elements`、`math`、`footnotes`、`bibliography`、`date`、`include`、`embedding`、`embedding-code`、`iftags`、`attachment`、`users`、`social-bookmarking`、`buttons`、`tag-buttons`、`layout`；
- 返回官方来源、语法示例，以及 ftml 与 Wikidot 旧 HTML 的已知渲染差异。

这个工具只提供**已经核对过**的章节，不会把尚未验证的语法当作官方规则给出。
先用它确定写法，再用 `wikidot_render` 验证具体片段。

### `wikidot_quick_rules`

返回 Skill 软约束层使用的 **6 条高频作者预检规则**（块闭合/独立行、表格 `||`、列表 `*`/`#`、引用 `> `、代码内容字面、先查参考并渲染验证）。规则只用于开工前预检，不是完整语法规范；每条规则附可查询的 `referenceChapters`，权威细节仍来自 `wikidot_syntax_reference` 与 ftml 校验。该工具无参数。

## 构建与测试

本包运行时不依赖 npm 包；`bin/wikidot-ftml.exe` 是链接本工作区 `ftml` 源码构建的原生辅助程序。当前只在 Windows x86_64 上构建并验证。插件的主要源码不依赖 Rust 工具链，安装时直接使用随包提供的二进制。

仓库已包含 Windows 可执行 helper；运行插件不需要 Rust 工具链。若要重新从源码构建助手，需要可用的稳定版 Rust，以及本插件所依赖的本地 ftml 源码。当前构建布局要求 `ftml` 作为插件目录的三级上级同级仓库存在（即本工作区的 `ftml` 目录），并有本地修复补丁；`docs/ftml-fixes.patch` 是该冻结核补丁的副本。

在当前工作区的插件目录执行：

```powershell
pwsh -NoProfile -File .\scripts\build-native.ps1
```

如果系统没有 `cargo`，当前工作区脚本会自动使用工作区 `.tools/cargo` 下的便携工具链。测试使用 Node 内置测试运行器：

```powershell
node --test --test-isolation=none
```

## 许可

本插件以 **GNU Affero General Public License v3.0 或更高版本（AGPL-3.0-or-later）** 授权。完整许可文本见 [LICENSE.md](LICENSE.md)。原生辅助程序链接 [ftml](https://github.com/scpwiki/ftml)（同样采用 AGPL-3.0-or-later），对应的本地冻结修复补丁保存在 [docs/ftml-fixes.patch](docs/ftml-fixes.patch)。
