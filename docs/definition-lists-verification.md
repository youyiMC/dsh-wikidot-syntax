# Definition Lists 核对记录

- **官方页面**：<https://www.wikidot.com/doc-wiki-syntax:definition-lists>
- **核对日期**：2026-12-23
- **插件工具**：`wikidot_render`、`wikidot_syntax_reference`（`chapter: "definition-lists"`）
- **ftml 版本**：1.42.1（提交 `3ea7d6d`，上游源码未修改）

## 结论

官方两条示例全部通过：基本定义列表输出 `<dl><dt>…</dt><dd>…</dd>…</dl>`；使用 ` _` 的续行输出同一个 `<dd>` 内的 `<br>`。全量 **341 个 JavaScript 测试全部通过**。

## 官方示例核对

基本输入：

```text
: Item 1 : Something
: Item 2 : Something else
```

输出：

```html
<dl><dt>Item 1</dt><dd>Something</dd><dt>Item 2</dt><dd>Something else</dd></dl>
```

续行输入：

```text
: Item 1 : Something _
another line
: Item 2 : Something else
```

输出：

```html
<dl><dt>Item 1</dt><dd>Something<br>another line</dd><dt>Item 2</dt><dd>Something else</dd></dl>
```

## 额外核对

- 三项及更多 `: 术语 : 定义` 行合并到同一个 `<dl>`。
- 术语和定义都支持普通行内格式，例如 `: **Term** : //definition//` 生成 `<dt><strong>Term</strong></dt><dd><em>definition</em></dd>`。
- 缺少空格的 `:Item :Def`、只有一个冒号字段、空术语/空定义、前导空格等情况回退为段落文本，不产生错误节点。
- 定义内部的额外冒号（`: Term : a : b`）保留在同一个 `<dd>` 中，不会拆成新术语。
- AST 使用 `definition-list` 元素；每项有 `key`/`key_string` 和 `value`，` _` 续行生成 `line-break` 节点。
- 空行分隔的两组定义会分别生成两个定义列表。

## 验证命令

```powershell
node --test --test-isolation=none
```

当前全量 341 项测试通过，覆盖官方两条示例、三项列表、行内格式、畸形回退、定义内冒号以及前十一章回归。
