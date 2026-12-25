# Iftags 核对记录

- **官方页面**：<https://www.wikidot.com/doc-wiki-syntax:iftags>
- **核对日期**：2026-12-23
- **插件工具**：`wikidot_render`、`wikidot_syntax_reference`（`chapter: "iftags"`）
- **ftml 版本**：1.42.1 基线（提交 `3ea7d6d`）+ 本地修复补丁；native helper 适配层 `FIX-025`（tags 输入）

## 结论

已核对 `[[iftags ...]] ... [[/iftags]]` 的标签条件语法和求值方式；`wikidot_render` 现可通过可选 `tags` 参数传入真实页面标签（`FIX-025`）。全量 **341 个 JavaScript 测试全部通过**。

## 官方规则

- 页面 tags 为编辑器手工添加的标签，以空格分隔；每个 tag 最多 64 字符，页面 tag 数量无限制。
- 以 `_` 开头的特殊 tag 默认不在 tag cloud 中显示，但可用作 `iftags` 条件；通用 `+`/`-` 条件也可用于 ListPages Module。
- `[[iftags +tag1 -tag2 tag3]] ... [[/iftags]]`：`+tag` 与不带修饰的 `tag` 都要求 tag 存在；`-tag` 要求 tag 不存在。
- 官方例：`[[iftags +science]]...[[/iftags]]`、`[[iftags +bug -fixed]]...[[/iftags]]`。

## ftml 求值行为与 FIX-025

| 输入条件 | 输出 |
|---|---|
| `tags: ["science"]` + `+science` | 条件为真，内容显示（`<p>Science shown.</p>`） |
| `tags: ["bug","fixed"]` + `-bug` | 条件为假，内容消失，AST 为空 |
| `tags: ["bug"]` + `+bug -fixed` | 条件为真，显示内容 |
| `tags: []` + `-bug` | 显式空标签：条件为真，显示内容且无 `page-tags-unavailable` finding |
| 省略 `tags` + `+science` | 使用空标签集：条件为假，内容消失，AST 为空 |
| 省略 `tags` + `-bug` | 使用空标签集：条件为真，内容显示；插件报告 `[iftags/page-tags-unavailable]` |
| 省略 `tags` + `+bug -fixed` | 正向条件为假，整个 block 隐藏 |
| 省略 `tags` + 裸 `science` | 与正向条件相同，隐藏 |

**FIX-025 实现**：

- `native/src/main.rs` 的 Request 新增可选 `tags: Vec<String>`（默认空），并映射为 `PageInfo.tags` 的 Cow 列表。
- `wikidot_render` 的 input schema 新增 `tags: string[]`；省略时仍走默认空标签集并保留 `[iftags/page-tags-unavailable]` 提示，传入数组（包括显式 `[]`）时不再报告该 finding。
- 非数组或含非字符串元素会报 `invalid tags: expected an array of strings`；unknown-argument 校验也接受 `tags`。
- 这属于适配投影层修复，不需要修改 ftml 的 `iftags` 求值代码；真实站点 tag 仍由调用方提供。
- 新增 Node 测试 `FIX-025: tags argument evaluates positive/negative conditions against real page tags`，覆盖正向、负向、组合、显式空数组及非法参数。

## 验证命令

```powershell
node --test --test-isolation=none
```

当前全量 341 项测试通过，包含 tags 正向/负向/组合求值、显式空 tags、默认空集 finding、非法参数、外围文本保留、条件内 Wikitext 格式以及前二十九章回归。
