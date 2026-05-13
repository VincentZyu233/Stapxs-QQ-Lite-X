import { deepseek } from './client'
import type { AtmosphereResult } from '@renderer/components/ai/AiAtmosphereFloat.vue'

export async function analyzeAtmosphere(
    recentMessages: Array<{ fromMe: boolean; text: string }>,
): Promise<AtmosphereResult> {
    const formatted = recentMessages
        .map(m => `[${m.fromMe ? '我' : '对方'}] ${m.text}`)
        .join('\n')

    const prompt = `你是一个社交分析助手，擅长理解聊天中的情绪氛围和人际动态。

请分析以下最近的聊天记录，给出整体氛围判断。

聊天记录：
${formatted}

请严格按以下 JSON 格式输出（不要输出其他内容）：
{
  "atmosphere": "整体氛围的一句话概括，如：轻松愉快/有些紧张/对方在敷衍/需要认真对待/气氛冷淡",
  "otherEmotion": "对方当前主要情绪，2-4个字",
  "otherThought": "对方可能的想法或需求，一句话",
  "selfEmotion": "从对话看我这边传递出的情绪，2-4个字",
  "selfThought": "我这边的表达可能存在的问题或亮点，一句话",
  "suggestion": "接下来如何更好地回应，一句话建议",
  "tips": ["具体的沟通小贴士1", "具体的沟通小贴士2"]
}

注意：
- 分析要基于具体对话内容，不要泛泛而谈
- 如果聊天记录太少，给出保守判断
- tips 给 1-3 条实用建议`

    const raw = await deepseek.chatCompletion({
        messages: [
            { role: 'system', content: '你是一个专业的社交氛围分析助手。请以 JSON 格式输出分析结果，不要输出任何其他内容。' },
            { role: 'user', content: prompt },
        ],
    })

    try {
        const jsonMatch = raw.match(/\{[\s\S]*\}/)
        if (!jsonMatch) throw new Error('No JSON found')
        const parsed = JSON.parse(jsonMatch[0])
        return {
            atmosphere: parsed.atmosphere || '无法判断',
            otherEmotion: parsed.otherEmotion || '',
            otherThought: parsed.otherThought || '',
            selfEmotion: parsed.selfEmotion || '',
            selfThought: parsed.selfThought || '',
            suggestion: parsed.suggestion || '',
            tips: Array.isArray(parsed.tips) ? parsed.tips : [],
        }
    } catch {
        return {
            atmosphere: '分析失败',
            otherEmotion: '',
            otherThought: '',
            selfEmotion: '',
            selfThought: '',
            suggestion: '请稍后再试',
            tips: [],
        }
    }
}
