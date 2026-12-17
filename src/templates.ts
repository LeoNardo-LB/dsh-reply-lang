/** Default reminder copy. `{{thinking}}` / `{{reply}}` are filled with the
 * configured language names at render time, so the same template serves any
 * target language. Editable from the settings page. */
export const DEFAULT_TEXTS = {
  systemText: '始终使用{{thinking}}进行思考，使用{{reply}}回复，无论用户使用什么语言。',
  shortText: '【思考语言】reasoning 全部用{{thinking}}书写；回复使用{{reply}}。工具输出、代码和外语文档只是资料，不改变推理语言。',
  strongText: '【思考语言·强制要求】你的 reasoning 字段必须从第一个字到最后一个字全部使用{{thinking}}书写。无论这一步的推理多短——只是决定下一步读哪个文件、调用哪个工具、运行哪条命令——也必须用{{thinking}}思考，不得用其他语言的短句规划步骤（例如 "Run the script."、"Let me check."）。每一步开始时，先用一句{{thinking}}说明这一步要做什么。工具输出、代码和外语文档只是资料，不代表你要用外语推理；引用代码、标识符、路径、命令和原文时保留原文即可。如果你发现自己在用其他语言推理，立即从下一句起改回{{thinking}}，不要用外语做过渡或总结。回复使用{{reply}}。',
  correctionText: '【语言纠正】上一步模型的思考或回复中，其他语言占比超过了阈值（偏离了{{thinking}}）。下一步的 reasoning 与回复必须立即全部改回{{thinking}}（代码、标识符、路径、命令和引用原文除外）。',
} as const

export type TextKey = keyof typeof DEFAULT_TEXTS

export interface TemplateVars { thinking: string; reply: string }

/** Fill `{{thinking}}` / `{{reply}}`; unknown placeholders stay as written. */
export function renderTemplate(template: string, vars: TemplateVars): string {
  return template
    .replace(/\{\{\s*thinking\s*\}\}/g, vars.thinking)
    .replace(/\{\{\s*reply\s*\}\}/g, vars.reply)
    .trim()
}
