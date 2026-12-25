# Users 核对记录

- **官方页面**：<https://www.wikidot.com/doc-wiki-syntax:users>
- **核对日期**：2026-12-23
- **插件工具**：`wikidot_render`、`wikidot_syntax_reference`（`chapter: "users"`）
- **ftml 版本**：1.42.1 基线（提交 `3ea7d6d`）+ 本地修复补丁（含 `FIX-018`）；适配层 `FIX-019`（userAvatars）

## 结论

官方 `[[user user-name]]` 与 `[[*user user-name]]` 两种形式均被 ftml 解析，行内使用、名称空格/下划线和缺失名称回退已核对。全量 **341 个 JavaScript 测试全部通过**。

## 行为核对

- `[[user michal frackowiak]]` → `<span class="printuser"><a href="http://www.wikidot.com/user:info/michal-frackowiak" onclick="…">michal frackowiak</a></span>`，无 avatar。
- `[[*user michal frackowiak]]` → `<span class="printuser avatarhover">…<img class="small" src="data:image/png;base64,…">…michal frackowiak</a></span>`，显示占位头像。
- 两种形式可嵌入普通文本，周围文字正常。
- `[[user john_doe]]` 保留下划线；`[[user]]` 和 `[[*user]]` 保持字面并产生 `block-user`/missing arguments 警告。
- AST 为 `element: "user"`，含 `name` 与 `show-avatar`（false/true）。

## ftml 差异 / 待整合

- **Profile URL（FIX-018 已修复）**：原 ftml 输出相对 `/user:info/michal frackowiak`；现修改 `ftml/src/render/handle.rs`，根据用户名生成官方风格绝对 URL：空格变 `-`、ASCII 字母小写、已有下划线保留，且同时更新 `UserInfo.user_slug` 与 `user_profile_url`。`[[user john_doe]]` 保留下划线；显示名不被改写。真实用户页面路由/用户是否存在仍需要站点运行时。
- **Avatar（FIX-019 适配层）**：官方页面显示真实 buddy icon URL（avatar.php?userid=…）；ftml 的 `*user` 输出内嵌 base64 占位图。新增 `lib/user-avatars.js`，`wikidot_render` 接受可选 `userAvatars`（用户名/slug → 图片 URL）；仅替换 `*user` 的 avatarhover 占位 `src`，键按小写、空格→连字符规范化，未匹配用户保留占位图，URL 按 HTML 属性转义。helper 仍不做真实用户/头像网络查询。
- ftml 的 `onclick` 属于其输出标记；是否允许脚本执行取决于集成时的安全策略。

## 验证命令

```powershell
node --test --test-isolation=none
```

当前全量 341 项测试通过，包含两种 user 形式、FIX-018 绝对 slug URL、FIX-019 userAvatars 替换/转义/未匹配占位/非法参数、行内使用、下划线/大小写用户名、缺失参数与前面三十章回归。
