# 未测语法读测试（2026-12-25）

- 输入：`未测语法读测试.txt`（74 行，用户打乱并改写文本后的读测试素材）
- 输出：`未测语法读测试_中文翻译.txt`（74 行，翻译 17 行）
- 目的：验证 AI 能正确识别各 Wikidot 语法块并把自然语言翻译成中文，而不破坏代码结构。

## 识别的语法实例

- 标题 `+ The Time Machine` → `+ 时间机器`；
- `[[toc]]` 保留；
- 两个 `[[collapsible ...]]`：show/hide 文案翻译，`folded="no"` / `hideLocation="both"` 参数不变；
- `[[tabview]]` 三个 tab：标题 `text1/text2/text3` 翻译为 `文本一/文本二/文本三`，tab 结构不变；
- `[[div class="foldable-list-container"]]`：`sample` → `示例`、`sample website` → `示例网站`，链接标签翻译，URL 和目标不变；
- `[[math eqdemo]]` / `[[math type="align"]]`：LaTeX 公式源码不翻译；
- `[[code]]` 与 `[[code type="php"]]`：代码内容作为字面量原样保留，`**are u ok?** [[[who an i]]]`、PHP 代码均不翻译；
- `[[html]]` 中的 Bilibili iframe HTML 原样保留。

## 语法保真验证

- 74 行 = 74 行，仅 17 行发生翻译改变；
- 本地 helper 解析原稿/译稿：两者均 **0 warning**；
- 归一化可翻译文本属性/节点后，原稿与译稿 **AST 完全相同**；
- 语法块计数一致：TOC 1、collapsible 2、tabview 1、foldable-list-container 1、math 2、code 2、html 1；
- 原始代码/HTML/Math 内容逐项核对未变。

## 结论

读测试素材中的 Wikidot 语法结构被正确识别并保留；译文可供用户在 Wikidot 沙盒站做后续读测试对照。

## 沙盒验证结果（用户反馈，2026-12-25）

用户已将译稿放入 Wikidot 沙盒站验证：翻译正确，代码正常，**读测试通过**。这说明插件能够正确识别这些未测语法块（TOC、collapsible、tabview、foldable-list-container、Math、Code、HTML 等）并在翻译时保留其结构。
