# Math 核对记录

- **官方页面**：<https://www.wikidot.com/doc-wiki-syntax:math>
- **核对日期**：2026-12-23
- **覆盖子项**：Math、Equations、Inline math
- **插件工具**：`wikidot_render`、`wikidot_syntax_reference`（`chapter: "math"`）
- **ftml 版本**：1.42.1 基线（提交 `3ea7d6d`）+ 本地修复补丁（含 `FIX-011`、`FIX-012`）；native helper 启用 `mathml` 特性（`FIX-013`）

## 结论

官方块公式示例（带 label）与行内公式示例可解析，LaTeX 源码完整保留；`\begin{...}...\end{...}` 环境写法可用；`FIX-013` 已让 helper 输出静态 MathML。
全量 **341 个 JavaScript 测试全部通过**。

## Equations

- `[[math label1]] ... [[/math]]` → `<div class="wj-math wj-math-block" data-name="label1">`，含公式编号 `<span class="wj-equation-number">` 和隐藏的 `<code class="wj-math-source wj-hidden">`；AST `element: "math"` 保存 `latex-source` 与 `name`。
- 官方长公式示例的 LaTeX 源码逐字保留在 AST，无解析警告、无 conformance。
- `\begin{align}...\end{align}` 写法正常保留。

### FIX-011：`type="..."` 环境属性（已修复）

- 修改 `ftml/src/parsing/rule/impls/block/blocks/math.rs`：从 math block header 中解析 `type="环境"`，保留剩余部分为可选 label。
- 对受支持的 20 个 LaTeX 环境，将 body 包装为等价的 `\begin{环境}...\end{环境}`；`[[math label2 type="align"]]` 同时保留 `name: "label2"` 和环境。
- 官方允许的环境：align、alignat、aligned、alignedat、array、Bmatrix、bmatrix、cases、eqnarray、equation、gather、gathered、matrix、multline、pmatrix、smallmatrix、split、subarray、Vmatrix、vmatrix。
- 未知环境（如 `type="madeup"`）现在回退为字面文本并给出 malformed-arguments 解析警告，不再 silently 当 label。
- 不再对 `type=...` 产生 `math/type-attribute-not-parsed` finding。
- 新增 Rust 内核回归测试 `math_type_attribute_selects_environment_and_preserves_label`。
- 支持环境列表已写入参考说明：align、alignat、aligned、alignedat、array、Bmatrix、bmatrix、cases、eqnarray、equation、gather、gathered、matrix、multline、pmatrix、smallmatrix、split、subarray、Vmatrix、vmatrix。

### FIX-012：`[[eref label]]` 解析为公式编号（已修复）

- 修改 `ftml/src/render/html/context.rs`：`HtmlContext` 增加 equation label → 公式编号映射（首次定义优先）。
- 修改 `ftml/src/render/html/element/math.rs`：渲染带 label 的 math block 时登记编号；`render_equation_reference` 对已定义 label 输出编号（例如 `1`）而非 label 文本；未定义 label 保留原始名称作为回退。
- 修改 `ftml/src/render/html/mod.rs`：HTML 渲染先做一次等式 label 发现，再进行正式渲染，因此前向引用也能解析。`[[eref later]]` 放在 `[[math later]]` 之前仍得到 `1`。
- 编号按文档中所有 block math（含无标签等式）的渲染顺序计数；`data-name` 保留原 label，生成的 marker 类名/结构不变，便于已有 CSS/消费者兼容。
- 新增 Rust 内核测试 `equation_references_resolve_labels_to_numbers_including_forward_references`；刷新 `ftml/test/math/block/output.html` 的预期编号。
- 插件 `equation-reference-not-resolved` conformance 现在只对**未定义 label**报警；已定义 label 不再 finding。范围文案改为 `undefined Math equation labels`。
- 新增插件测试覆盖：已定义 label→编号且无 finding、前向引用、未定义 label 保留字面并报告。

### FIX-013：静态 MathML 输出（本地 helper 启用 ftml `mathml` 特性）

- 修改 `plugins/dsh-wikidot-syntax/native/Cargo.toml`：ftml 依赖由仅 `html` 改为 `["html", "mathml"]`，重新构建 release helper。
- 块公式现在在保留隐藏 LaTeX 源码和编号之外，输出 `<wj-math-ml class="wj-math-ml"><math xmlns="http://www.w3.org/1998/Math/MathML" display="block">…</math></wj-math-ml>`；行内公式输出 `display="inline"`。
- 该 MathML 由 ftml 的 `mathml`（latex2mathml）特性静态生成；支持的浏览器可直接渲染，无需客户端 MathJax 才能看到公式结构。
- **边界**：这不是内嵌 MathJax，也不保证覆盖 MathJax 的全部 TeX 扩展；latex2mathml 不支持的复杂命令可能产生 MathML 内的解析错误文本。隐藏 `<code class="wj-math-source wj-hidden">` 仍保留原始 LaTeX 供复制/调试，视觉细节可用客户端样式或 MathJax 进一步补齐。
- 插件 math 测试新增块/行内 MathML `display="block"`/`display="inline"` 与 `<msup>` 结构断言；Node 全量 341 项通过。

## Inline math

- `[[$ E = mc^2 $]]` 与较长公式输出 `<span class="wj-math wj-math-inline">`，内有隐藏 LaTeX 源码，并保留前后文本与换行。

## 已记录、留待后续统一处理的 ftml 限制

| 官方功能 | ftml 实际行为 | 插件处理 |
|---|---|---|
| MathJax 客户端 | 未内嵌 MathJax JavaScript；`FIX-013` 已启用 ftml 的静态 MathML 生成，浏览器可直接解析标准 MathML；复杂 TeX 扩展/精确 MathJax 视觉兼容仍需客户端 | helper 同时保留隐藏 LaTeX 源码；复杂公式可用 MathJax 进一步补齐 |

注：官方页面 `type="align"` 与 `\begin{align}` 等价；修复后 ftml 两种写法均可解析并生成相同源码环境（`FIX-011`）。

## 验证命令

```powershell
node --test --test-isolation=none
```

当前全量 341 项测试通过，覆盖官方长公式、label、FIX-012 eref 已定义/前向/未定义、type 环境（含 label/未知环境）、begin/end 环境、行内公式、FIX-013 块/行内静态 MathML 标记以及前二十二章回归。
