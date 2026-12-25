# Wikidot 第二份长文翻译保真测试（2026-12-25）

## 输入输出

- 输入：`测试外语文本2.txt`（462 行，含 `[[collapsible]]`、`[[include]]` 参数、MediaWiki 外部图片、引用块、脚注标记、表格/时间线、license box 等）
- 输出：`测试外语文本2_中文翻译.txt`（462 行，195 行替换为中文）
- 翻译只替换人类可读文本；Wikidot/HTML/CSS、include 参数名、URL、链接目标、缩进、空行、红acted `█` 字符、破折号标记 `--...--` 等均保留。

## 语法保真验证

- 行数一致：462 / 462；替换 195 行；
- 归一化文本节点及可翻译显示属性后，原稿与译稿 AST 相等；
- 非文本结构元素计数一致；`html-blocks` 原始块一致；
- warning 数量与类型均一致：**66 / 66**；
  - `block-include` / `invalid-include`：14 / 14
  - `fallback` / `no-rules-match`：43 / 43
  - `strikethrough-dash` / `rule-failed`：1 / 1
  - `dash` / `rule-failed`：1 / 1
  - `block-align-center` / `end-of-input`：2 / 2
  - `block-image` / `block-malformed-arguments`：1 / 1
  - `bold` / `end-of-input`：4 / 4
- **没有新增 warning 类型**，也没有 warning 数量变化。

## 结论

第二次长文翻译未发现对 Wikidot 标记结构的破坏；译稿可供用户在 Wikidot 沙盒站做页面级对照实验。

## 沙盒对照结果（用户反馈，2026-12-25）

第二次也通过 SCP 主站沙盒站对照。两次实验均通过；用户指出唯一不足是模型对 SCP 临床腔理解不足导致翻译略生硬，不是 Wikidot 语法或布局问题。文风、临床腔与翻译风格由作者单独的文风插件负责，本插件不改写文风。
