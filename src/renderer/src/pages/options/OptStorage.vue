<template>
    <div class="opt-page">
        <div class="ss-card">
            <header>
                <font-awesome-icon :icon="['fas', 'database']" />
                {{ $t('聊天记录缓存') }}
            </header>
            <div class="opt-item">
                <font-awesome-icon :icon="['fas', 'hard-drive']" />
                <div>
                    <span>{{ $t('已用空间') }}</span>
                    <span>{{ $t('本地缓存的聊天记录大小') }}</span>
                </div>
                <span class="storage-size" :class="sizeClass">{{ displaySize }}</span>
            </div>
            <div class="opt-item">
                <font-awesome-icon :icon="['fas', 'message']" />
                <div>
                    <span>{{ $t('消息数量') }}</span>
                    <span>{{ $t('已缓存的消息总条数') }}</span>
                </div>
                <span class="storage-count">{{ info.totalCount }}</span>
            </div>
            <div class="opt-item">
                <font-awesome-icon :icon="['fas', 'users']" />
                <div>
                    <span>{{ $t('涉及会话') }}</span>
                    <span>{{ $t('有缓存消息的会话数') }}</span>
                </div>
                <span class="storage-count">{{ info.sessionStats.length }}</span>
            </div>
            <div class="tip" style="margin-top: 8px">
                <button class="ss-button" @click="refreshInfo">
                    <font-awesome-icon :icon="['fas', 'rotate']" :class="{ spinning: loading }" />
                    {{ $t('刷新') }}
                </button>
                <button class="ss-button btn-danger" @click="confirmClearAll">
                    <font-awesome-icon :icon="['fas', 'trash-can']" />
                    {{ $t('清空全部缓存') }}
                </button>
            </div>
        </div>

        <div class="ss-card">
            <header>
                <font-awesome-icon :icon="['fas', 'clock']" />
                {{ $t('按时间清理') }}
            </header>
            <div class="opt-item">
                <font-awesome-icon :icon="['fas', 'calendar']" />
                <div>
                    <span>{{ $t('保留最近') }}</span>
                    <span>{{ $t('删除超过指定天数的缓存消息') }}</span>
                </div>
                <div class="select-wrapper" style="width: 120px">
                    <select v-model.number="retainDays">
                        <option :value="1">1 {{ $t('天') }}</option>
                        <option :value="3">3 {{ $t('天') }}</option>
                        <option :value="7">7 {{ $t('天') }}</option>
                        <option :value="14">14 {{ $t('天') }}</option>
                        <option :value="30">30 {{ $t('天') }}</option>
                        <option :value="90">90 {{ $t('天') }}</option>
                    </select>
                </div>
                <button class="ss-button" @click="confirmCleanByDays">
                    <font-awesome-icon :icon="['fas', 'eraser']" />
                    {{ $t('清理') }}
                </button>
            </div>
            <div class="opt-item">
                <font-awesome-icon :icon="['fas', 'broom']" />
                <div>
                    <span>{{ $t('清理指定会话') }}</span>
                    <span>{{ $t('选择要清理的会话缓存') }}</span>
                </div>
            </div>
            <div class="tip session-list">
                <div
                    v-for="stat in info.sessionStats"
                    :key="stat.sessionId"
                    class="session-row"
                >
                    <span class="session-id">{{ $t('会话') }} #{{ stat.sessionId }}</span>
                    <span class="session-stat">{{ stat.count }}{{ $t('条') }} · {{ formatSize(stat.size) }}</span>
                    <button
                        class="ss-button btn-sm"
                        @click="confirmCleanSession(stat.sessionId)"
                    >
                        <font-awesome-icon :icon="['fas', 'xmark']" />
                    </button>
                </div>
                <div v-if="info.sessionStats.length === 0" class="empty-hint">
                    {{ $t('暂无缓存数据') }}
                </div>
            </div>
        </div>

        <div class="ss-card">
            <header>
                <font-awesome-icon :icon="['fas', 'bell']" />
                {{ $t('存储告警') }}
            </header>
            <div class="opt-item">
                <font-awesome-icon :icon="['fas', 'triangle-exclamation']" />
                <div>
                    <span>{{ $t('缓存上限') }}</span>
                    <span>{{ $t('超出后自动清理最早的消息') }}</span>
                </div>
                <div class="select-wrapper" style="width: 120px">
                    <select v-model.number="maxStorageMB">
                        <option :value="20">20 MB</option>
                        <option :value="50">50 MB</option>
                        <option :value="100">100 MB</option>
                        <option :value="200">200 MB</option>
                        <option :value="500">500 MB</option>
                    </select>
                </div>
            </div>
            <div v-if="warn.active" class="tip warn-banner">
                <font-awesome-icon :icon="['fas', 'triangle-exclamation']" />
                {{ warn.message }}
                <button class="ss-button btn-sm" @click="confirmClearAll">
                    {{ $t('立即清理') }}
                </button>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { shallowRef, computed, onMounted } from 'vue'
import {
    getStorageInfo,
    deleteAll,
    deleteBySession,
    deleteOlderThan,
    checkStorageWarning,
    type StorageInfo,
} from '@renderer/function/storage/messageStore'
import { ensurePopBox } from '@renderer/function/utils/popBox'
import { popInfo } from '@renderer/function/base'
import app from '@renderer/main'

const $t = app.config.globalProperties.$t

const loading = shallowRef(false)
const info = shallowRef<StorageInfo>({
    totalSize: 0,
    totalCount: 0,
    sessionStats: [],
})
const warn = shallowRef<{ active: boolean; message: string }>({
    active: false,
    message: '',
})
const retainDays = shallowRef(7)
const maxStorageMB = shallowRef(50)

const sizeClass = computed(() => {
    const mb = info.value.totalSize / 1024 / 1024
    if (mb > 40) return 'danger'
    if (mb > 20) return 'warn'
    return ''
})

const displaySize = computed(() => formatSize(info.value.totalSize))

function formatSize(bytes: number): string {
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
    return (bytes / 1024 / 1024).toFixed(1) + ' MB'
}

async function refreshInfo() {
    loading.value = true
    try {
        info.value = await getStorageInfo()
        const w = await checkStorageWarning()
        warn.value = {
            active: w.warning,
            message: w.message,
        }
    } catch {
        popInfo.error($t('获取存储信息失败'))
    } finally {
        loading.value = false
    }
}

async function confirmClearAll() {
    const ok = await ensurePopBox($t('确认清空所有本地缓存的聊天记录？此操作不可撤销。'))
    if (!ok) return
    try {
        const count = await deleteAll()
        popInfo.info($t('已清空 {n} 条缓存消息', { n: count }))
        await refreshInfo()
    } catch {
        popInfo.error($t('清空失败'))
    }
}

async function confirmCleanSession(sessionId: number) {
    const ok = await ensurePopBox($t('确认清理该会话的所有缓存消息？'))
    if (!ok) return
    try {
        const count = await deleteBySession(sessionId)
        popInfo.info($t('已清理 {n} 条消息', { n: count }))
        await refreshInfo()
    } catch {
        popInfo.error($t('清理失败'))
    }
}

async function confirmCleanByDays() {
    const ts = Date.now() - retainDays.value * 24 * 60 * 60 * 1000
    const ok = await ensurePopBox($t('确认删除 {n} 天前的所有缓存消息？', { n: retainDays.value }))
    if (!ok) return
    try {
        const count = await deleteOlderThan(ts)
        popInfo.info($t('已清理 {n} 条消息', { n: count }))
        await refreshInfo()
    } catch {
        popInfo.error($t('清理失败'))
    }
}

onMounted(refreshInfo)
</script>

<style scoped>
.storage-size {
    font-weight: 700;
    font-size: 1.1rem;
    min-width: 80px;
    text-align: right;
}
.storage-size.warn { color: var(--color-orange); }
.storage-size.danger { color: var(--color-red); }
.storage-count {
    font-weight: 600;
    min-width: 60px;
    text-align: right;
    color: var(--color-main);
}
.btn-danger {
    color: var(--color-red);
    border-color: var(--color-red);
    background: transparent;
}
.btn-danger:hover {
    background: var(--color-red);
    color: #fff;
}
.btn-sm {
    padding: 2px 8px;
    font-size: 0.8rem;
}
.session-list {
    display: flex;
    flex-direction: column;
    gap: 6px;
    max-height: 300px;
    overflow-y: auto;
}
.session-row {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 6px 8px;
    border-radius: 6px;
    background: var(--color-card-2);
}
.session-id {
    flex: 1;
    font-weight: 500;
}
.session-stat {
    color: var(--color-font-secondary);
    font-size: 0.85rem;
}
.empty-hint {
    color: var(--color-font-secondary);
    text-align: center;
    padding: 12px;
}
.warn-banner {
    display: flex;
    align-items: center;
    gap: 8px;
    color: var(--color-red);
    font-size: 0.85rem;
    margin-top: 8px;
}
.spinning {
    animation: spin 1s linear infinite;
}
@keyframes spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
}
</style>
