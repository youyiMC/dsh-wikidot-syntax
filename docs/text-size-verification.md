# Text Size 核对记录

- **官方页面**：<https://www.wikidot.com/doc-wiki-syntax:text-size>
- **核对日期**：2026-12-22
- **插件工具**：`wikidot_render`、`wikidot_syntax_reference`（`chapter: "text-size"`）
- **ftml 版本**：1.42.1 基线（提交 `3ea7d6d`）+ 本地修复补丁（含 FIX-029）
- **结构化样例**：[text-size.json](../test/fixtures/text-size.json)

## 结论

官方页面的两个章节——**Relative text sizes** 和 **Absolute text sizes**——各 8 个示例，
共 16 条源码规则全部通过。`[[size ...]]...[[/size]]` 的嵌套也通过了 AST 与 HTML 核对。

ftml 的输出与官方页面在尺寸值、文本和 `<span style="font-size: ...">` 语义上完全一致，仅有两处格式差异：

- ftml 在冒号后多一个空格，例如 `font-size: 80%;` 对应页面的 `font-size:80%;`；
- ftml 把它们包在 `<p>` 中，官方表格只展示行内结果。

## 官方示例逐项核对

### Relative text sizes

| # | 官方输入 | 官方页面输出 | `wikidot_render` 的 HTML |
|---|---|---|---|
| 1 | `[[size smaller]]smaller text[[/size]]` | `<span style="font-size:smaller;">smaller text</span>` | `<p><span style="font-size: smaller;">smaller text</span></p>` |
| 2 | `[[size larger]]larger text[[/size]]` | `<span style="font-size:larger;">larger text</span>` | `<p><span style="font-size: larger;">larger text</span></p>` |
| 3 | `[[size 80%]]80% of current size[[/size]]` | `<span style="font-size:80%;">80% of current size</span>` | `<p><span style="font-size: 80%;">80% of current size</span></p>` |
| 4 | `[[size 100%]]100% of current size[[/size]]` | `<span style="font-size:100%;">100% of current size</span>` | `<p><span style="font-size: 100%;">100% of current size</span></p>` |
| 5 | `[[size 150%]]150% of current size[[/size]]` | `<span style="font-size:150%;">150% of current size</span>` | `<p><span style="font-size: 150%;">150% of current size</span></p>` |
| 6 | `[[size 0.8em]]80% of current size[[/size]]` | `<span style="font-size:0.8em;">80% of current size</span>` | `<p><span style="font-size: 0.8em;">80% of current size</span></p>` |
| 7 | `[[size 1em]]100% of current size[[/size]]` | `<span style="font-size:1em;">100% of current size</span>` | `<p><span style="font-size: 1em;">100% of current size</span></p>` |
| 8 | `[[size 1.5em]]150% of current size[[/size]]` | `<span style="font-size:1.5em;">150% of current size</span>` | `<p><span style="font-size: 1.5em;">150% of current size</span></p>` |

### Absolute text sizes

| # | 官方输入 | 官方页面输出 | `wikidot_render` 的 HTML |
|---|---|---|---|
| 9 | `[[size xx-small]]xx-small text[[/size]]` | `<span style="font-size:xx-small;">xx-small text</span>` | `<p><span style="font-size: xx-small;">xx-small text</span></p>` |
| 10 | `[[size x-small]]x-small text[[/size]]` | `<span style="font-size:x-small;">x-small text</span>` | `<p><span style="font-size: x-small;">x-small text</span></p>` |
| 11 | `[[size small]]small text[[/size]]` | `<span style="font-size:small;">small text</span>` | `<p><span style="font-size: small;">small text</span></p>` |
| 12 | `[[size large]]large text[[/size]]` | `<span style="font-size:large;">large text</span>` | `<p><span style="font-size: large;">large text</span></p>` |
| 13 | `[[size x-large]]x-large text[[/size]]` | `<span style="font-size:x-large;">x-large text</span>` | `<p><span style="font-size: x-large;">x-large text</span></p>` |
| 14 | `[[size xx-large]]xx-large text[[/size]]` | `<span style="font-size:xx-large;">xx-large text</span>` | `<p><span style="font-size: xx-large;">xx-large text</span></p>` |
| 15 | `[[size 7px]]text size 7 pixels[[/size]]` | `<span style="font-size:7px;">text size 7 pixels</span>` | `<p><span style="font-size: 7px;">text size 7 pixels</span></p>` |
| 16 | `[[size 18.75px]]text size 18.75 pixels[[/size]]` | `<span style="font-size:18.75px;">text size 18.75 pixels</span>` | `<p><span style="font-size: 18.75px;">text size 18.75 pixels</span></p>` |

## 页面正文规则与容错核对

- **可嵌套**：`[[size 150%]]outer [[size smaller]]inner[[/size]] end[[/size]]` 产生两个嵌套的
  `container.type = "size"` AST 节点，HTML 为
  `<p><span style="font-size: 150%;">outer <span style="font-size: smaller;">inner</span> end</span></p>`。
- **数字限制**：数字部分只能有 1–5 个字符，可含一个小数点；单位仅限 `em`、`%`、`px`。
  `18.75px` 和 `0.8em` 通过；`123456px`、`12pt`、`12PX` 和无单位的 `120` 不通过。
- **前后空白**：`[[size  12px  ]]` 仍被视为合法的 `12px`，因为 Wikidot 的旧解析器会先 trim 参数。
- **旧解析器补充**：官方页面没有列出 `medium`，但
  [Wikidot 的 Text_Wiki Size 解析器](https://github.com/scpwiki/text_wiki/blob/master/Text/Wiki/Parse/Default/Size.php)
  允许它，因此修复后的内核校验接受 `medium`，并在参考说明中明确标注“页面未列出、旧解析器接受”。
- **未闭合与错配**：未闭合的 `[[size 120%]]` 会保留为原文，`warnings` 中出现 `block-size`；
  不会产生错误的尺寸容器，也不会触发 `conformance` 发现。
- **代码块内**：`[[code]]` 内原样展示的 `[[size 12pt]]` 不会被误报为非法尺寸节点。

## FIX-029：Text Size 参数校验移入 ftml 内核

- 原 ftml 的 `block-size` 不校验参数，会为 `12pt`、`2vh`、`huge`、`123456px` 等非法值生成带 `font-size` 的 span 且不警告。
- 修改 `ftml/src/parsing/rule/impls/block/blocks/size.rs`：在解析 `[[size ...]]` header 时按官方规则校验（9 个合法关键词含旧 `medium`；数字部分 1–5 字符，可含一个小数点，单位仅小写 `em`/`px`/`%`；参数先 trim）。
- 非法值现在返回 `BlockMalformedArguments`：整个 size block 回退为字面文本，`warnings` 中出现 `rule: "block-size"` 的非致命 warning，不再生成 `font-size` span。
- 插件侧同步：删除 `text-size/size-value` conformance 与 `isAllowedTextSize` 源码侧校验；reanchor 新增特化 `text-size-value` 并指向 `text-size` 参考。
- 新增 Rust 内核测试 `size_block_validates_documented_values_in_the_kernel`；更新 `ftml/test/size/basic/tree.json` 并新增 `errors.json`（非法 `12pt`/`2vh` 的回退结果）。
- 合法值（含大小写检查）行为与 16 个官方示例保持不变，且无 warning/conformance。

## 验证命令

在插件目录运行：

```powershell
node --test --test-isolation=none
```

加入后续章节后的当前全量 341 个 JavaScript 测试全部通过，覆盖 Inline Formatting 回归、16 个
Text Size 官方示例、嵌套、AST、FIX-029 内核校验与回退、reanchor、代码块排除、未闭合回退以及参考工具。
