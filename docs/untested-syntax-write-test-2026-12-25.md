# 未测语法写作测试页（2026-12-25）

- 输出：`DSH插件_未测语法写作测试.txt`
- 目的：由用户粘贴到 Wikidot 沙盒站，验证 AI 能否用此前未做浏览器级实测/未覆盖的语法正确写出说明性页面。
- 每节先介绍该功能的预期效果，再用该语法本身展示说明文字。

## 覆盖项目

1. Table of Contents（`[[toc]]`、`++` 标题和锚点）
2. Collapsible（自定义 show/hide、默认折叠、`folded="no"`、`hideLocation="both"`）
3. Tab view（三个 `[[tab]]` 面板及切换）
4. Foldable List Container（三层嵌套列表、`[# 占位链接]`、`[*URL 标签]`）
5. Math / MathJax（块公式、编号、`type="align"`、行内公式、`[[eref eqdemo]]`）
6. Code Blocks（普通 `[[code]]` 字面内容、`type="php"` 高亮、`/code` 与 `/code/2` 独立地址说明）
7. HTML Blocks（带样式的原始 HTML iframe）
8. Raw Embed（`[[embed]]` 原始 HTML）
9. Standalone Buttons（print/source/history 与可选的 set-tags 测试按钮）
10. Social Bookmarking（`[[social digg,reddit]]`）

需真实附件/Flickr 数据的 Gallery 自动枚举、order/viewer/LightBox、file、`:first`、Flickr 来源不包含在纯文本测试页中；第 11 节给出说明。

## 本地校验结果

- 使用本地 helper 解析生成的测试页：退出码 0，**0 条解析 warning**；
- 识别到 TOC、collapsible、tabs、foldable-list-container、MathML、legacy div.code、4 个 standalone anchor、1 个 social 容器、2 个 HTML block placeholder；
- 用户已在 SCP 主站 Wikidot 沙盒站验证：写测试页显示正常；其中未确定的 `[[embed]]`、standalone buttons、tag-update button、`[[social digg,reddit]]` 也均正常显示。**写作测试通过。**
