import { deepseek, type ChatMessage } from './client'

export interface ReplySuggestion {
    style: string
    text: string
}

export async function generateReplies(
    recentMessages: string,
): Promise<ReplySuggestion[]> {
    const prompt = `基于以下对话上下文，生成 5 种不同风格的回复建议。

对话：
${recentMessages}

目标：回复对方最后一条消息。
请按以下格式输出，每行一个回复。不要序号前缀外的其他文字。

[安全稳妥] <最容易让对方接受的回复>
[轻松自然] <朋友闲聊风格的回复>
[认真解释] <需要详细说明时的回复>
[道歉修复] <气氛需要缓和时的回复>
[优雅结束] <想结束话题但不失礼貌的回复>`

    const raw = await deepseek.chatCompletion({
        messages: [
            {
                role: 'system',
                content: '你是一个聊天回复助手。只输出 5 行回复，不要其他内容。',
            },
            { role: 'user', content: prompt },
        ],
    })

    return parseReplies(raw)
}

export async function generateRepliesWithContext(
    recentMessages: string,
    toneAdvice?: string,
): Promise<ReplySuggestion[]> {
    const systemMsg: ChatMessage = {
        role: 'system',
        content: '你是一个聊天回复助手。只输出 5 行回复，不要其他内容。',
    }

    let extra = ''
    if (toneAdvice) {
        extra = `\n额外提示：当前回复建议参考以下分析：${toneAdvice}`
    }

    const prompt = `基于以下对话上下文，生成 5 种不同风格的回复建议。${extra}

对话：
${recentMessages}

目标：回复对方最后一条消息。
请按以下格式输出，每行一个回复：

[安全稳妥] <回复内容>
[轻松自然] <回复内容>
[认真解释] <回复内容>
[道歉修复] <回复内容>
[优雅结束] <回复内容>`

    const raw = await deepseek.chatCompletion({
        messages: [systemMsg, { role: 'user', content: prompt }],
    })

    return parseReplies(raw)
}

function parseReplies(raw: string): ReplySuggestion[] {
    const lines = raw.split('\n').filter(l => l.trim())
    const result: ReplySuggestion[] = []
    const styleMap: Record<string, string> = {
        '安全稳妥': 'safe',
        '轻松自然': 'casual',
        '认真解释': 'serious',
        '道歉修复': 'apology',
        '优雅结束': 'graceful',
    }

    for (const line of lines) {
        for (const [zh, en] of Object.entries(styleMap)) {
            const pattern = `[${zh}]`
            const idx = line.indexOf(pattern)
            if (idx !== -1) {
                const text = line.slice(idx + pattern.length).trim()
                if (text) {
                    result.push({ style: en, text })
                }
                break
            }
        }
    }

    return result
}
