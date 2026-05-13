<template>
    <div
        class="ai-status-bar"
        :class="statusClass"
        @click="handleClick"
    >
        <div class="bar-indicator">
            <span v-if="analyzing" class="pulse-dot" />
            <font-awesome-icon
                v-else
                :icon="['fas', enabled ? 'brain' : 'robot']"
                class="bar-icon"
            />
        </div>
        <span class="bar-text">{{ statusText }}</span>
    </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useAiConfigStore } from '@renderer/state/aiConfig'

const props = defineProps<{
    sessionUid: string
    sessionType: string
    analyzing?: boolean
}>()

const emit = defineEmits<{
    toggle: []
    analyze: []
}>()

const config = useAiConfigStore()

const enabled = computed(() => {
    if (props.sessionType !== 'user') return false
    return config.isWhiteListed(props.sessionUid)
})

const statusClass = computed(() => {
    if (props.sessionType !== 'user') return 'hidden'
    if (props.analyzing) return 'analyzing'
    if (enabled.value) return 'enabled'
    return 'disabled'
})

const statusText = computed(() => {
    if (props.sessionType !== 'user') return ''
    if (props.analyzing) return 'AI 正在分析...'
    if (enabled.value) return 'AI 辅助已开启'
    return '点击启用 AI 辅助'
})

function handleClick() {
    if (props.sessionType !== 'user') return
    if (!enabled.value) {
        emit('toggle')
    } else {
        emit('analyze')
    }
}
</script>

<style scoped>
.ai-status-bar {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 3px 12px;
    cursor: pointer;
    user-select: none;
    transition: all 0.3s ease;
    font-size: 0.78rem;
    border-bottom: 1px solid transparent;
}
.ai-status-bar.hidden {
    display: none;
}
.ai-status-bar.enabled {
    background: color-mix(in srgb, var(--color-main) 6%, transparent);
    border-bottom-color: color-mix(in srgb, var(--color-main) 20%, transparent);
    color: var(--color-main);
}
.ai-status-bar.disabled {
    background: color-mix(in srgb, var(--color-font-secondary) 4%, transparent);
    color: var(--color-font-secondary);
}
.ai-status-bar.disabled:hover {
    background: color-mix(in srgb, var(--color-main) 8%, transparent);
    color: var(--color-main);
}
.ai-status-bar.analyzing {
    background: color-mix(in srgb, var(--color-main) 10%, transparent);
    color: var(--color-main);
}

.bar-indicator {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 16px;
    height: 16px;
}
.bar-icon {
    font-size: 0.7rem;
}

.pulse-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--color-main);
    animation: pulse 1.2s ease-in-out infinite;
}

.bar-text {
    font-weight: 500;
    white-space: nowrap;
}

@keyframes pulse {
    0%, 100% { opacity: 1; transform: scale(1); }
    50% { opacity: 0.4; transform: scale(0.8); }
}
</style>
