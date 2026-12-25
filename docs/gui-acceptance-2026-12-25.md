# DSH 插件 GUI 实测记录（2026-12-25）

## 范围

按用户 2026-12-25 的范围说明，本插件只面向 **AI 理解和使用 Wikidot 语法、读写 Wikitext 文本**。
网页侧的实际登录、编辑、发布、权限操作、上传、真实 iframe hosting 不在插件目标内；
安全契约审查延后。本次通过 DSH 已加载的插件工具界面（同一 GUI 会话）进行文本能力验收。

ftml 本地冻结基线：commit `0ee4e5b9`，tag `dsh-local-ftml-freeze-20261225`，工作树干净；
未向上游仓库提交或推送。冻结后本轮未再修改 ftml 内核。

## 实测用例

| 用例 | 输入/参数（摘要） | 期望 | 结果 |
|---|---|---|---|
| G-01 核心行内、链接、Note | `**bold** //italic//`、页面链接、Notes 内 `//note//` 与 `#toc1` 链接 | 粗体/斜体/链接；`<div class="wiki-note"><p>…</p></div>`；无 warning | 通过 |
| G-02 Math / eref | 带 label 的 block math、`[[eref label1]]`、inline math | 公式编号 1；`<wj-math-ml>` 中 `display="block"` 与 `display="inline"`；无 finding | 通过 |
| G-03 Images / Gallery / imageSources | 本地 `size="square"`、Gallery 显式列表、`:first`、`flickr:83001279`（传 `imageSources`） | resized-images URL、gallery 容器、特殊源替换为给定 URL；无 finding | 通过 |
| G-04 参数适配 | `includes` 展开带 `{$v}` 模板、`iftags` + `tags`、`pageTitles`、`*user` + `userAvatars` | include 与 iftags 生效；空 label 显示标题；头像 src 替换；无 finding | 通过（见下方备注） |
| G-05 Code Blocks | 合法 `type="python"`、中间行内 code、未知 `type="madeup"` | legacy `div.code`；inline 回退 `not-supported-inline`；未知 type 给 `block-malformed-arguments` + `code-type-or-arguments` reanchor | 通过 |
| G-06 HTML Blocks / raw embed | `htmlBlocks:"sandbox"`；另测默认 placeholder | sandbox 输出 opaque-origin `srcdoc` iframe，finding 为 `sandboxed-preview`（x2）；默认仍是 `example.com` placeholder + `iframe-placeholder` | 通过 |
| G-07 附件/按钮/social | `[[file manual.pdf \| Manual]]`、`button source`、`button set-tags`、`social digg,reddit` | 文件 URL；Wikidot handler anchor；updateTagsByButton + data-success-text；social 图标/编码外链；无 warning | 通过 |
| G-08 诊断 | 非法 iframe 属性 + `[[eref missing]]` | warning 含 line/column/reanchor；未定义 eref 保留字面并报 `equation-reference-not-resolved` | 通过 |
| G-09 quick rules | `wikidot_quick_rules()` | 返回 6 条带参考章节的软规则 | 通过 |
| G-10 参考查询 | `images`、`code-blocks`、`tag-buttons` 章节 | source 正确；FIX-010/022 与 FIX-007 说明最新 | 首次发现 Images 文案陈旧，修正后通过 |

## G-04 备注：pageTitles 键必须使用规范化页面 slug

第一次用 `pageTitles: {"some page": "Some Page Title"}` 对应 `[[[some page|]]]` 时，ftml 生成的
页面引用是 `some-page`，因此仍输出 TODO 与 `links/empty-link-label-title-unavailable`。
改为 `pageTitles: {"some-page": "Some Page Title"}` 后正确输出 `Some Page Title` 且无 finding。
这是预期键格式（README/参考要求的 `some-page` / `site/some-page` / `site:some-page`），不是缺陷。

## GUI 实测发现并修正的问题

`wikidot_syntax_reference({chapter:"images"})` 首次返回时，`size` 项目仍写着
`:first`/Flickr source resolution remain unsupported；这与已完成的 FIX-007 `imageSources` 适配冲突。
已修正参考指南：仅 Flickr 专用尺寸保持 unsupported，特殊来源指向 `imageSources`；重载插件后再次调用确认文案更新。

## 复核

- GUI 工具实测：`wikidot_render`、`wikidot_quick_rules`、`wikidot_syntax_reference` 均可用；
- 插件重载后再次实测 Images 指南，确认修正生效；
- Node 全量测试：341 项全部通过（发稿前最后执行）；
- Rust 默认 `html+mathml` 全量库测试：120 项标准单测通过、AST 快照通过（在 ftml 冻结前执行；冻结后未改 ftml）；
- helper 为带 `mathml` 特性的 release 构建；ftml 冻结提交/tag 与补丁 reverse-check 已记录于 manifest。

## 后续建议（按修正后的长期目标）

1. 以本报告作为 DSH GUI 工具层验收基线，后续优先做“AI 复制粘贴 Wikidot 文本”的典型写作任务回归；
2. 不再把网页操作/真实站点宿主、登录发布、权限作为待修项；这些只在文档中标注为超出范围；
3. 安全契约审查延后，不投入本轮；
4. 若继续提升 AI 读写体验，优先补用户文档与示例（新参数 `imageSources`、`htmlBlocks` 的使用示例）与基于真实文本的黄金样例。
