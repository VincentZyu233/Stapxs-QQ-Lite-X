<template>
    <div v-if="tags.length" class="ai-profile-tags">
        <span
            v-for="tag in tags.slice(0, max)"
            :key="tag"
            class="profile-tag"
            :title="$t('AI 分析标签')"
        >{{ tag }}</span>
        <span
            v-if="tags.length > max"
            class="profile-tag more"
            :title="$t('还有 {n} 个标签', { n: tags.length - max })"
        >+{{ tags.length - max }}</span>
    </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useContactProfileStore } from '@renderer/state/contactProfile'
import app from '@renderer/main'

const props = withDefaults(defineProps<{
    uid: string
    max?: number
}>(), {
    max: 2,
})

const profile = useContactProfileStore()
const tags = computed(() => profile.get(props.uid).tags)

const $t = app.config.globalProperties.$t
</script>

<style scoped>
.ai-profile-tags {
    display: inline-flex;
    gap: 3px;
    align-items: center;
    flex-wrap: wrap;
    margin-left: 4px;
}
.profile-tag {
    display: inline-block;
    padding: 0 5px;
    border-radius: 3px;
    background: color-mix(in srgb, var(--color-main) 12%, transparent);
    color: var(--color-main);
    font-size: 0.7rem;
    line-height: 1.5;
    white-space: nowrap;
}
.profile-tag.more {
    background: var(--color-card-2);
    color: var(--color-font-secondary);
}
</style>
