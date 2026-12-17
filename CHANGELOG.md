# 更新记录

## 0.1.0-dev.1

首个开发版。

- 效果面板改为显示会话标题（`sessionTitle.get` 快照，无标题时回退 id 片段）。
- 漂移阈值默认 0.4（原 0.3）；设置页与 DSH 内置设置页尺寸对齐（行 gap 8、selector padding 14/gap 12、textarea 72/8 10/14 22）。
- 五种注入时机：自适应（默认）、会话仅一次、每个用户回合、每次工具调用后、固定间隔每 N 步。
- 思考语言 / 回复语言分别可配，`auto` 跨平台检测系统语言。
- 四段文案可编辑，`{{thinking}}` / `{{reply}}` 占位符。
- 设置页面板：开关、模式、语言、漂移阈值、文案草稿与保存、最近会话占比。
- Host 只读统计端点 `/plugins/dsh-reply-lang/stats`。

### 修复（开发期）

- `eventAt` 以脱离对象的方式调用导致真实 Session 的事件全部读取失败：现在绑定 `this`，并用依赖 `this` 的 fake Session 做回归测试。
- 回合边界只认 `source.kind === 'user'` 的 `user/message`：DSH 每步注入的 runtime-context / time-context 等不再被误判为新回合。
- 偏离判定改为目标字母按字、非目标字母按词计数，中文推理里夹杂代码标识符不再误判为漂移。