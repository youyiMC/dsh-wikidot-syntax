# Images 核对记录

- **官方页面**：<https://www.wikidot.com/doc-wiki-syntax:images>
- **核对日期**：2026-12-23
- **覆盖子项**：Images、Single images、Gallery of images
- **插件工具**：`wikidot_render`、`wikidot_syntax_reference`（`chapter: "images"`）
- **ftml 版本**：1.42.1 基线（提交 `3ea7d6d`）+ 本地修复补丁（含 `FIX-006`、`FIX-007`、`FIX-008`）

## 结论

Single images 的主要官方语法与属性通过，`FIX-008` 已支持本地图片尺寸预设；`FIX-006` 已支持 Gallery 的显式逐图列表并生成 gallery 容器与图片元素。空列表自动枚举、order/viewer/LightBox 等运行时行为仍显式记录。
全量 **341 个 JavaScript 测试全部通过**。

## Single images 已验证

- `[[image http://www.example.com/image.jpg]]` → `<img src="..." class="image" crossorigin>`。
- `link`（wiki 页面、URL、`*` 新窗口、`#`、`#anchor`）、`alt`、`title`、`width`、`height`、`style`、`class` 均有效。
- 对齐前缀 `[[=image ...]]`（居中）、`[[<image ...]]`（左）、`[[>image ...]]`（右）、`[[f<image ...]]`（左浮动）、`[[f>image ...]]`（右浮动）生成对应 `image-container align*` / `float*`。
- 本地文件名生成 `https://wikidot.wjfiles.com/local--files/<page>/<file>`；`/another-page/exampleimage.jpg` 生成跨页附件 URL。

## FIX-006：Gallery of images 显式列表

- 新增 `ftml/src/parsing/rule/impls/block/blocks/gallery.rs` 与 `BLOCK_GALLERY`（注册到 `BLOCK_RULES`，长度 66）：解析 `[[gallery size="..."]] … : source alt="..." link="..." … [[/gallery]]`。
- 每个 `: image-source ...` 列表项解析为 `Element::Image`，组合进带 `class="gallery"` 的 `Element::Container(Div)`；gallery `size` 会传给每张图作为预览 preset（默认 `thumbnail`），逐图支持 `alt` 与 `link`（`*` 前缀生成新窗口链接）。
- 显式列表只允许本地/跨页 attachment 源；URL 源（例如 `: http://...`）产生 `block-gallery` / `block-malformed-arguments` 警告并跳过。
- 空列表（没有 `: ...` 项）表示“自动列出当前页面图片附件”；parser 无法枚举附件，因此输出空 `<div class="gallery"></div>` 并产生 `block-gallery` / `not-supported-mode` warning。
- `order`、`viewer`/LightBox、排序和附件自动枚举尚未实现；这些运行时行为不会伪装成已支持。
- 新增 Rust 测试 `gallery_parses_explicit_image_list_into_a_container_of_images`；插件 images 测试覆盖显式列表、链接/alt、默认 size、URL 源拒绝、空 gallery warning 与代码块隔离。
- 插件删除 `images/gallery-not-supported` conformance 与 `countImageGapPatterns` 的 gallery 计数；`:first`/`flickr:` 的 `images/special-sources-not-resolved` 继续保留。

## FIX-008：本地图片 size 预设

- 修改 `ftml/src/render/html/element/image.rs`：本地附件（当前页/跨页）且 `size` 为 `square`、`thumbnail`、`small`、`medium` 时，生成官方 `local--resized-images` 路径：`…/local--resized-images/<page>/<file>/<size>.jpg`（即使是 PNG 源，Wikidot 的预览文件也是 `.jpg`）。
- 此时移除不生效的 `size="..."` 属性；若没有显式 `alt`，默认 `alt` 使用文件名；显式 alt 保持不变。
- `width` / `height` 及外部 URL 的 `size` 行为保持原样：外部图片不做缩放，文档说明 size 仅对本地图片/Flickr 生效。
- Flickr 专用 `medium640` / `large` / `original` 仍未支持自动缩放；`:first` / Flickr 源解析已由下方 FIX-007 的 `imageSources` 适配处理。
- 新增 Rust 测试 `wikidot_local_image_size_presets_use_resized_url_and_default_alt`（square、跨页 medium、默认/显式 alt、外部 URL）；插件 images 测试更新。

## FIX-007：`:first` / `flickr:` 特殊图像源适配

- 新增 `lib/special-images.js`；`wikidot_render` 接受可选 `imageSources` 对象（特殊 token → 具体图片 URL，例如 `{":first":"first.jpg"}` 或 `{"flickr:83001279":"https://live.staticflickr.com/...jpg"}`）。
- 映射命中时同步替换 AST 中 `file1` 图像源为 `{type:"url", data:...}`，并替换渲染 HTML 的 `src`（也匹配 FIX-008 生成的 resized placeholder URL）；URL 属性正确转义。
- 未映射的 `:first`/`flickr:` 保持原 attachment 路径占位，插件 conformance `images/special-sources-not-resolved` 按 AST 中剩余数量报告（代码块内不计入）。
- `:first` 的附件顺序/Flickr 的公开/私有图像信息仍由调用方提供；插件不查询页面附件或 Flickr API，不自动生成 Flickr 原图链接（可显式提供 `link`）。Flickr 专用 `medium640`/`large`/`original` 仍取决于提供的 URL。

## 已标注的 ftml 限制

| 官方功能 | ftml 实际行为 | 处理 |
|---|---|---|
| `[[gallery ...]]` 空列表 / order / viewer | 自动附件枚举、排序、LightBox 等运行时行为未实现；空列表输出空 gallery + `block-gallery`/`not-supported-mode` warning | parser 已支持显式逐图列表；运行时限制记录于参考说明 |
| 来源 `:first`、`flickr:83001279` | 需页面附件/Flickr 数据；未提供 `imageSources` 时仍为附件路径占位 | 已提供适配；未映射时 `[images/special-sources-not-resolved]` |

Gallery 的显式列表、逐图 link/alt、size preset 已支持；空内容自动取附件、order/viewer 和 LightBox 仍待运行时补强，并已写入 `images` 参考说明。

## 验证命令

```powershell
node --test --test-isolation=none
```

当前全量 341 项测试通过，包含单图、属性、链接、各类对齐、本地附件 URL、FIX-008 resized-images 输出、FIX-006 gallery 显式列表/空列表/URL 拒绝、FIX-007 `imageSources` 映射/未映射 finding/AST 更新/转义及前面十六章回归。
