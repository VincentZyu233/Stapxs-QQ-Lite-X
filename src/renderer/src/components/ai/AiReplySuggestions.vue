<template>
    <Transition name="reply-slide">
        <div v-if="visible && suggestions.length" class="ai-reply-suggestions ss-card">
            <div class="reply-header">
                <font-awesome-icon :icon="['fas', 'wand-magic-sparkles']" />
                <span>{{ $t('AI 回复建议') }}</span>
                <button class="reply-close" @click="$emit('close')">
                    <font-awesome-icon :icon="['fas', 'xmark']" />
                </button>
            </div>
            <div class="reply-list">
                <div
                    v-for="(s, i) in suggestions"
                    :key="i"
                    class="reply-item"
                    @click="$emit('select', s.text)"
                >
                    <span class="reply-style-label" :class="s.style">{{ styleLabel(s.style) }}</span>
                    <span class="reply-text">{{ s.text }}</span>
                </div>
            </div>
        </div>
    </Transition>
</template>

<script setup lang="ts">
import type { ReplySuggestion } from '@renderer/function/ai/replyGenerator'
import app from '@renderer/main'

defineProps<{
    suggestions: ReplySuggestion[]
    visible: boolean
}>()

defineEmits<{
    close: []
    select: [text: string]
}>()

function $t(key: string): string {
    return app.config.globalProperties.$t(key)
}

function styleLabel(style: string): string {
    const labels: Record<string, string> = {
        safe: '稳妥',
        casual: '轻松',
        serious: '认真',
        apology: '道歉',
        graceful: '优雅',
    }
    return labels[style] || style
}
</script>

<style scoped>
.ai-reply-suggestions {
    margin-bottom: 4px;
    padding: 8px 12px;
    border-radius: 8px;
    border: 1px solid var(--color-main);
    background: var(--color-card-1);
    font-size: 0.85rem;
}
.reply-header {
    display: flex;
    align-items: center;
    gap: 6px;
    color: var(--color-main);
    font-weight: 600;
    margin-bottom: 6px;
}
.reply-close {
    margin-left: auto;
    background: none;
    border: none;
    color: var(--color-font-secondary);
    cursor: pointer;
    padding: 2px 4px;
}
.reply-list {
    display: flex;
    flex-direction: column;
    gap: 4px;
}
.reply-item {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    padding: 6px 8px;
    border-radius: 6px;
    cursor: pointer;
    transition: background 0.15s;
}
.reply-item:hover {
    background: var(--color-card-2);
}
.reply-style-label {
    flex-shrink: 0;
    display: inline-block;
    padding: 1px 6px;
    border-radius: 4px;
    font-size: 0.75rem;
    font-weight: 600;
    min-width: 3em;
    text-align: center;
}
.reply-style-label.safe { background: color-mix(in srgb, var(--color-main) 15%, transparent); color: var(--color-main); }
.reply-style-label.casual { background: color-mix(in srgb, #22c55e 15%, transparent); color: #22c55e; }
.reply-style-label.serious { background: color-mix(in srgb, #f59e0b 15%, transparent); color: #f59e0b; }
.reply-style-label.apology { background: color-mix(in srgb, #ef4444 15%, transparent); color: #ef4444; }
.reply-style-label.graceful { background: color-mix(in srgb, #8b5cf6 15%, transparent); color: #8b5cf6; }
.reply-text {
    flex: 1;
    line-height: 1.4;
    color: var(--color-font);
}

.reply-slide-enter-active,
.reply-slide-leave-active {
    transition: all 0.25s ease;
}
.reply-slide-enter-from,
.reply-slide-leave-to {
    opacity: 0;
    transform: translateY(-6px);
}
</style>
