<template>
    <Transition name="analysis-slide">
        <div v-if="visible && result" class="ai-analysis-panel ss-card">
            <div class="panel-header">
                <font-awesome-icon :icon="['fas', 'brain']" />
                <span>{{ $t('AI 分析') }}</span>
                <span class="panel-time">
                    {{ formatTime(result.timestamp) }}
                </span>
                <div class="panel-actions">
                    <button class="panel-btn" :title="$t('收起')" @click="$emit('close')">
                        <font-awesome-icon :icon="['fas', 'chevron-up']" />
                    </button>
                </div>
            </div>
            <div class="panel-body">
                <div v-if="result.emotion" class="analysis-row">
                    <span class="row-label">{{ $t('情绪') }}</span>
                    <span class="row-value">{{ result.emotion }}</span>
                </div>
                <div v-if="result.intent" class="analysis-row">
                    <span class="row-label">{{ $t('意图') }}</span>
                    <span class="row-value">{{ result.intent }}</span>
                </div>
                <div v-if="result.style" class="analysis-row">
                    <span class="row-label">{{ $t('风格') }}</span>
                    <span class="row-value">{{ result.style }}</span>
                </div>
                <div v-if="result.advice" class="analysis-row advice-row">
                    <span class="row-label">{{ $t('建议') }}</span>
                    <span class="row-value">{{ result.advice }}</span>
                </div>
                <div v-if="result.tags.length" class="analysis-tags">
                    <span
                        v-for="tag in result.tags"
                        :key="tag"
                        class="tag"
                    >{{ tag }}</span>
                </div>
            </div>
        </div>
    </Transition>
</template>

<script setup lang="ts">
import type { AnalysisResult } from '@renderer/function/ai/analyzer'
import app from '@renderer/main'

defineProps<{
    result: AnalysisResult | null
    visible: boolean
}>()

defineEmits<{
    close: []
}>()

function $t(key: string): string {
    return app.config.globalProperties.$t(key)
}

function formatTime(ts: number): string {
    const d = new Date(ts)
    return `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`
}
</script>

<style scoped>
.ai-analysis-panel {
    margin: 4px 12px;
    padding: 8px 12px;
    background: var(--color-card-1);
    border: 1px solid var(--color-border);
    border-radius: 8px;
    font-size: 0.85rem;
}
.panel-header {
    display: flex;
    align-items: center;
    gap: 6px;
    color: var(--color-main);
    font-weight: 600;
    margin-bottom: 6px;
}
.panel-time {
    margin-left: auto;
    font-weight: 400;
    font-size: 0.75rem;
    color: var(--color-font-secondary);
}
.panel-actions {
    margin-left: 8px;
}
.panel-btn {
    background: none;
    border: none;
    color: var(--color-font-secondary);
    cursor: pointer;
    padding: 2px 4px;
    font-size: 0.8rem;
}
.panel-btn:hover {
    color: var(--color-font);
}
.panel-body {
    display: flex;
    flex-direction: column;
    gap: 4px;
}
.analysis-row {
    display: flex;
    gap: 8px;
    line-height: 1.5;
}
.row-label {
    flex-shrink: 0;
    color: var(--color-font-secondary);
    font-weight: 500;
    min-width: 3em;
}
.row-value {
    color: var(--color-font);
}
.advice-row .row-value {
    color: var(--color-main);
}
.analysis-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    margin-top: 4px;
}
.tag {
    display: inline-block;
    padding: 1px 6px;
    border-radius: 4px;
    background: var(--color-card-2);
    color: var(--color-font-secondary);
    font-size: 0.75rem;
    border: 1px solid var(--color-border);
}

.analysis-slide-enter-active,
.analysis-slide-leave-active {
    transition: all 0.25s ease;
}
.analysis-slide-enter-from,
.analysis-slide-leave-to {
    opacity: 0;
    transform: translateY(-8px);
}
</style>
