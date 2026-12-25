# Links 核对记录

- **官方页面**：<https://www.wikidot.com/doc-wiki-syntax:links>
- **核对日期**：2026-12-23
- **覆盖子项**：Links、Internal links、URLs、Anchors、Emails、InterWiki、Magic URIs、Hash Magic URIs
- **插件工具**：`wikidot_render`、`wikidot_syntax_reference`（`chapter: "links"`）
- **ftml 版本**：1.42.1 基线（提交 `3ea7d6d`）+ 本地补丁 `FIX-001`、`FIX-002`、`FIX-003`、`FIX-004`、`FIX-005`

## 结论

已核对并记录官方 Links 页面全部子项。可正常解析的形式通过测试；InterWiki 官方单括号由 `FIX-002` 修复，带标签邮件由 `FIX-003` 修复，空标签内部链接标题读取由适配层 `FIX-004` 通过可选 `pageTitles` 映射补齐。未提供标题映射时仍保留占位文本与 `conformance` 提示。全量 **341 个 JavaScript 测试全部通过**。

## 已验证的正常形式

### Internal links

- `[[[link-to-a-page]]]` → `<a class="active" href="/link-to-a-page">link-to-a-page</a>`
- `[[[link "TO" a; pagE]]]` → 地址规范化为 `/link-to-a-page`，显示文字保留原样（HTML 转义引号）
- `[[[category: sample page]]]` → `/category:sample-page`
- `[[[some page| custom text]]]` → 自定义标签
- `[[[doc#toc1|Section 1]]]` → `/doc#toc1` + 自定义标签
- `[[[/| Home]]]` → `/`

### URLs

三括号命名链接、`[[[*URL | 标签]]]` 新窗口链接、本地 `/category:...` 路径、裸 URL、单括号命名链接、`[*URL 标签]` 新窗口链接、`[[a href=... class=... data-x=...]]...[[/a]]`、`[# empty link]`、`[/category:... 文本]` 均通过。

### Anchors

- `[[# anchor-name]]` → `<a name="u-anchor-name"></a>`（用户 ID 隔离）
- `[#anchor-name text to display]` → `<a href="#anchor-name">text to display</a>`

### Emails / Magic URIs / Hash Magic URIs

- 普通 `support@example.com` 可生成 `<span class="wiki-email"><a href="mailto:...">...`。
- 作为 URL 一部分的 Magic URI 后缀（`#_editpage`、`/title/whatever` 等）原样保留在 `href`。
- 单独的 `#_wantedpages` 保持普通文本；它是页面运行时片段，不是解析器自行生成的链接。

### FIX-002：官方单括号 InterWiki（已修复）

- 修改 `ftml/src/parsing/rule/impls/link_single.rs`：单括号链接 URL 可以用右括号结束（无标签形式）；URL 若是已配置 InterWiki 前缀，则走 `settings.interwiki.build()` 并生成 `LinkType::Interwiki`。
- 官方示例现在直接生成链接：
  - `[wikipedia:Albert_Einstein]` → `https://wikipedia.org/wiki/Albert_Einstein`，显示 `Albert_Einstein`；
  - `[wikipedia:Albert_Einstein Albert]` → 显示 `Albert`；
  - `[wikipedia:it:Albert_Einstein Albert]` → `https://wikipedia.org/wiki/it:Albert_Einstein`，显示 `Albert`；
  - `[google:free+wiki]`、`[dictionary:wiki]` 也生成对应链接。
- 未知前缀（如 `[madeup:Albert_Einstein]`）仍保持非链接字面文本。
- 新增 Rust 回归测试 `single_bracket_official_interwiki_links`；插件的 `links` 测试更新为断言真实链接且不再报告 `official-interwiki-not-parsed`。
- 内部 `[[[!wikipedia:Albert_Einstein|Albert]]]` 形式仍可工作，但不再是官方 InterWiki 写法的唯一途径。

### FIX-005：无标签页面锚点链接的显示文本（已修复）

- 原 ftml 对 `[[[doc#toc1]]]` 输出标签 `doc#toc1`，官方表格显示 `doc`。
- 修改 `ftml/src/parsing/rule/impls/link_triple.rs`：无标签的普通页面链接在生成显示文本时去掉 `#fragment`，但 href 中的锚点保留；外部 URL、本地路径和内部 InterWiki 形式不改动。
- 现在 `[[[doc#toc1]]]` → `<a ... href="/doc#toc1">doc</a>`；`[[[category: doc#toc1]]]` 同样显示 `doc`。
- 新增 Rust 回归测试 `unlabeled_page_link_with_anchor_hides_fragment_from_label`；插件 anchor 测试更新为 `doc`。

### FIX-003：带标签的单括号邮件链接（已修复）

- 原问题有两层：email lexer 会把链接开头的 `[` 和结尾的 `]` 吞进 email token；单括号 link 解析器也不接受 email 目标。
- 修改 `ftml/src/parsing/lexer.pest`：email token 排除方括号 `[`、`]`，使链接边界正确分词。
- 修改 `ftml/src/parsing/rule/impls/link_single.rs`：识别 `local@domain.tld` 形式并生成 `mailto:` 链接；有标签时显示标签，无标签时显示邮箱地址本身。
- 现在 `[support@example.com email me!]` → `<a href="mailto:support@example.com">email me!</a>`；`[support@example.com]` → 显示邮箱地址的 mailto 链接。
- 普通裸邮箱仍走 `wiki-email` 专用元素（保留原有前端混淆适配行为）；不提供 Wikidot 式服务端字符打乱。
- 新增 Rust 内核回归测试 `single_bracket_labelled_and_unlabelled_email_links`；删除 `links/labelled-email-not-parsed` conformance finding 与源码扫描。

### FIX-004：空标签内部链接的页面标题（适配层补齐）

- 官方 `[[[some page|]]]` 要求显示目标页面标题；ftml 自身没有站点标题查询能力，默认保留 `TODO: actual title (wikidot some-page)` 占位。
- 新增 `lib/page-titles.js` 适配投影：`wikidot_render` 接受可选 `pageTitles` 对象，key 可为 `some-page`、`site/some-page` 或 `site:some-page`，value 为对应显示标题。
- 命中的 link 会在 HTML 和返回 AST 中同步替换 label（`{text: title}`）；标题作为文本做 HTML 转义（`&`/`<`/`>`）。
- 只解析调用方实际提供的标题；未提供或仍缺失的 link 保留 TODO，并按剩余数量报告 `links/empty-link-label-title-unavailable`。
- 参数非法（数组或含非字符串 value）会报 `invalid pageTitles: expected an object mapping page references to strings`。
- 这属于插件适配层“最后的洞”补齐，不修改 ftml 的 Handle 站点 lookup TODO。

## 仍保留的默认占位提示

以下官方形式仍未被 ftml 完整复现，插件会给出 `conformance` finding，并在 `links` 参考指南中说明：

| 官方写法 | ftml 实际行为 | finding |
|---|---|---|
| `[[[some page|]]]` | 未传 `pageTitles` 时保留 `TODO: actual title (wikidot some-page)`；传入对应标题后正常解析 | 仅缺失标题时 `[links/empty-link-label-title-unavailable]` |

其他差异：

- **邮件不混淆**：Wikidot 将邮箱按 `moc.elpmaxe|troppus#...` 形式打乱并在浏览器解码；ftml 输出普通 `mailto:`。功能上可点击，但不提供反爬混淆。
- ftml 仍保留内部 `[[[!wikipedia:Albert_Einstein|Albert]]]` 形式作为兼容写法，但官方单括号形式现已由 `FIX-002` 支持。
- Magic URI / Hash Magic URI 的服务器端行为（编辑、历史、文件、站点工具等）不属于解析器；插件只核对 URL/片段被保留。

## 验证命令

```powershell
node --test --test-isolation=none
```

当前全量 341 项测试通过，含正常链接形式、FIX-002 官方 InterWiki、FIX-003 labelled email、FIX-004 pageTitles（全量/部分/转义/AST/非法参数）、FIX-005 anchor label、缺省占位 finding、内部 bang InterWiki 形式和前面十五章回归。
