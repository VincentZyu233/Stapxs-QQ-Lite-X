import { useAiConfigStore } from '@renderer/state/aiConfig'

export interface DeepSeekModel {
    id: string
    object: string
    owned_by: string
}

export interface ChatMessage {
    role: 'system' | 'user' | 'assistant'
    content: string
}

export interface ChatCompletionOptions {
    messages: ChatMessage[]
    stream?: boolean
    onChunk?: (text: string) => void
}

export interface ConnectionTestResult {
    ok: boolean
    latency: number
    error?: string
    models?: DeepSeekModel[]
}

export class DeepSeekClient {
    private getConfig() {
        const store = useAiConfigStore()
        return {
            baseUrl: store.baseUrl.replace(/\/$/, ''),
            apiKey: store.apiKey,
            model: store.model,
        }
    }

    private async request<T>(
        path: string,
        options: RequestInit = {},
    ): Promise<T> {
        const { baseUrl, apiKey } = this.getConfig()
        const url = `${baseUrl}${path}`

        const res = await fetch(url, {
            ...options,
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${apiKey}`,
                ...((options.headers as Record<string, string>) || {}),
            },
        })

        if (!res.ok) {
            const body = await res.text().catch(() => '')
            throw new Error(`HTTP ${res.status}: ${body || res.statusText}`)
        }

        return res.json()
    }

    async fetchModels(): Promise<DeepSeekModel[]> {
        const data = await this.request<{ data: DeepSeekModel[] }>('/models')
        // deepseek-v4-flash 排最前
        const models = data.data || []
        models.sort((a, b) => {
            if (a.id === 'deepseek-v4-flash') return -1
            if (b.id === 'deepseek-v4-flash') return 1
            return 0
        })
        return models
    }

    async testConnection(): Promise<ConnectionTestResult> {
        const start = Date.now()
        try {
            const models = await this.fetchModels()
            const latency = Date.now() - start
            return { ok: true, latency, models }
        } catch (e) {
            const latency = Date.now() - start
            return {
                ok: false,
                latency,
                error: e instanceof Error ? e.message : String(e),
            }
        }
    }

    async chatCompletion(
        opts: ChatCompletionOptions,
    ): Promise<string> {
        const { model } = this.getConfig()
        const { messages, stream, onChunk } = opts

        if (stream && onChunk) {
            return this.streamChat(model, messages, onChunk)
        }

        const data = await this.request<{
            choices: { message: { content: string } }[]
        }>('/chat/completions', {
            method: 'POST',
            body: JSON.stringify({
                model,
                messages,
                stream: false,
            }),
        })

        return data.choices?.[0]?.message?.content || ''
    }

    private async streamChat(
        model: string,
        messages: ChatMessage[],
        onChunk: (text: string) => void,
    ): Promise<string> {
        const { baseUrl, apiKey } = this.getConfig()

        const res = await fetch(`${baseUrl}/chat/completions`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${apiKey}`,
            },
            body: JSON.stringify({
                model,
                messages,
                stream: true,
            }),
        })

        if (!res.ok) {
            const body = await res.text().catch(() => '')
            throw new Error(`HTTP ${res.status}: ${body || res.statusText}`)
        }

        const reader = res.body?.getReader()
        if (!reader) throw new Error('Stream not supported')

        const decoder = new TextDecoder()
        let full = ''

        while (true) {
            const { done, value } = await reader.read()
            if (done) break

            const chunk = decoder.decode(value, { stream: true })
            const lines = chunk.split('\n').filter((l) => l.startsWith('data: '))

            for (const line of lines) {
                const data = line.slice(6).trim()
                if (data === '[DONE]') continue
                try {
                    const parsed = JSON.parse(data)
                    const delta = parsed.choices?.[0]?.delta?.content
                    if (delta) {
                        full += delta
                        onChunk(delta)
                    }
                } catch {
                    // skip malformed chunk
                }
            }
        }

        return full
    }
}

export const deepseek = new DeepSeekClient()
