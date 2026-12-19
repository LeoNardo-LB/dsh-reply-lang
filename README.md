# dsh-reply-lang

DeepSeek Harness 插件：让模型用指定语言**思考**（reasoning 通道）与**回复**，默认跟随系统语言。

## 它解决什么

DeepSeek 带 tools 时 `reasoning_content` 会回传进上下文，英文推理块一旦占多数就自我强化（见 [deepseek-ai/DeepSeek-V3#1826](https://github.com/deepseek-ai/DeepSeek-V3/issues/1826)）。固定提示是软信号；本插件把提醒**贴在生成点**（经 `agent/pre-step` 注入的独立 `reply-lang-reminder` user 消息），并让你控制它的**频率与强度**。

## 注入时机（插件页可选）

| 模式 | 行为 |
|---|---|
| 自适应（默认） | 每一步前检查上一步模型的思考与回复：其他语言占比 ≤ 阈值 → 一句短提醒；> 阈值 → 强提醒 + 纠正（下一步立刻生效） |
| 会话仅一次 | 第一步注入一次强提醒 |
| 每个用户回合 | 每回合开头一次强提醒（含工具循环中的插话） |
| 每次工具调用后 | 每步一次强提醒，约束最强、开销最大 |
| 固定间隔 | 回合内每 N 个模型步一次强提醒 |

提醒不走 DSH 的 runtime-context 快照：插件在 `agent/pre-step` 里往本步消息追加一条独立的 `user/message`（`source.kind = reply-lang-reminder`，`form: snapshot`，`source.sections` 只含我们自己的文本），不会夹带 working-directory、sandbox 等无关上下文。文本没变不重复注入（各模式的标记决定何时变）；自适应在漂移时会每步重复「强提醒 + 纠正」，用于计数。

- 连续失效豁免：不管提醒是短提醒还是强提醒，只要连续 N 次（默认 3，插件页「失效豁免」可改，0 关闭）提醒后模型的思考或回复仍偏离目标语言，就对该会话停止注入提醒（静默）；一旦某次输出回到目标语言，计数清零、豁免自动清除，再偏离时重新提醒。

## 语言

- 思考语言与回复语言分别设置；`auto` 读取系统语言：`LC_ALL` > `LC_MESSAGES` > `LANG` → Linux `/etc/locale.conf` → ICU 区域设置（Windows / macOS 走这条）。
- 偏离判定按目标书写系统统计：中文=汉字，日语=汉字+假名，韩语=谚文，俄语=西里尔，阿拉伯语=阿拉伯字母，其余=拉丁字母。目标字母按字计、非目标字母按**词**计（一个标识符只算一次），其他语言占比高于阈值即视为偏离（阈值默认 0.4）。
- 回合边界只认你真正输入的消息（含工具循环中的插话）；DSH 每步注入的 runtime-context / time-context 等 `user/message` 不算。

## 文案

四段文案（系统提示句 / 短提醒 / 强提醒 / 纠正）均可在插件页编辑，支持 `{{thinking}}` 与 `{{reply}}` 占位符，保存后立即生效。

## 效果面板

插件页底部显示最近 8 个会话最近 20 块 reasoning 的目标语言占比与注入强度；会话名取宿主 sessionTitle 快照，子 agent 会话没有 session/title，回退读 subagent/descriptor 的 label；数据来自 Host 的只读端点 `/plugins/dsh-reply-lang/stats`，仅本机可访问，重启后清空。

## 限制

- 单次 completion 内部无法注入；自适应紧跟最后一条 assistant 消息判定，漂移最早在下一步收到 `reply-lang-reminder` 消息的纠正。
- 字符统计会把代码与标识符算作“偏离”，因此漂移阈值默认 0.4（插件页可改），按“其他语言占比 > 阈值”判定。
- 效果数据是派生缓存，会话日志才是真相源。

## 安装

`plugin_manager` → `install_bundle` → `github:LeoNardo-LB/dsh-reply-lang`，要求 DSH `^0.3.0-rc.3`。

## 开发

```sh
pnpm install
pnpm test        # vitest
pnpm typecheck   # tsc --noEmit
pnpm build       # tsc + esbuild(client) + tsc(client types)
```

MIT
