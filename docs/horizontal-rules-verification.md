# Horizontal Rules 核对记录

- **官方页面**：<https://www.wikidot.com/doc-wiki-syntax:horizontal-rules>
- **核对日期**：2026-12-23（2026-12-23 修复性开发更新）
- **插件工具**：`wikidot_render`、`wikidot_syntax_reference`（`chapter: "horizontal-rules"`）
- **ftml 版本**：1.42.1 基线（提交 `3ea7d6d`）+ 本地补丁 `FIX-001`（上游源码已修改）

## 结论

官方规则“使用四个或更多连字符 `----` 创建水平线”通过。`----`、`-----`、`------`、`----------`
都输出单个 `<hr>`，且 AST 元素为 `horizontal-rule`。本轮结束时全量 **341 个 JavaScript 测试全部通过**。

## 修复性开发：FIX-001

**问题**：原 ftml 的词法规则 `triple_dash = "-"{3,}` 会把行首 `---` 也识别为横线，而官方页面要求四个或更多连字符。

**修复**：

- 修改 `ftml/src/parsing/lexer.pest`：`triple_dash` 由 `{3,}` 改为 `{4,}`。
- 新增 ftml 内核回归测试 `horizontal_rule_requires_at_least_four_dashes`。
- 以 `misc/hr` 为目标刷新 AST 快照；`---` 行由 `horizontal-rule` 改为普通段落文本。后续 `FIX-031` 收紧 em dash 空格规则后，它保持字面 `---` 并产生 dash fallback warning。
- 移除插件中不再需要的 `horizontal-rules/too-few-dashes` conformance 规则和源码扫描。
- 重建并安装 `plugins/dsh-wikidot-syntax/bin/wikidot-ftml.exe`。

## 官方示例与修复后边界

| 输入 | 修复后结果 |
|---|---|
| `----`、更长连字符行 | `<hr>`；AST `horizontal-rule`；无警告、无 conformance |
| `Before\n----\nAfter` | `<p>Before</p><hr><p>After</p>` |
| `---` | `<p>---</p>`；普通段落文本，不再是横线，也无 conformance；fallback warning 提示 dash 未匹配 |
| `---\n\n---` | 两个普通段落，均不产生 `<hr>` |
| `[[code]]\n---\n[[/code]]`、`@@---@@` | 保持代码/字面文本，不产生 `<hr>` |
| `Before ---- after`、` ----` | 不是横线（必须从行首开始） |
| `--`、`-` | 不是横线；`--` 仍按排版规则转 em dash 并触发 em-dash finding |
| `----   `、`---- text` | ftml 会把后接空白/文字当作新的段落内容；参考说明要求横线独立成行 |

## 仍保留的 ftml 差异

- **尾部内容**：ftml 会把 `---- text` 解析为 `<hr><p> text</p>`；文档只说明用四个以上连字符创建横线，参考说明推荐把横线放在独立行。
- **HTML 序列化**：ftml 输出 HTML5 `<hr>`；官方页面旧 HTML 可能写成 `<hr />`，语义相同。

## 验证命令

```powershell
node --test --test-isolation=none
```

当前全量 341 项 Node 测试通过，覆盖官方规则、4+ 连字符、三连字符普通文本、行首/行内边界、空行分隔、代码/raw 隔离及前九章回归。

```powershell
# 本地 Rust 工具链（设置 CARGO_HOME/RUSTUP_HOME/CARGO_TARGET_DIR/TMP/TEMP 后）
cargo test --manifest-path ftml\Cargo.toml --no-default-features --features html --lib horizontal_rule_requires_at_least_four_dashes
cargo build --manifest-path plugins\dsh-wikidot-syntax\native\Cargo.toml --release
```
