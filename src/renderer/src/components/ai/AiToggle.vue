<template>
    <button
        class="ai-toggle-btn"
        :class="{ active: enabled, loading: animating }"
        @click.stop="toggle"
    >
        <font-awesome-icon
            :icon="['fas', enabled ? 'brain' : 'robot']"
            class="toggle-icon"
            :class="{ pulse: animating }"
        />
        <span class="toggle-text">{{ enabled ? $t('AI辅助已开启') : $t('已关闭') }}</span>
    </button>
</template>

<script setup lang="ts">
import { computed, shallowRef } from 'vue'
import { useAiConfigStore } from '@renderer/state/aiConfig'
import { popInfo } from '@renderer/function/base'
import app from '@renderer/main'

const props = defineProps<{
    sessionUid: string
}>()

const config = useAiConfigStore()

const enabled = computed(() => config.isWhiteListed(props.sessionUid))
const animating = shallowRef(false)

function $t(key: string): string {
    return app.config.globalProperties.$t(key)
}

function toggle() {
    config.toggleWhiteList(props.sessionUid)
    animating.value = true
    setTimeout(() => { animating.value = false }, 600)
    if (enabled.value) {
        popInfo.info($t('已为该联系人启用AI辅助'))
    } else {
        popInfo.info($t('已为该联系人关闭AI辅助'))
    }
}
</script>

<style scoped>
.ai-toggle-btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 5px 12px;
    border: 1.5px solid var(--color-border);
    border-radius: 8px;
    background: var(--color-card-2);
    color: var(--color-font-secondary);
    cursor: pointer;
    font-size: 0.85rem;
    font-weight: 500;
    transition: all 0.25s ease;
    white-space: nowrap;
}
.ai-toggle-btn:hover {
    border-color: var(--color-main);
    color: var(--color-main);
    background: color-mix(in srgb, var(--color-main) 5%, transparent);
}
.ai-toggle-btn.active {
    background: color-mix(in srgb, var(--color-main) 12%, transparent);
    border-color: var(--color-main);
    color: var(--color-main);
}
.toggle-icon {
    font-size: 0.95rem;
    transition: transform 0.3s ease;
}
.ai-toggle-btn.active .toggle-icon {
    transform: scale(1.1);
}
.toggle-icon.pulse {
    animation: icon-pulse 0.6s ease;
}
.toggle-text {
    font-size: 0.8rem;
}
@keyframes icon-pulse {
    0% { transform: scale(1); }
    50% { transform: scale(1.3); }
    100% { transform: scale(1.1); }
}
</style>
