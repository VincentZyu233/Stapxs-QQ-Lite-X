import { deepseek } from './client'

export interface ToneCheckResult {
    hasIssue: boolean
    issues: string[]
    rewrite: string
    raw: string
}

export async function checkTone(text: string): Promise<ToneCheckResult> {
    const prompt = `分析下面这句话的语气。它听起来会不会让人不舒服？

"${text}"

请按以下格式输出（每行一个）：
负面感受：<从以下中选，可多选：命令感 / 嘲讽 / 敷衍 / 冷漠 / 太啰嗦 / 攻击性 / 正常>
改写版本：<如果存在负面感受，给出 1 个更委婉的改写版本，否则写"无需改写">`

    const raw = await deepseek.chatCompletion({
        messages: [
            {
                role: 'system',
                content: '你是一个语气分析助手。只按格式输出，不要额外内容。',
            },
            { role: 'user', content: prompt },
        ],
    })

    return parseToneResult(raw)
}

function parseToneResult(raw: string): ToneCheckResult {
    const lines = raw.split('\n').map(l => l.trim()).filter(Boolean)
    const issues: string[] = []
    let rewrite = ''

    for (const line of lines) {
        if (line.includes('负面感受') || line.includes('感受')) {
            const value = line.replace(/^(负面)?(感受)?[：:]\s*/, '')
            if (value.includes('正常')) {
                return { hasIssue: false, issues: [], rewrite: '', raw }
            }
            const found = ['命令感', '嘲讽', '敷衍', '冷漠', '太啰嗦', '攻击性']
            for (const f of found) {
                if (value.includes(f)) issues.push(f)
            }
        }
        if (line.includes('改写版本') || line.includes('改写')) {
            rewrite = line.replace(/^(改写版本)?[：:]\s*/, '').trim()
            if (rewrite === '无需改写') rewrite = ''
        }
    }

    return {
        hasIssue: issues.length > 0,
        issues,
        rewrite: rewrite || '',
        raw,
    }
}
