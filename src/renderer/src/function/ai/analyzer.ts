import { deepseek } from './client'
import { addMessageToBuffer, canTrigger, getBufferedContent, markCalled, clearBuffer } from './gate'

export interface AnalysisResult {
    emotion: string
    intent: string
    style: string
    advice: string
    raw: string
    timestamp: number
    tags: string[]
}

export type EmotionLabel = '愉悦' | '焦虑' | '敷衍' | '冷漠' | '烦躁' | '期待' | '中性'

export const EMOTION_COLORS: Record<string, string> = {
    '愉悦': '#22c55e',
    '期待': '#ec4899',
    '焦虑': '#f59e0b',
    '敷衍': '#9ca3af',
    '冷漠': '#6b7280',
    '烦躁': '#ef4444',
    '中性': '#94a3b8',
}

export const EMOTION_ICONS: Record<string, string> = {
    '愉悦': '😄',
    '期待': '❤️',
    '焦虑': '😟',
    '敷衍': '😐',
    '冷漠': '😶',
    '烦躁': '😤',
    '中性': '💬',
}

const sessionEmotionMap = new Map<string, EmotionLabel>()

export function getSessionEmotion(sessionUid: string): EmotionLabel {
    return sessionEmotionMap.get(sessionUid) || '中性'
}

function classifyEmotion(emotionText: string): EmotionLabel {
    const t = emotionText.toLowerCase()
    if (/愉悦|开心|高兴|快乐|轻松|兴奋|积极/.test(t)) return '愉悦'
    if (/期待|热情|关心|好奇/.test(t)) return '期待'
    if (/焦虑|担忧|不安|紧张|害怕/.test(t)) return '焦虑'
    if (/敷衍|应付|随便|不在意/.test(t)) return '敷衍'
    if (/冷漠|冷淡|无视|疏远/.test(t)) return '冷漠'
    if (/烦躁|生气|不满|愤怒|厌烦/.test(t)) return '烦躁'
    return '中性'
}

function parseAnalysis(raw: string): AnalysisResult {
    const lines = raw.split('\n').filter(l => l.trim())
    const result: AnalysisResult = {
        emotion: '',
        intent: '',
        style: '',
        advice: '',
        raw,
        timestamp: Date.now(),
        tags: [],
    }

    let currentSection = ''
    for (const line of lines) {
        const trimmed = line.replace(/^[\d.、\s-]*/, '').trim()
        const lower = trimmed.toLowerCase()

        if (lower.includes('情绪') || lower.startsWith('emotion')) {
            currentSection = 'emotion'
            result.emotion = trimmed.replace(/^(情绪[：:]\s*)/, '')
        } else if (lower.includes('意图') || lower.startsWith('intent')) {
            currentSection = 'intent'
            result.intent = trimmed.replace(/^(意图[：:]\s*)/, '')
        } else if (lower.includes('风格') || lower.startsWith('style')) {
            currentSection = 'style'
            result.style = trimmed.replace(/^(风格[：:]\s*)/, '')
        } else if (lower.includes('建议') || lower.startsWith('advice')) {
            currentSection = 'advice'
            result.advice = trimmed.replace(/^(建议[：:]\s*)/, '')
        } else if (currentSection) {
            const target = result[currentSection as keyof typeof result]
            if (typeof target === 'string') {
                (result as any)[currentSection] += (target ? '\n' : '') + trimmed
            }
        }
    }

    const tagKeywords: Record<string, string[]> = {
        '直接型': ['直接', '干脆', '不拐弯', '直来直去'],
        '委婉型': ['委婉', '含蓄', '绕弯子', '暗示'],
        '情绪敏感': ['敏感', '容易激动', '情绪化', '脆弱'],
        '理性型': ['理性', '逻辑', '分析', '客观'],
        '不喜欢被追问': ['追问', '逼问', '不耐烦', '回避'],
        '喜欢说重点': ['重点', '简洁', '干脆', '直接'],
        '适合用表情缓和': ['表情', '缓和', '软化', '轻松'],
    }

    for (const [tag, keywords] of Object.entries(tagKeywords)) {
        for (const kw of keywords) {
            if (raw.includes(kw)) {
                result.tags.push(tag)
                break
            }
        }
    }

    return result
}

const analysisCache = new Map<string, AnalysisResult>()

export function getCachedAnalysis(sessionUid: string): AnalysisResult | undefined {
    return analysisCache.get(sessionUid)
}

export function clearAnalysisCache(sessionUid: string) {
    analysisCache.delete(sessionUid)
}

export async function analyzeSession(
    sessionUid: string,
    recentMessages: string,
): Promise<AnalysisResult> {
    const prompt = `你是一个社交分析助手。分析以下对话中对方的当前情绪状态和需求。

对话：
${recentMessages}

请严格按以下格式输出，每项一行：
情绪：<对方当前情绪，如愉悦/烦躁/敷衍/焦虑/冷漠/期待等>
意图：<对方的聊天意图，如想解决问题/想结束话题/单纯吐槽/寻求安慰等>
风格：<对方的沟通风格，如直接/委婉/情绪化/理性等>
建议：<如何回应会更合适的建议>`

    const raw = await deepseek.chatCompletion({
        messages: [
            { role: 'system', content: '你是一个专业的社交分析助手。请简洁分析，不要输出额外内容。' },
            { role: 'user', content: prompt },
        ],
    })

    const result = parseAnalysis(raw)
    analysisCache.set(sessionUid, result)
    if (result.emotion) {
        sessionEmotionMap.set(sessionUid, classifyEmotion(result.emotion))
    }
    return result
}

export function handleIncomingMessage(sessionUid: string, content: string): Promise<AnalysisResult> | null {
    addMessageToBuffer(sessionUid, content)
    const gate = canTrigger(sessionUid)
    if (!gate.allowed) return null

    const buffered = getBufferedContent(sessionUid)
    markCalled(sessionUid)
    clearBuffer(sessionUid)
    return analyzeSession(sessionUid, buffered)
}
