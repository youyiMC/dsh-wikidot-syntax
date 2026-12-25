# Lists 核对记录

- **官方页面**：<https://www.wikidot.com/doc-wiki-syntax:lists>
- **核对日期**：2026-12-23
- **覆盖子项**：Lists、Bulleted Lists、Numbered Lists、Advanced Lists
- **插件工具**：`wikidot_render`、`wikidot_syntax_reference`（`chapter: "lists"`）
- **ftml 版本**：1.42.1（提交 `3ea7d6d`，上游源码未修改）

## 结论

一次性完成 Lists 章节及其三个子项。官方无序/有序列表、缩进嵌套、` _` 续行、混合列表、
`[[ul]]`/`[[ol]]`/`[[li]]` 高级列表、属性、下划线空白裁剪及 `u-` ID 前缀全部通过。
全量 **341 个 JavaScript 测试全部通过**。

## Bulleted Lists

官方源码：

```text
* Bullet 1
* Bullet 2
 * Bullet 2.1
```

`wikidot_render` 输出：
`<ul><li>Bullet 1</li><li>Bullet 2</li><ul><li>Bullet 2.1</li></ul></ul>`。

续行示例：

```text
* Bullet 1 _
 another line
* Bullet 2
 * Bullet 2.1
```

输出 `<ul><li>Bullet 1<br> another line</li><li>Bullet 2</li><ul><li>Bullet 2.1</li></ul></ul>`。
` _` 后不能有别的字符；续行开头的空格保留。

## Numbered Lists

官方源码 `# Item 1`、`# Item 2`、` # Item 2.1` 输出
`<ol><li>Item 1</li><li>Item 2</li><ol><li>Item 2.1</li></ol></ol>`。
`# Item 1 _` 后接 ` another line` 的续行示例也通过。
`*` 与 `#` 可以在同一组列表中混合使用，缩进可产生嵌套。

## Advanced Lists

- 官方 `[[ul]]` + `[[li class="item1" data-toggle="data1"]]` + `[[li style="color: red;"]]`
  嵌套 `[[ol]]` 示例通过；`class`、`data-*`、`style` 均出现在 HTML 与 AST 中。
- `[[ol class="steps" data-step="1" style="color: blue;"]]` 验证了有序列表的相同属性能力。
- 下划线形式 `[[ul_]]`、`[[ol_]]`、`[[li_]]` 会裁剪块周围空白，嵌套示例输出干净的
  `<ul><li>Item 2<ol><li>Item 2.1</li><li>Item 2.2</li></ol></li></ul>`。
- `[[ul id="myAdvancedList"]]` 与已带前缀的 `[[ul id="u-myAdvancedList"]]` 都输出
  `<ul id="u-myAdvancedList">`，不会重复加 `u-`。
- 原生 `*Item`、`#Item` 缺少空格时为普通段落。

## 与 ftml 的渲染差异

- 对原生 `*`/`#` 列表，ftml 把嵌套子列表渲染为外层列表中的后续兄弟节点：
  `...<li>Bullet 2</li><ul>...</ul></ul>`，而规范 HTML 常把子列表放在父 `<li>` 内。
  视觉缩进与 AST 层级仍保留；需要精确控制嵌套 HTML 时应使用 Advanced Lists 的 `[[li]]` 结构。
- 带 `[[ul]]` 但不带下划线的多行源码会在子列表周围保留换行/空格并生成 `<br>`；
  官方建议复杂嵌套时使用下划线形式裁剪，例如 `[[ul_]]`/`[[ol_]]`/`[[li_]]`。

## 验证命令

```powershell
node --test --test-isolation=none
```

当前全量 341 项测试通过，覆盖 Lists 的三个子项、官方示例、续行、属性、空白裁剪、ID 前缀、
边界与前十章回归。
