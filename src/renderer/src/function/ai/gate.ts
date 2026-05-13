import { useAiConfigStore } from '@renderer/state/aiConfig'

interface SessionBuffer {
    messages: string[]
    totalChars: number
    lastAnalysisTime: number
}

const sessionBuffers = new Map<string, SessionBuffer>()
let lastCallTime = 0

const BUFFER_MAX_MSGS = 20
const BUFFER_MAX_CHARS = 500

export interface GateResult {
    allowed: boolean
    reason?: string
}

function getBuffer(sessionUid: string): SessionBuffer {
    let buf = sessionBuffers.get(sessionUid)
    if (!buf) {
        buf = { messages: [], totalChars: 0, lastAnalysisTime: 0 }
        sessionBuffers.set(sessionUid, buf)
    }
    return buf
}

export function addMessageToBuffer(sessionUid: string, content: string) {
    const buf = getBuffer(sessionUid)
    buf.messages.push(content)
    buf.totalChars += content.length
    // 上限保护：超出则强制丢弃最早的消息
    while (buf.messages.length > BUFFER_MAX_MSGS || buf.totalChars > BUFFER_MAX_CHARS) {
        const old = buf.messages.shift()
        if (old) buf.totalChars -= old.length
        else break
    }
}

export function clearBuffer(sessionUid: string) {
    sessionBuffers.delete(sessionUid)
}

export function getBufferedContent(sessionUid: string): string {
    const buf = getBuffer(sessionUid)
    return buf.messages.join('\n')
}

export function markCalled(sessionUid: string) {
    const now = Date.now()
    lastCallTime = now
    const buf = getBuffer(sessionUid)
    buf.lastAnalysisTime = now
    // 调用后清空 buffer
    buf.messages = []
    buf.totalChars = 0
}

export function canTrigger(sessionUid: string): GateResult {
    const store = useAiConfigStore()

    // 1. 白名单
    if (!store.isWhiteListed(sessionUid)) {
        return { allowed: false, reason: 'not_whitelisted' }
    }

    // 2. 自动分析开关
    if (!store.autoAnalyze) {
        return { allowed: false, reason: 'auto_analyze_disabled' }
    }

    const now = Date.now()
    const buf = getBuffer(sessionUid)

    // 3. 全局冷却
    const globalMs = store.globalCooldown * 1000
    if (now - lastCallTime < globalMs) {
        return { allowed: false, reason: 'global_cooldown' }
    }

    // 4. 会话级冷却
    const sessionMs = store.sessionCooldown * 1000
    if (now - buf.lastAnalysisTime < sessionMs) {
        return { allowed: false, reason: 'session_cooldown' }
    }

    // 5. 消息数量 or 字数（OR）
    const enoughMsgs = buf.messages.length >= store.minMessages
    const enoughChars = buf.totalChars >= store.minChars
    if (!enoughMsgs && !enoughChars) {
        return { allowed: false, reason: 'not_enough_content' }
    }

    return { allowed: true }
}
