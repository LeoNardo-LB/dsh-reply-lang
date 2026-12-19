# 更新记录

## 0.1.0-dev.1

首个开发版。

- 配置界面迁至插件页（标准 `plugins.bundle.config`）：按 DSH 官方约定（「自带配置的插件把配置渲染在本页而不是设置里」），client 半由 `settings.section`（id `reply-lang`）改为 `plugins.bundle.config`（key = 包名 `dsh-reply-lang`），在「插件 → 已安装插件 → 思考与回复语言」详情页的描述与行之间渲染；设置窗口不再列出该页签。页面自己画标题与描述，面板去掉重复页头。`dsh.client.inject` 追加插槽所属的 `dsh-client-ui-plugin-manager`。Host 半与统计端点无变化。
- 提醒改为独立消息：移除 `systemPrompt.context` 注册（不再进 runtime-context 快照），改在 `agent/pre-step` 追加 `user/message`（`source.kind = reply-lang-reminder`、`form: snapshot`，section 只含本插件文本，外裹 `<system-reminder>`）；文本去重由插件自己维护（自适应漂移时每步重复强提醒）。
- 豁免计数改为**任意强度**的连续提醒：每次偏离时发出的提醒都算一次（不再要求最强提醒），连续 N 次无效后静默，回到目标语言清零恢复。
- 新增「连续失效豁免」：最强提醒发出后仍连续 N 次（默认 3，可配，0 关闭）思考或回复偏离目标语言，就静默该会话不再注入（Decision 为 `none`）；回到目标语言后自动清除豁免、重新开始计数。设置页新增「失效豁免」输入，效果面板强度显示中文（已豁免 / 短提醒 / 强提醒 / 强提醒 + 纠正）。
- 自适应改为监控**最后一条 assistant/message**：reasoning 按思考语言、可见回复按回复语言分别统计，其他语言占比 > 漂移阈值即在下一步立刻强提醒 + 纠正；阈值语义从“目标占比低于阈值”改为“其他语言占比高于阈值”。
- 效果面板：子 agent 会话没有 `session/title`（宿主自动标题排除它们），回退读 `subagent/descriptor.label` 作为会话名。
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
