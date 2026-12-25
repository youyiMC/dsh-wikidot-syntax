# Wikidot 长文翻译保真测试（2026-12-25）

## 输入输出

- 输入：`测试外语文本.txt`（SCP 基金会英文分站长文，1346 行）
- 输出：`测试外语文本_中文翻译.txt`（同 1346 行，用于复制到 Wikidot 沙盒站对照）
- 翻译方式：逐行替换人类可读文本，保留所有 Wikidot 标记、URL、include 参数、HTML/CSS、代码、变量、缩进与换行。
- 仅翻译散文/标题/对话/标签/caption/表格内容，不翻译页面名、图像附件名、URL、技术标识符和需要保留的专名。

## 语法保真验证（helper 直接解析全文）

- 行数一致：1346 = 1346；实际替换 425 行（工作区使用 CRLF/LF 行尾规范化不影响文本内容）。
- 结构元素计数完全一致（除 `text` 节点数量因中文分词/标点合并变化外）：`container`、`list`、`table`、`line-break`、`link`、`footnote`、`user`、`raw`、`style`、`module`、`horizontal-rule` 等全部相同。
- 将相邻 `text` 节点归一化后，原稿与译稿的 AST 结构逐节点相等。
- 关键语法片段计数一致：`[[include` 11/11、`[[module` 2/2、`[[image` 3/3、`[[footnote` 5/5、`[[[SCP-` 7/7、`[[/div]]` 41/41、`[[size` 6/6、`[[span` 4/4。
- 没有出现任何原稿没有的新 warning 类型/规则。

## Warning 差异说明

- 原稿：69 条 warning；译稿：48 条 warning。
- 原稿比译稿多出：`strikethrough-dash` / `rule-failed` 7 对与 `dash` / `rule-failed` 7 对——来自英文散文中作为破折号使用的 `--` 组合；中文译文改用中文破折号/标点后不再触发这些英语文本层的 dash 尝试。
- 其余 warning 计数一致：`block-include` / `invalid-include` 11、`fallback` / `no-rules-match` 40→33（正好减少的 7 条与上述 dash 对对应）、`block-image` / `block-malformed-arguments` 3、`link-triple-new-tab` / `end-of-input` 1。
- 这些 warning 大多来自该长文原有的未展开 include/模块模板或原稿已有标记；非翻译引入。

## 结论

本轮翻译测试未发现对 Wikidot 代码结构的破坏；下一阶段由用户在 Wikidot 沙盒站粘贴译稿做页面级对照。

## Wikidot 沙盒站实测结果（用户反馈，2026-12-25）

用户将译稿粘贴到 SCP 基金会主站沙盒站，与中分已有翻译版和英分原版对照后反馈：

- 除中分译者自己的少量重排版和机翻用词出入外，其余页面呈现全部一致；
- 未观察到翻译导致的 Wikidot 语法/布局破坏。

这确认了本插件的“复制 Wikidot 源码 → AI 翻译 → 输出可粘贴 Wikidot 源码”端到端使用场景可行。

2026-12-25 后续：第二份长文（`测试外语文本2.txt`）的翻译也通过沙盒对照。两次均过关；用户指出模型对 SCP 临床腔理解不足会使翻译略生硬，但这属于模型翻译/文风层，不属于插件语法层。本插件不处理或改写文风（作者使用独立文风插件）。
