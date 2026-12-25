# Block formatting elements 核对记录

- **官方页面**：<https://www.wikidot.com/doc-wiki-syntax:block-formatting-elements>
- **核对日期**：2026-12-23
- **覆盖子项**：Block formatting elements、Left/right/centered/justified、Custom div blocks
- **插件工具**：`wikidot_render`、`wikidot_syntax_reference`（`chapter: "block-formatting-elements"`）
- **ftml 版本**：1.42.1（提交 `3ea7d6d`，上游源码未修改）

## 结论

四种对齐块、单行居中、Custom div blocks 及 span 均通过；ftml 原生支持。全量 **341 个 JavaScript 测试全部通过**。

## Left, right, centered and justified

- `[[<]]...[[/<]]` → `<div style="text-align: left;"><p>...</p></div>`
- `[[>]]...[[/>]]` → `<div style="text-align: right;">...`
- `[[=]]...[[/=]]` → `<div style="text-align: center;">...`
- `[[==]]...[[/==]]` → `<div style="text-align: justify;">...`
- `= Centered line` → `<div style="text-align: center;">Centered line</div>`。
- 全部对齐标签无警告、无 conformance；标签需独立成行，不能有尾随空格。

## Custom div blocks

- `[[div class style data-*]]` 输出 HTML div；`span` 支持 `class`、`style`、`data-*`。
- div 可嵌套并保留内部段落。
- `[[div_ ...]]` 下划线形式裁剪周围空白：`Before\n[[div_ class="x"]]\nA\n[[/div_]]\nAfter` → `<p>Before</p><div class="x">A</div><p>After</p>`。
- 用户 ID 添加 `u-` 前缀且不重复：`[[div id="myCarousel"]]` → `id="u-myCarousel"`。
- `~~~~` 清浮动行输出 `<div style="clear:both; height: 0px; font-size: 1px"></div>`。

## ftml 差异记录

- 官方允许属性为 div 的 `id`、`class`、`style`、`data-*`；ftml 会过滤 `onclick` 等事件处理器，但接受一些官方列表之外的普通属性（例如 `title`）。参考说明要求仅使用官方列表中的属性。
- ftml 接受行内 div（官方要求标签独立成行），CSS 布局效果与浏览器/主题有关；本轮验证的是生成结构和样式属性。

## 验证命令

```powershell
node --test --test-isolation=none
```

当前全量 341 项测试通过，包含对齐块、单行居中、div/span 属性、嵌套、underscore 空白裁剪、ID 前缀、清浮动以及前二十一章回归。
