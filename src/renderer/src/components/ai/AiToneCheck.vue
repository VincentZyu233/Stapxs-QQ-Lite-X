<template>
    <Transition name="tone-fade">
        <div v-if="visible && result" class="tone-check ss-card" :class="{ warn: result.hasIssue, ok: !result.hasIssue }">
            <div class="tone-header">
                <font-awesome-icon
                    :icon="['fas', result.hasIssue ? 'circle-exclamation' : 'circle-check']"
                />
                <span>{{ result.hasIssue ? $t('语气需要注意') : $t('语气正常') }}</span>
                <button class="tone-close" @click="$emit('close')">
                    <font-awesome-icon :icon="['fas', 'xmark']" />
                </button>
            </div>
            <div v-if="result.hasIssue" class="tone-body">
                <div class="tone-issues">
                    <span
                        v-for="issue in result.issues"
                        :key="issue"
                        class="tone-tag"
                    >{{ issue }}</span>
                </div>
                <div v-if="result.rewrite" class="tone-rewrite">
                    <span class="rewrite-label">{{ $t('建议改写') }}</span>
                    <div class="rewrite-text">{{ result.rewrite }}</div>
                    <button class="ss-button tone-apply" @click="$emit('apply', result.rewrite)">
                        {{ $t('替换') }}
                    </button>
                </div>
            </div>
        </div>
    </Transition>
</template>

<script setup lang="ts">
import type { ToneCheckResult } from '@renderer/function/ai/toneChecker'
import app from '@renderer/main'

defineProps<{
    result: ToneCheckResult | null
    visible: boolean
}>()

defineEmits<{
    close: []
    apply: [text: string]
}>()

function $t(key: string): string {
    return app.config.globalProperties.$t(key)
}
</script>

<style scoped>
.tone-check {
    padding: 8px 12px;
    margin-bottom: 4px;
    font-size: 0.85rem;
    border-radius: 8px;
}
.tone-check.warn {
    border: 1px solid var(--color-red);
    background: color-mix(in srgb, var(--color-red) 8%, transparent);
}
.tone-check.ok {
    border: 1px solid var(--color-green);
    background: color-mix(in srgb, var(--color-green) 8%, transparent);
}
.tone-header {
    display: flex;
    align-items: center;
    gap: 6px;
    font-weight: 600;
}
.tone-check.warn .tone-header { color: var(--color-red); }
.tone-check.ok .tone-header { color: var(--color-green); }
.tone-close {
    margin-left: auto;
    background: none;
    border: none;
    color: var(--color-font-secondary);
    cursor: pointer;
    padding: 2px 4px;
}
.tone-body {
    margin-top: 6px;
}
.tone-issues {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    margin-bottom: 6px;
}
.tone-tag {
    display: inline-block;
    padding: 2px 8px;
    border-radius: 4px;
    background: color-mix(in srgb, var(--color-red) 15%, transparent);
    color: var(--color-red);
    font-size: 0.8rem;
}
.tone-rewrite {
    display: flex;
    align-items: flex-start;
    gap: 8px;
}
.rewrite-label {
    flex-shrink: 0;
    color: var(--color-font-secondary);
    font-size: 0.8rem;
    padding-top: 2px;
}
.rewrite-text {
    flex: 1;
    color: var(--color-font);
    line-height: 1.4;
}
.tone-apply {
    flex-shrink: 0;
    font-size: 0.8rem;
    padding: 2px 10px;
}

.tone-fade-enter-active,
.tone-fade-leave-active {
    transition: all 0.2s ease;
}
.tone-fade-enter-from,
.tone-fade-leave-to {
    opacity: 0;
    transform: translateY(-4px);
}
</style>
