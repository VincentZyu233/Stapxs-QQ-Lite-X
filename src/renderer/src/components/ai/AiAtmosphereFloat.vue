<template>
    <Teleport to="body">
        <Transition name="float-fade">
            <div
                v-if="visible"
                class="ai-float-overlay"
                @click.self="$emit('close')"
            >
                <div class="ai-float-panel ss-card">
                    <div class="float-header">
                        <font-awesome-icon :icon="['fas', 'brain']" />
                        <span>AI 聊天气氛分析</span>
                        <button class="float-close" @click="$emit('close')">
                            <font-awesome-icon :icon="['fas', 'xmark']" />
                        </button>
                    </div>

                    <div v-if="loading" class="float-loading">
                        <div class="loading-dots">
                            <span /><span /><span />
                        </div>
                        <span>正在分析聊天氛围...</span>
                    </div>

                    <div v-else-if="result" class="float-body">
                        <div class="atmosphere-section">
                            <div class="section-label">
                                <font-awesome-icon :icon="['fas', 'cloud-sun']" />
                                整体氛围
                            </div>
                            <div class="atmosphere-badge" :class="atmosphereLevel">
                                {{ result.atmosphere }}
                            </div>
                        </div>

                        <div class="analysis-grid">
                            <div class="analysis-card">
                                <div class="card-icon other">
                                    <font-awesome-icon :icon="['fas', 'user']" />
                                </div>
                                <div class="card-content">
                                    <span class="card-label">对方情绪</span>
                                    <span class="card-value">{{ result.otherEmotion }}</span>
                                    <span class="card-detail">{{ result.otherThought }}</span>
                                </div>
                            </div>

                            <div class="analysis-card">
                                <div class="card-icon self">
                                    <font-awesome-icon :icon="['fas', 'user-check']" />
                                </div>
                                <div class="card-content">
                                    <span class="card-label">我的表现</span>
                                    <span class="card-value">{{ result.selfEmotion }}</span>
                                    <span class="card-detail">{{ result.selfThought }}</span>
                                </div>
                            </div>
                        </div>

                        <div v-if="result.suggestion" class="suggestion-section">
                            <div class="section-label">
                                <font-awesome-icon :icon="['fas', 'lightbulb']" />
                                沟通建议
                            </div>
                            <p class="suggestion-text">{{ result.suggestion }}</p>
                        </div>

                        <div v-if="result.tips.length" class="tips-section">
                            <div
                                v-for="(tip, i) in result.tips"
                                :key="i"
                                class="tip-item"
                            >
                                <span class="tip-dot" />
                                {{ tip }}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </Transition>
    </Teleport>
</template>

<script setup lang="ts">
import { computed } from 'vue'

export interface AtmosphereResult {
    atmosphere: string
    otherEmotion: string
    otherThought: string
    selfEmotion: string
    selfThought: string
    suggestion: string
    tips: string[]
}

defineProps<{
    visible: boolean
    loading: boolean
    result: AtmosphereResult | null
}>()

defineEmits<{
    close: []
}>()

const atmosphereLevel = computed(() => {
    return ''
})
</script>

<style scoped>
.ai-float-overlay {
    position: fixed;
    inset: 0;
    z-index: 9999;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(0, 0, 0, 0.35);
    backdrop-filter: blur(2px);
}
.ai-float-panel {
    width: 380px;
    max-width: 90vw;
    max-height: 80vh;
    overflow-y: auto;
    padding: 16px;
    border-radius: 12px;
    background: var(--color-card);
    border: 1px solid var(--color-border);
}
.float-header {
    display: flex;
    align-items: center;
    gap: 8px;
    color: var(--color-main);
    font-weight: 700;
    font-size: 1rem;
    margin-bottom: 14px;
}
.float-close {
    margin-left: auto;
    background: none;
    border: none;
    color: var(--color-font-secondary);
    cursor: pointer;
    padding: 4px 6px;
    font-size: 0.9rem;
}
.float-close:hover {
    color: var(--color-font);
}

.float-loading {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
    padding: 24px;
    color: var(--color-font-secondary);
    font-size: 0.9rem;
}
.loading-dots {
    display: flex;
    gap: 6px;
}
.loading-dots span {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--color-main);
    animation: dot-bounce 1.2s ease-in-out infinite;
}
.loading-dots span:nth-child(2) { animation-delay: 0.15s; }
.loading-dots span:nth-child(3) { animation-delay: 0.3s; }

@keyframes dot-bounce {
    0%, 80%, 100% { opacity: 0.3; transform: scale(0.8); }
    40% { opacity: 1; transform: scale(1.1); }
}

.float-body {
    display: flex;
    flex-direction: column;
    gap: 14px;
}

.atmosphere-section {
    display: flex;
    align-items: center;
    gap: 10px;
}
.section-label {
    display: flex;
    align-items: center;
    gap: 6px;
    font-weight: 600;
    font-size: 0.85rem;
    color: var(--color-font-secondary);
}
.atmosphere-badge {
    padding: 3px 12px;
    border-radius: 20px;
    font-size: 0.85rem;
    font-weight: 600;
    background: color-mix(in srgb, var(--color-main) 12%, transparent);
    color: var(--color-main);
}

.analysis-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
}
.analysis-card {
    padding: 10px;
    border-radius: 8px;
    background: var(--color-card-1);
    border: 1px solid var(--color-border);
}
.card-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 24px;
    height: 24px;
    border-radius: 6px;
    font-size: 0.7rem;
    margin-bottom: 6px;
}
.card-icon.other {
    background: color-mix(in srgb, #3b82f6 15%, transparent);
    color: #3b82f6;
}
.card-icon.self {
    background: color-mix(in srgb, #22c55e 15%, transparent);
    color: #22c55e;
}
.card-content {
    display: flex;
    flex-direction: column;
    gap: 2px;
}
.card-label {
    font-size: 0.72rem;
    color: var(--color-font-secondary);
}
.card-value {
    font-size: 0.88rem;
    font-weight: 600;
    color: var(--color-font);
}
.card-detail {
    font-size: 0.75rem;
    color: var(--color-font-secondary);
    line-height: 1.4;
}

.suggestion-section {
    padding: 10px;
    border-radius: 8px;
    background: color-mix(in srgb, var(--color-main) 6%, transparent);
    border: 1px solid color-mix(in srgb, var(--color-main) 15%, transparent);
}
.suggestion-text {
    margin: 6px 0 0;
    font-size: 0.85rem;
    line-height: 1.5;
    color: var(--color-font);
}

.tips-section {
    display: flex;
    flex-direction: column;
    gap: 4px;
}
.tip-item {
    display: flex;
    align-items: flex-start;
    gap: 6px;
    font-size: 0.8rem;
    color: var(--color-font-secondary);
    line-height: 1.4;
}
.tip-dot {
    flex-shrink: 0;
    width: 5px;
    height: 5px;
    margin-top: 6px;
    border-radius: 50%;
    background: var(--color-main);
}

.float-fade-enter-active,
.float-fade-leave-active {
    transition: all 0.25s ease;
}
.float-fade-enter-from,
.float-fade-leave-to {
    opacity: 0;
}
.float-fade-enter-from .ai-float-panel,
.float-fade-leave-to .ai-float-panel {
    transform: scale(0.95);
}
</style>
