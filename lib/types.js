/**
 * Shared vocabulary of dsh-reply-lang. Everything here is plain JSON so the
 * Host half, the client half and the tests speak one language.
 */
export const MODES = ['adaptive', 'session-once', 'per-turn', 'per-step', 'every-n'];
export const MODE_LABELS = {
    adaptive: '自适应（推荐）',
    'session-once': '会话仅一次',
    'per-turn': '每个用户回合',
    'per-step': '每次工具调用后',
    'every-n': '固定间隔（每 N 步）'
};
export const MODE_HINTS = {
    adaptive: '每个用户回合开头检查上一回合的思考语言：正常时只放一句短提醒，偏离时放强文案并附纠正。工具循环内不重复注入。',
    'session-once': '整个会话只在第一步注入一次强文案。开销最小，但对长会话漂移没有纠正力。',
    'per-turn': '每个用户回合开头注入一次强文案（含工具循环中用户插话）。工具循环内不重复。',
    'per-step': '每次工具调用后都注入一次强文案。约束最强，但提醒会明显多于思考、历史增长最快。',
    'every-n': '在回合内每 N 个模型步注入一次强文案。N 在下方设置。'
};
//# sourceMappingURL=types.js.map