# Comments 核对记录

- **官方页面**：<https://www.wikidot.com/doc-wiki-syntax:comments>
- **核对日期**：2026-12-22
- **插件工具**：`wikidot_render`、`wikidot_syntax_reference`（`chapter: "comments"`）
- **ftml 版本**：1.42.1（提交 `3ea7d6d`，上游源码未修改）

## 结论

官方页面的多行注释示例完全通过：

```text
[!--
This text will not be rendered.
--]
```

`wikidot_render` 返回空 HTML、零警告、零 `conformance` finding，AST `elements` 为空。
全量 **341 个 JavaScript 测试全部通过**。

## 行为核对

| 输入 | 核对结果 |
|---|---|
| 官方多行注释 | HTML `""`，无 AST 元素，无警告 |
| `before [!-- hidden --] after` | `<p>before  after</p>`；注释被移除，两侧空格保留 |
| `[[code]]` 内的 `[!-- visible example --]` | 作为代码原文显示，不当成注释 |
| `@@[!-- visible example --]@@` | 作为 raw 字面文本显示 |
| `before [!-- never closed` | `<p>before [!-- never closed</p>`；`warnings` 包含 `comment` 规则，`conformance` 为空 |
| `<!-- visible -->`（HTML 注释写法） | 不会当作 Wikidot 注释吞掉；文本仍会显示（ftml 还可能应用排版替换） |

参考说明同时说明注释可单行或多行、注释内容不会成为 AST 节点、必须使用方括号形式 `[!-- ... --]`。

## 验证命令

```powershell
node --test --test-isolation=none
```

当前全量 341 项测试通过，覆盖官方示例、单行/空输出、代码/raw 隔离、未闭合回退、HTML 注释差异以及前六章回归。
