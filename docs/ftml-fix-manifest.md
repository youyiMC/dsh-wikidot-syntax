# ftml 修复 Manifest / AI 语法能力建设记录

- **目标（2026-12-24 用户澄清）**：产品是让 AI 能准确读写 Wikidot 语法的 DSH 插件。ftml 是省去重复造轮子的语法解析资源，不是要开发“插件版 ftml”；插件不平行重写一套解析器。
- **分层工作方式**：
  1. **ftml 代码侧修复**：确属上游内核缺陷的，直接改 ftml 并加 Rust 回归、刷新受影响快照；
  2. **DSH 插件侧开发修复**：选择器/参数输入/预处理/后处理/适配 helper 等应由插件完成的能力，在插件侧修复；
  3. **自己额外修复补最后的洞**：ftml 不做或暂不做的检查、Unicode/HTML 差异、约定规则、安全边界等由插件侧 shim 或 conformance/reference 补齐，并透明标注来源；
  4. **把 ftml 成果吃进插件**：修复后的内核、术语/规则、限制解除与新增能力同步进参考指南、conformance 范围、测试、对外工具和后续投影数据，而不是让修复停留在 ftml 仓库。
- **非目标**：不把全部 Wikidot 行为重写进插件，不把站点运行时数据（include 页面、真实用户、权限操作）伪装成 parser 能力。
- **基线内核**：ftml `1.42.1`，上游工作树起始提交 `3ea7d6d`（`E:\Wikidot语法插件\ftml`）。
- **说明**：`架构设想.md` 是用户方向性设想，用于组织本清单，不视为不可调整的约束。
- **阶段状态（2026-12-25，ftml 已冻结）**：`FIX-001`、`FIX-002`、`FIX-003`、`FIX-004`、`FIX-005`、`FIX-006`、`FIX-007`、`FIX-008`、`FIX-009`、`FIX-010`、`FIX-011`、`FIX-012`、`FIX-013`、`FIX-014`、`FIX-015`、`FIX-016`、`FIX-017`、`FIX-018`、`FIX-019`、`FIX-020`、`FIX-021`、`FIX-022`、`FIX-023`、`FIX-024`、`FIX-025`、`FIX-026`、`FIX-028`、`FIX-029`、`FIX-030`、`FIX-031`、`FIX-032` 已完成并进入插件；适配投影 `P-001`（warning 行号/列号）、`P-002`（失败→重锚提示）、`P-003`（6 条软约束 quick rules）已完成。本地 ftml 工作树已冻结，不再继续改内核。
- **本地冻结基线（2026-12-25）**：`ftml` 本地 commit `0ee4e5b9`，本地 tag `dsh-local-ftml-freeze-20261225`，工作树干净；**未向上游仓库提交/推送**。配套补丁为 `ftml-fixes.patch`（139,301 bytes，SHA-256 `6622C62D8ED715804E33EE94B7B1CF5A746A8F8F2153203D48696BE489B3E5E8`，reverse-check 通过）。
- **长期范围（2026-12-25 用户澄清）**：DSH 插件只负责让 AI **理解和使用 Wikidot 语法、读写 Wikitext 文本**；网页侧实际操作（登录、页面编辑/发布、权限操作、文件上传、真实 iframe hosting 等）交给用户手动完成，不是插件目标。**文风、临床腔或翻译风格由作者自己的单独文风插件负责，不纳入本插件；本插件只保证语法/文本层读写，不做文风改写。** 因此安全契约审查暂缓，运行时/第三方能力的限制保留为边界说明，不再当作待修 bug。
- **DSH GUI 实测（2026-12-25）**：通过当前已加载插件工具完成 G-01..G-10 验收（行内/链接/Note、Math/eref、Images/Gallery/imageSources、includes/tags/pageTitles/userAvatars、Code Blocks、htmlBlocks sandbox/默认 placeholder、file/button/tagbutton/social、诊断 warning/conformance、quick rules、参考查询）。发现并修正 Images 参考中 FIX-007 后的旧限制文案；重载后复核通过。报告见 `plugins/dsh-wikidot-syntax/docs/gui-acceptance-2026-12-25.md`。
- **长文翻译保真测试（2026-12-25）**：输入 `测试外语文本.txt`（1346 行 SCP 英分长文）→ 输出 `测试外语文本_中文翻译.txt`；只替换人类可读文本，1346 行一致、归一化 AST 与原稿相等、无新增 warning 类型（warning 69→48，差异为英文散文 `--` 的 7 对 dash 尝试消失）。用户随后将译稿粘贴到 SCP 主站 Wikidot 沙盒站，与中分已有翻译版和英分原版对照，反馈除中分译者自身的重排版与机翻用词出入外其余全部一致。报告见 `plugins/dsh-wikidot-syntax/docs/translation-test-2026-12-25.md`。
- **第二份长文翻译保真测试（2026-12-25）**：输入 `测试外语文本2.txt`（462 行，含 collapsible、include 参数、外部图片、引用块、时间线等）→ 输出 `测试外语文本2_中文翻译.txt`（462 行）；归一化 AST 原稿=译稿、非文本结构计数一致、warning 66/66 类型与数量完全一致、无新增 warning。报告见 `plugins/dsh-wikidot-syntax/docs/translation-test2-2026-12-25.md`。
- **两次沙盒对照均过关（2026-12-25 用户反馈）**：第一份与第二份译稿均在 SCP 主站沙盒站与参考版本对照通过；除模型本身对 SCP 临床腔理解不足导致翻译略生硬外无其他问题。文风不由本插件处理（由独立文风插件负责）。
- **未测语法写作测试页（2026-12-25）**：输出 `DSH插件_未测语法写作测试.txt`，逐节介绍并实际使用 TOC、Collapsible、Tab view、Foldable List Container、Math/MathJax、Code Blocks（含 PHP 高亮与 `/code` 地址说明）、HTML Blocks、raw Embed、Standalone Buttons、Social Bookmarking；需真实附件的 Gallery/file/特殊来源未包含。本地 helper 解析 0 warning；用户已在 Wikidot 沙盒站验证写测试页显示正常，包括 embed、buttons、tag-update button、social 等未确定项，**写作测试通过**。报告见 `plugins/dsh-wikidot-syntax/docs/untested-syntax-write-test-2026-12-25.md`。
- **未测语法读测试（2026-12-25）**：输入用户打乱后的 `未测语法读测试.txt`（74 行）→ 输出 `未测语法读测试_中文翻译.txt`；识别并保留 TOC/collapsible×2/tabview×1/foldable-list-container×1/math×2/code×2/html×1，代码/HTML/LaTeX 原样保留，翻译 17 行；helper 原稿/译稿均 0 warning，归一化 AST 相同。用户已在 Wikidot 沙盒站验证翻译正确、代码正常，**读测试通过**。报告见 `plugins/dsh-wikidot-syntax/docs/untested-syntax-read-test-2026-12-25.md`。
- **交付判定**：AI 可以先用 `wikidot_quick_rules` 做软预检，用 `wikidot_syntax_reference` 查询 36 章权威参考，用 `wikidot_render` 获取 ftml HTML/AST、warnings（行/列/reanchor）与 conformance；未实现的块/站点运行时能力会字面回退或显式提示，不伪装为已支持。插件不是第二份解析器，ftml 内核补丁与快照已独立回归。
- **本轮本地可做项收口**：`FIX-010`（Code Block legacy `div.code`、inline 拒绝）、`FIX-007`（`:first`/Flickr `imageSources`）、`FIX-015`/`FIX-026`（`htmlBlocks:"sandbox"` 本地 raw HTML/embed `srcdoc` 预览）、`FIX-006`、`FIX-008`、`FIX-013`、`FIX-020`、`FIX-021`、`FIX-022` 已完成并 live 验证。所有 4 个剩余项均已推进到本地边界；Wikidot 站点 hosting/网络/权限与浏览器 provider 支持仍属真实运行时。
- **验证基线（2026-12-24，已修正测量口径）**：
  - Node 插件完整测试：**341 项通过**；
  - 修复后的 native helper 已重建为 `plugins/dsh-wikidot-syntax/bin/wikidot-ftml.exe`；
  - ftml 完整库测试 `cargo test --manifest-path ftml/Cargo.toml --lib`（默认 `html` + `mathml`）退出码 0；AST harness 报告 **131/131 全部通过**，含全部修复后 fixture 回归。
  - **重要更正**：早先看到的 `cargo test --lib` 退出码 2 是用 `--no-default-features --features html`（缺少 `mathml`）运行完整快照导致的两个预期 HTML 差异，并非上游缺陷或既有失败。快照刷新/完整验证应使用默认特性（或显式启用 `mathml`）。
  - **可移植补丁集**：`ftml-fixes.patch`（由 `git -C ftml diff --binary` 导出，含新增 `file.rs` 与 `size/basic/errors.json`）；`git -C ftml apply --check --reverse` 通过，可作为将全部内核修复移植到其他 ftml 工作树的输入。

## 已修复

| 编号 | 问题 | 修复位置 | 内核回归 / 快照 | 插件联动 | 状态 |
|---|---|---|---|---|---|
| FIX-001 | 官方 Horizontal Rules 要求 4+ 连字符，ftml 原先把 `---` 也识别为横线（过宽接受） | `ftml/src/parsing/lexer.pest`：`triple_dash = "-"{4,}` | `horizontal_rule_requires_at_least_four_dashes`；刷新 `ftml/test/misc/hr/tree.json` | 删除 `horizontal-rules/too-few-dashes` conformance；更新 horizontal-rules 测试、参考指南与核对文档 | **已完成** |
| FIX-002 | Links：官方单括号 InterWiki `[wikipedia:...]` 不解析，ftml 只支持内部 `[[[!wikipedia:...]]]` | `ftml/src/parsing/rule/impls/link_single.rs`：允许右括号作为无标签 URL 终止符；使用 `settings.interwiki.build()`，生成 `LinkType::Interwiki`，无标签显示目标路径 | `single_bracket_official_interwiki_links` 定向内核测试（wikipedia/it/google/dictionary、有/无标签、未知前缀） | 删除 `official-interwiki-not-parsed` conformance；更新 links 测试/参考指南/核对记录；重建 helper | **已完成** |
| FIX-003 | Links：带标签单括号邮件 `[support@example.com email me!]` 破损；email lexer 吞入方括号、单括号 parser 不接受 email | `ftml/src/parsing/lexer.pest`：email token 排除 `[`/`]`；`ftml/src/parsing/rule/impls/link_single.rs`：识别 email，生成 `mailto:` 链接，无标签时以地址为标签 | `single_bracket_labelled_and_unlabelled_email_links`（带标签、无标签、裸邮箱保持 wiki-email） | 删除 `links/labelled-email-not-parsed` conformance 与源码扫描；更新 links 测试/指南/核对记录 | **已完成** |
| FIX-004 | Links：空 label 内部链接 `[[[some page|]]]` 缺站点标题，输出 TODO 占位 | 适配层：新增 `lib/page-titles.js`；`wikidot_render` 接受可选 `pageTitles` 对象（key: page / site/page / site:page；value: title），同步替换 HTML 文本并转义，修改 AST label 为 `{text:title}`；缺失标题仍保留 TODO | Node：`links.test.js` 全量/部分解析、HTML 转义、AST label、非法参数 | 缺省仍报告 `empty-link-label-title-unavailable`，按剩余未解析数量计数；删除旧源码空 label 扫描，改用 AST 统计；更新 links 指南/核对记录 | **已完成（适配层）** |
| FIX-005 | Links：无标签页面 anchor link `[[[doc#toc1]]]` 显示 `doc#toc1`，官方显示 `doc` | `ftml/src/parsing/rule/impls/link_triple.rs`：无标签普通页面链接的 label 去除 `#fragment`，href 不变；外链/本地路径/内部 InterWiki 不变 | `unlabeled_page_link_with_anchor_hides_fragment_from_label` 内核测试（普通/分类/外链） | 更新 links anchor 断言和参考指南 | **已完成** |
| FIX-006 | Images：`[[gallery]]` 整个 block 未实现；显式逐图列表、gallery 容器均缺失 | 新增 `ftml/src/parsing/rule/impls/block/blocks/gallery.rs` 与 `BLOCK_GALLERY`（BLOCK_RULES 66）：解析 `[[gallery size="..."]]` 加 `: source alt link` 列表项，生成 class=gallery 的 Div 容器与 Image 子元素；默认 thumbnail，支持逐图 alt/link/* 新窗口；空列表给 not-supported-mode warning，URL 源给 malformed warning | `gallery_parses_explicit_image_list_into_a_container_of_images`（显式列表/size/alt/link/新窗口/空列表 warning） | 删除 `images/gallery-not-supported` conformance 与扫描 gallery 计数；更新 images 测试/参考指南/核对记录 | **已完成（显式列表；空列表自动枚举/order/viewer/LightBox 待运行时）** |
| FIX-007 | Images：`:first` / `flickr:` 特殊源被当作本地附件路径 | 适配层：新增 `lib/special-images.js`；`wikidot_render` 可选 `imageSources`（token→URL）；命中时 AST 图像源改为 `url` 并替换 HTML src（含 resized placeholder），URL 转义；未映射保留原占位与 conformance（AST 计数） | Node images 测试：first aliases、Flickr、resized placeholder、AST source、部分映射、转义、未映射 finding、代码块隔离、非法参数 | 更新参考指南/Images 核对记录；`:first` 附件顺序与 Flickr 数据由调用方提供 | **已完成（适配层；真实附件/Flickr 查询与 Flickr 自动原图链接仍运行时）** |
| FIX-008 | Images：`size="square/thumbnail/small/medium"` 仅输出非标准属性，未缩放 | `ftml/src/render/html/element/image.rs`：Wikidot 本地图片附件按预设生成 `local--resized-images/<page>/<file>/<size>.jpg`，移除 `size` 属性；无 alt 时默认文件名，显式 alt 保留；外部 URL 不缩放 | `wikidot_local_image_size_presets_use_resized_url_and_default_alt`（square、跨页 medium、alt、外部 URL） | images 测试改为 FIX-008 resized URL/默认 alt/外部 inert；更新参考指南和 Images 核对记录 | **已完成（Flickr 专用 medium640/large/original 仍属 FIX-007/运行时）** |
| FIX-009 | Notes：输出 `<p><div class="wj-note">…</div></p>`，官方为块级 `<div class="wiki-note"><p>…</p></div>` | `ftml/src/tree/container.rs` 改为 `wiki-note`；`ftml/src/parsing/rule/impls/block/blocks/note.rs` 启用 paragraph-aware body，并始终声明块级（含空/嵌套 note） | `note_renders_wiki_note_with_paragraph_children`；刷新 `ftml/test/note/basic/{tree.json,output.html}` | 删除 `notes/markup-difference` conformance 与源码扫描；更新 notes 测试/指南/核对记录 | **已完成** |
| FIX-010 | Code Blocks：渲染为 wj-code/copy panel，不是 legacy div.code；接受 inline；无 PEAR 高亮 | `ftml`：Wikidot 布局输出 `<div class="code"><pre><code>…</code></pre></div>`（Wikijump 仍 wj-code）；`code.rs` 要求起始标签在行首，inline 回退 `not-supported-inline`；未知 type 由 FIX-028 warning | Rust：`code_blocks_require_own_line_and_render_wikidot_legacy_markup`；更新 code/basic tree.json + 新增 errors.json | Node code-blocks/reference 更新 legacy 结构、AST 语言保留、无 wj-code panel、inline warning | **已完成（本地 markup/校验；PEAR 高亮与唯一 /code URL 仍运行时）** |
| FIX-011 | Math：`[[math type="align"]]` 把 `type="..."` 当 label，只有 `\begin...` 可用 | `ftml/src/parsing/rule/impls/block/blocks/math.rs`：解析 header 的 `type="环境"` 与可选 label；将 body 包装成等价 `\begin{环境}...\end{环境}`；校验官方 20 个环境，未知环境回退警告 | `math_type_attribute_selects_environment_and_preserves_label`（type-only、label+type、矩阵、未知环境） | 删除 `math/type-attribute-not-parsed` conformance；更新 Math 测试/参考/核对记录 | **已完成** |
| FIX-012 | Math：`[[eref label]]` 只输出 label marker，不解析编号；未知 label 不报错 | `ftml/src/render/html/context.rs` 增加 equation label→编号映射；`render/html/mod.rs` 先发现 label；`render_math_block` 登记编号；`render_equation_reference` 显示编号，未定义 label 保留字面 | `equation_references_resolve_labels_to_numbers_including_forward_references`；刷新 `ftml/test/math/block/output.html` | conformance 仅对未定义 label 报告 `equation-reference-not-resolved`；更新 Math 测试/参考/核对记录 | **已完成** |
| FIX-013 | Math：helper 只输出隐藏 LaTeX 源码，未生成可渲染公式 | 适配层：`native/Cargo.toml` ftml 特性启用 `["html","mathml"]` 并重建 helper；块输出 `<wj-math-ml><math display="block">`，行内输出 `display="inline"`；保留隐藏 LaTeX 源码供复制/调试 | Node math 测试新增块/行内 MathML display 与 msup 结构断言 | 参考指南/Math 核对记录更新；声明不内嵌 MathJax JS、复杂 TeX 扩展仍可能需客户端 | **已完成（静态 MathML；非客户端 MathJax）** |
| FIX-014 | Date：无 format 时 ftml 输出 locale 日期时间，而非官方示例的 `15 Jul 2008 20:30` | `ftml/src/render/html/element/date.rs`：Wikidot layout 的默认格式使用 `%d %b %Y %H:%M`，不添加 format_ class；显式 format 与回退保持 | `wikidot_default_date_matches_official_example_without_format_class`（含无 format_ class 断言） | 删除 `date/default-format-difference` conformance；更新 Date 测试/参考/核对记录 | **已完成** |
| FIX-015 | Embedding code：raw embed 解析已完成（FIX-030），真实脚本/iframe 执行未本地化 | 适配层：`htmlBlocks:"sandbox"` 使用 `lib/html-blocks.js` 将 raw HTML/embed 内容放入 opaque-origin `<iframe sandbox="allow-scripts" referrerpolicy="no-referrer" srcdoc="...">`；无 allow-same-origin；默认 placeholder 保持 | Node：html-blocks/embedding-code 测试增加 sandbox iframe、script HTML 转义、finding 切换、warning 为空、非法 htmlBlocks 拒绝 | 更新参考指南/HTML Blocks/embedding 文档；sandbox 只是本地预览，非站点 hosting | **已完成（本地沙箱预览；真实浏览器/网络/provider 策略仍运行时）** |
| FIX-016 | Embedding code：iframe 接受官方列表外属性/值（`frameborder=2`、`align=center`、`title` 等） | `ftml/src/parsing/rule/impls/block/blocks/iframe.rs`：校验允许属性及枚举/尺寸值；非法则 malformed-arguments 回退；保留安全 `id` 扩展并 `u-` 前缀 | `iframe_rejects_undocumented_attributes_and_invalid_values` 内核测试（非法/合法属性） | 删除 `embedding-code/invalid-iframe-attribute` conformance；更新嵌入测试/参考/核对记录；重建 helper | **已完成** |
| FIX-017 | Embedding media：`[[embedvideo]]` / `[[embedaudio]]` 未实现，保持字面并警告 | `ftml/src/parsing/rule/impls/block/blocks/embed.rs`：`BLOCK_EMBED` 接受 names 扩展为 embed/embedvideo/embedaudio；媒体块走 raw HTML 分支，保存为 `Element::Html.contents` 并 `push_html_block`；provider 简写保持不变 | `raw_embed_block_parses_into_html_element` 扩展（embedvideo/embedaudio）；插件 embedding 测试占位/contents/代码隔离 | 删除 `embedding/embeds-not-supported` conformance 与 countMediaEmbedTags；由 `html-blocks/iframe-placeholder` 表示默认渲染占位；更新指南/核对记录 | **已完成（解析）** |
| FIX-018 | Users：profile URL 是保留空格的相对路径 `/user:info/...`，官方为连字符绝对 URL | `ftml/src/render/handle.rs`：新增 `user_slug()`，空格→`-`、ASCII 小写、下划线保留；同时设置 `UserInfo.user_slug` 与 `user_profile_url` 为 `http://www.wikidot.com/user:info/{slug}`；显示名不变 | `user_profile_url_uses_hyphenated_absolute_slug` 内核测试（大小写/空格/下划线） | 更新 users 测试/参考/核对记录；重建 helper | **已完成** |
| FIX-019 | Users：`*user` 输出 base64 占位头像，非真实头像 | 适配层：新增 `lib/user-avatars.js`；`wikidot_render` 接受可选 `userAvatars`（用户名或 slug → URL），只替换 `*user` avatarhover 占位 `src`；小写/空格→连字符规范化，属性转义，未匹配保留 base64；不做真实用户查询 | Node：`users.test.js` URL 替换/转义/未匹配占位/非头像 user/非法参数 | 更新参考指南/Users 核对记录；插件已重载 | **已完成（调用方提供头像 URL；真实查询仍运行时）** |
| FIX-020 | Social bookmarking：`[[social]]` / `[[social service,...]]` 未实现 | 新增 `ftml/src/parsing/rule/impls/block/blocks/social.rs` 与 `BLOCK_SOCIAL`（BLOCK_RULES 67）：解析默认/选定服务，生成 `<span class="social">` 下图标图片与外链；当前 13 个服务、页面 URL/title 查询编码、别名与未知服务 warning | `social_block_renders_selected_icons_and_encoded_share_urls`（digg/reddit、默认 13、未知服务/别名、编码 URL） | 删除 `social-bookmarking/not-supported` conformance 与 countSocialBlocks；重写 social 测试/参考/核对记录 | **已完成（当前 13 个服务；旧 connotea/simpy/spurl/wists 及第三方可用性仍边界）** |
| FIX-021 | Standalone buttons：17 种 `[[button type ...]]` 均未实现 | 新增 `ftml/src/parsing/rule/impls/block/blocks/button.rs` 与 `BLOCK_BUTTON`（BLOCK_RULES 68）；`ContainerType::Anchor` 支持真实 `<a>`；17 类型的默认 label/listener handler、`text`/`class`/`style`、行内/多块、quoted value，未知/缺失类型 literal+warning | `button_block_renders_documented_types_attributes_and_handlers`（source/custom、17 类型、talk、未知/缺失） | 删除 `buttons/not-supported` conformance 与 countButtonBlocks；重写按钮测试/参考/核对记录；tag-update 仍留 FIX-022 | **已完成（parser/HTML；onclick 依赖 Wikidot JS 与权限运行时）** |
| FIX-022 | Button for tag update：`[[button set-tags ...]]` 未实现 | 扩展 `button.rs`：set-tags 输出 updateTagsByButton anchor，解析 +tag/-tag/-*/-_* 顺序，text/class/style、progress_text/success_text→data 属性；缺失/非法退回字面 warning | `button_block_renders_documented_types_attributes_and_handlers` 扩展覆盖 set-tags 五类组合、wildcard、progress/success、缺失/非法 | 删除 `tag-buttons/not-supported` conformance 与 countTagUpdateButtons；重写 tag-buttons 测试/参考/核对记录 | **已完成（parser/HTML；权限/提交/reload 依赖 Wikidot JS 运行时）** |
| FIX-023 | Attached files：`[[file filename\|label]]` 未实现，保持字面并警告 | 新增 `ftml/src/parsing/rule/impls/block/blocks/file.rs` 与 BLOCK_FILE 注册（BLOCK_RULES 65）；解析 filename 与 custom-text，使用 FileSource 区分当前页/跨页/外链，生成 `https://{site}.wjfiles.com/local--files/{page}/{file}` Link；无标签显示文件名 | `file_block_renders_current_and_cross_page_attachment_links`（当前页/跨页/默认标签） | 删除 `attachment/file-links-not-supported` conformance 与 countFileLinks；更新 attachment 测试/指南/核对记录；重建 helper | **已完成（确定性 URL；存在性仍待运行时）** |
| FIX-024 | Include：`[[include]]` 页面不展开、参数/变量不替换；helper 没有页面库 | 适配层：`native/src/main.rs` Request 新增 `includes: HashMap<String,String>`；非空时用 `MapIncluder` 调用 `ftml::include` 后 parse；支持 pagename/site:pagename/site/pagename/:site:pagename key；缺失页保留字面；`wikidot_render` 新增 `includes` 参数/校验并 suppress finding | Node：`include.test.js` 基本展开、bold、参数/变量、站点限定、缺失页、非法参数 | 删除/条件化 `include/not-resolved`（仅未提供 includes 时报告）；更新参考指南/核对记录；重建 helper | **已完成（调用方提供内容；网络/权限/递归仍运行时）** |
| FIX-025 | Iftags：helper 无 page tags 输入，ftml 总以空 tag 集求值 | 适配投影层：`native/src/main.rs` Request 增加 `tags: Vec<String>` 并映射 `PageInfo.tags`；`index.js` 的 `wikidot_render` 新增 `tags: string[]` 输入和校验；传入时抑制 `page-tags-unavailable` finding，省略时保留空集提示 | `FIX-025: tags argument evaluates positive/negative conditions against real page tags`（含显式 `[]` 与非法参数） | 更新 Iftags 测试/参考指南/核对记录；重建 helper | **已完成** |
| FIX-026 | HTML Blocks：渲染为 example.com placeholder iframe，原始 HTML 只在 AST | 适配层：`htmlBlocks:"sandbox"` 将每个 html AST contents 替换为 opaque-origin `<iframe sandbox="allow-scripts" referrerpolicy="no-referrer" srcdoc="...">`；默认 placeholder 与 html-blocks/iframe-placeholder 保持；sandbox 模式 finding 切为 html-blocks/sandboxed-preview | Node：html-blocks 测试 sandbox 输出/实体转义/finding/默认 placeholder/非法值；raw embed 同样覆盖 | 更新参考指南/HTML Blocks/embedding-code/embedding 文档；站点 per-block HTML hosting 仍需运行时 | **已完成（本地 sandbox 预览；Wikidot hosting 仍需运行时）** |
| FIX-028 | Code Blocks：ftml 对未文档化 `type` 不警告，仍按任意语言渲染 | `ftml/src/parsing/rule/impls/block/blocks/code.rs`：type 小写化后校验官方 12 种类型；未知值产生非致命 `block-malformed-arguments` warning，但保留代码块与 language class | `code_unknown_type_warns_but_preserves_the_code_block`；更新 `ftml/test/code/revert/errors.json` | 删除 `code-blocks/unsupported-type` conformance/CODE_LANGUAGES；reanchor 特化 `code-type-or-arguments`；更新 code-blocks 测试/指南/核对记录 | **已完成** |
| FIX-029 | Text Size：ftml 对非法 size 值不校验，仍渲染 `font-size` span | `ftml/src/parsing/rule/impls/block/blocks/size.rs`：port 合法关键词/数字/单位校验；非法值 malformed-arguments 回退，保留合法值（含 medium/trim）；新增测试并更新 size/basic 快照/errors | `size_block_validates_documented_values_in_the_kernel`（合法/非法/嵌套容器） | 删除 `text-size/size-value` conformance/isAllowedTextSize；reanchor 特化 `text-size-value`；更新 Text Size 测试/指南/核对记录 | **已完成** |
| FIX-030 | Embedding code：官方 `[[embed]]...[[/embed]]` raw HTML block 未实现，保持字面并报错 | `ftml/src/parsing/rule/impls/block/blocks/embed.rs`：无参数/立即闭合 head 进入 raw embed 分支，body 保留为 `Element::Html.contents` 并 `push_html_block`；provider 简写仍走原路径 | `raw_embed_block_parses_into_html_element`（raw<script> + youtube 简写） | 删除 `embedding-code/raw-embed-not-supported` conformance/源码扫描；由现有 `html-blocks/iframe-placeholder` 说明默认渲染占位；更新 embedding-code 测试/指南/核对记录 | **已完成（解析）** |
| FIX-031 | Typography：ftml 将两侧没有字面空格的双连字符也转成 em dash；并影响 `---` 字面回退 | `ftml/src/parsing/rule/impls/dash.rs`：仅当前后字符均为 `' '` 时转换 em dash，否则 `RuleFailed` 走 fallback，保留 `--` 并给 warning；合法 strikethrough 不改；刷新 `misc/hr`、`strikethrough/fail` 快照 | `em_dash_requires_surrounding_whitespace`（空格/无空格/单行/边界）；插件 typography/horizontal-rules 测试 | 删除 `typography/em-dash-spacing` conformance 与 countUnspacedEmDashes；更新参考、Typography 与 Horizontal Rules 核对记录 | **已完成** |
| FIX-032 | Paragraphs：ftml 的 Wikijump 扩展 `[[lines]]`/`[[newlines]]` 在 Wikidot 布局也被接受并渲染 `<br>` | `ftml/src/parsing/rule/impls/block/blocks/lines.rs`：`Layout::Wikidot` 下返回 `NotSupportedMode`/fallback；`Layout::Wikijump` 保留扩展；Wikidot helper 输出保持字面并给 block-lines warning | `lines_blocks_are_disabled_in_wikidot_layout_but_kept_for_wikijump`（Wikidot 拒绝、Wikijump 保留、容器内节点） | 删除 `paragraphs-and-newline/ftml-only-lines-block` conformance；更新 paragraphs 测试/参考/核对记录 | **已完成** |

## 已完成的适配投影

| 编号 | 能力 | 实现 | 验证 | 状态 |
|---|---|---|---|---|
| P-001 | 把 ftml warning 的 UTF-8 字节 span 投影为 1-based 行号与 Unicode 码点列号 | `plugins/dsh-wikidot-syntax/lib/diagnostics.js`：`attachWarningLocations()`；`wikidot_render` 在 helper 返回后附加 `line`/`column` 并更新输出 schema | `test/diagnostics.test.js`：多行、中文前缀、原始 span 保留与模型文本中的定位 | **已完成** |
| P-002 | 把 ftml warning kind/rule 投影为失败驱动的修复提示与官方参考章节指针 | `plugins/dsh-wikidot-syntax/lib/reanchor.js`：`KIND_GUIDANCE`、`RULE_CHAPTERS`、`attachReanchorHints()`；warning 新增 `reanchor: { id, hint, referenceChapter? }` | `test/diagnostics.test.js`：`block-user`→`block-required-arguments`/`users`、`fallback` 通用提示、模型文本投影 | **已完成** |
| P-003 | Skill 软约束层的 6 条高频作者规则与参考章节指针 | `plugins/dsh-wikidot-syntax/lib/quick-rules.js`：`QUICK_RULES`（≤6）、`QUICK_RULES_WORKFLOW`；新增无参数工具 `wikidot_quick_rules` 注册在 `index.js` | `test/quick-rules.test.js`：数量上限、ID 唯一、引用章节合法、文本投影、空参数契约 | **已完成** |

## 待修复错误清单（由核对记录与 conformance 汇总）

状态说明：`待处理` = 尚未改 ftml；`待整合` = 需要站点运行时/网络数据，可能经适配层而非纯 parser 解决。

### A. 可由 ftml 内核直接修复的语法/渲染问题

| 编号 | 章节 | 已知问题 | 建议修复面 | 状态 |
|---|---|---|---|---|
| FIX-027 | Typography/Paragraphs/Text Size | ftml 过宽接受（非法 size、`[[lines]]/[[newlines]]`、未加空格 `--` em dash） | 已拆分落地：`FIX-029` size 校验、`FIX-031` em dash 字面空格、`FIX-032` Wikidot 布局拒绝 lines/newlines | 见对应已完成条目 |

### B. 插件侧适配/额外修复（不纳入 ftml 内核，或暂不纳入）

- Universal Escaping `@<...>@`：实体解码 + 作为字面 raw 的预处理/后处理（现有 JS 适配）。
- 行首 `>>...<<` guillemet 兼容 shim（`sourceAdjusted` 透明披露）。
- raw 内 typography 保护与还原。
- Iftags 空集提示仍保留为“未传 tags”时的默认安全提示；由 `FIX-025` 新增的 `tags` 输入可传入真实页面标签并消除提示。

### C. 不是 ftml 语法错误、不能仅靠 parser 修复的运行时能力

- MathJax 公式排版、代码高亮 token 着色、代码块唯一 URL、Tab view/折叠/TOC 的浏览器交互与 TOC/anchor/back 限制。
- Include 的页面拉取/权限/缓存、附件下载与存在性、真实用户头像与 profile 路由、社交按钮服务的在线可用性。
- 页面操作按钮的权限检查、标签修改、成功 reload。

## 后续实施顺序（建议）

1. **先修纯 parser/renderer 小 bug**：FIX-001、FIX-002、FIX-003、FIX-005、FIX-009、FIX-011、FIX-012、FIX-014、FIX-016、FIX-018、FIX-028、FIX-029 已完成；下一步 FIX-010 剩余渲染差异等。
2. **剩余运行时/渲染项**：FIX-007、FIX-010、FIX-015、FIX-026；本地纯语法块与静态 MathML 已补齐，页面操作/站点数据/iframe 执行仍需运行时。
3. **接入站点数据/运行时**：HTML blocks/TOC 等；FIX-024 的 includes 输入、FIX-025 的 tags 输入已完成（页面内容/标签由调用方提供，网络抓取与权限仍属运行时）。
4. 每修一项：更新本 manifest、对应 `docs/*-verification.md`、移除相应 conformance、重建 native helper、跑 Node 全量回归与定向 Rust 测试。

## 构建/验证环境（本机）

- Cargo 工具链：`E:\Wikidot语法插件\.tools\cargo\bin\cargo.exe`（RUSTUP_HOME=.tools/rustup，CARGO_TARGET_DIR=.tools/target）。
- Cargo registry 镜像通过 `.tools/cargo_http_proxy.py` 的本地 loopback 18747 端口访问；需要时先启动该脚本。
- Rust 链接器需要将 `TMP`/`TEMP` 指向工作区 `.tools\tmp`。
- 内核修改后先跑定向 `cargo test --lib <name>`，再构建 native release 并复制 `.tools/target/release/wikidot-ftml.exe` 到插件 `bin`，最后运行 Node 全量测试。
- **快照/完整验证**：`cargo test --manifest-path ftml\Cargo.toml --lib` 使用默认 `html+mathml` 特性。仅运行 `--no-default-features --features html` 适合非 MathML 的定向测试，但不能用来更新或判定 `math/block`、`math/inline` 等 MathML 快照。`FTML_UPDATE_TESTS=true` 只应定向 `ONLY_TESTS` 后恢复 `ONLY_TESTS=[]`。

## 架构衔接（非约束性）

- 后续适配投影层可直接消费：ftml AST/错误、`RULE_MAP` 规则 ID、Token span → 行号、错误类型到重锚片段索引。
- 本 manifest 是修复进度的单一入口；官方核对证据仍由 `wikidot-syntax-checklist.md` 与各章 `*-verification.md` 承载。
- **面向 AI 读写闭环的后续优先级**：继续修复高影响缺口（内核/适配层按性质分流）；把已修复行为同步为参考指南与测试；建立可机读的规则/能力投影（规则 ID、错误→重锚片段、已修复/残留限制状态）；再把投影接入 Skill/Gate，使 AI 写作时能先查规则、再渲染验证、失败后重锚。
