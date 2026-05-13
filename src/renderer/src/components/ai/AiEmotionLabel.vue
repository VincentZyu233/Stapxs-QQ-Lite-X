<template>
    <span v-if="label && label !== '中性'" class="emotion-label" :style="{ color: color }">
        {{ icon }} {{ label }}
    </span>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { getSessionEmotion, EMOTION_COLORS, EMOTION_ICONS } from '@renderer/function/ai/analyzer'

const props = defineProps<{
    sessionUid: string
}>()

const label = computed(() => getSessionEmotion(props.sessionUid))
const color = computed(() => EMOTION_COLORS[label.value] || '#94a3b8')
const icon = computed(() => EMOTION_ICONS[label.value] || '💬')
</script>

<style scoped>
.emotion-label {
    display: inline-block;
    font-size: 0.68rem;
    font-weight: 500;
    opacity: 0.8;
    white-space: nowrap;
    margin-left: 4px;
    line-height: 1;
    vertical-align: middle;
}
</style>
