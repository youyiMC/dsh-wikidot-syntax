# Social bookmarking 核对记录

- **官方页面**：<https://www.wikidot.com/doc-wiki-syntax:social-bookmarking>
- **核对日期**：2026-12-23
- **插件工具**：`wikidot_render`、`wikidot_syntax_reference`（`chapter: "social-bookmarking"`）
- **ftml 版本**：1.42.1 基线（提交 `3ea7d6d`）+ 本地修复补丁（含 `FIX-020`）

## 结论

已核对 `[[social]]` 默认按钮列表、`[[social digg,furl,del.icio.us,facebook]]` 选择形式及官方服务清单。
`FIX-020` 已实现当前官方页面列出的 13 个服务的图标与外链生成；旧 17 服务清单中的 4 个停用服务保持 warning 边界。全量 **341 个 JavaScript 测试全部通过**。

## 官方规则

- `[[social]]` 无参数显示默认 social bookmarking 按钮集合；页面给出等价的完整服务清单：`blinklist,blogmarks,connotea,del.icio.us,digg,fark,feedmelinks,furl,linkagogo,newsvine,netvouz,reddit,simpy,spurl,wists,yahoomyweb,facebook`。
- `[[social digg,furl,del.icio.us,facebook]]` 只显示选定服务；逗号分隔，空白可有可无。
- 每个按钮会链接到对应外部 bookmark/submit 服务，并把当前页面 URL/标题作为参数。页面建议放在文章下方或侧栏。
- 这些都是第三方/旧式服务（BlinkList、Delicious、Digg、Furl、Reddit 等），本轮未验证它们当前是否在线。

## FIX-020：social block 解析与图标外链生成

- 新增 `ftml/src/parsing/rule/impls/block/blocks/social.rs` 与 `BLOCK_SOCIAL`（`BLOCK_RULES` 长度 67），支持 `[[social]]` 与 `[[social digg,reddit,...]]`。
- 解析为 `<span class="social">`，内含每个服务的图标 `<img>` 与分享 `<a>`；icon 使用 `https://www.wikidot.com/common--images/social/<icon>`。
- 使用当前 `PageInfo.site/category/page/title` 拼接页面 URL，并进行查询参数百分号编码；各服务使用官方页面提取的 submit/share URL 模板。
- 当前页面列出并实现 13 个服务：blinklist、blogmarks、del.icio.us、digg、fark、feedmelinks、furl、linkagogo、newsvine、netvouz、reddit、yahoomyweb、facebook。`delicious`、`link-a-gogo`、`yahoo` 作为别名接受。
- 旧官方等价列表中的 connotea、simpy、spurl、wists 当前页面已无对应图标/可用服务；请求这些或任意未知名称会产生 `block-social` / `block-malformed-arguments` warning 并跳过，列表中其他已知服务继续渲染。
- 无参数 `[[social]]` 使用上述 13 个当前服务；行内使用正常；代码块内保持字面。
- 插件删除 `social-bookmarking/not-supported` conformance 与 `countSocialBlocks` 扫描。
- 新增 Rust 测试 `social_block_renders_selected_icons_and_encoded_share_urls`；插件 social 测试更新为默认 13 个、选择列表、编码链接、未知服务 warning、多个块与代码隔离。

## 仍待运行时 / 外部确认

- 第三方服务（BlinkList、Delicious、Digg、Furl、Reddit 等）可能已停用；本实现只核对 URL/图标可访问，不验证分享提交是否仍被对方接受，也不执行网络提交。
- 页面分享 URL 依据当前传入的 `PageInfo` 构造；若站点使用自定义域名或特殊路由，需要调用方提供准确站点信息。
- 旧清单中的 connotea、simpy、spurl、wists 仍未实现。

## 验证命令

```powershell
node --test --test-isolation=none
```

当前全量 341 项测试通过，包含 FIX-020 默认/选择/行内/含空格/未知服务/多个块、编码 URL、代码块隔离、参考说明以及前面三十一章回归。
