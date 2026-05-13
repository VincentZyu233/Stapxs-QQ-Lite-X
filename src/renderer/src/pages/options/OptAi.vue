<template>
    <div class="opt-page">
        <div class="ss-card">
            <header>
                <font-awesome-icon :icon="['fas', 'brain']" />
                {{ $t('AI 聊天辅助') }}
            </header>
            <div class="opt-item">
                <font-awesome-icon :icon="['fas', 'key']" />
                <div>
                    <span>{{ $t('API Key') }}</span>
                    <span>{{ $t('DeepSeek API 密钥') }}</span>
                </div>
            </div>
            <div class="tip">
                <div class="input-row">
                    <input
                        v-model="config.state.apiKey"
                        :type="showKey ? 'text' : 'password'"
                        class="ss-input"
                        placeholder="sk-..."
                    />
                    <button class="ss-button icon-btn" @click="showKey = !showKey">
                        <font-awesome-icon
                            :icon="['fas', showKey ? 'eye-slash' : 'eye']"
                        />
                    </button>
                </div>
            </div>

            <div class="opt-item">
                <font-awesome-icon :icon="['fas', 'link']" />
                <div>
                    <span>{{ $t('Base URL') }}</span>
                    <span>{{ $t('API 地址，需以 /v1 结尾') }}</span>
                </div>
            </div>
            <div class="tip">
                <input
                    v-model="config.state.baseUrl"
                    class="ss-input"
                    type="text"
                    placeholder="https://api.deepseek.com/v1"
                />
                <div class="tip-hint">
                    {{ $t('默认: https://api.deepseek.com/v1 · 支持自定义中转') }}
                </div>
            </div>

            <div class="opt-item">
                <font-awesome-icon :icon="['fas', 'microchip']" />
                <div>
                    <span>{{ $t('模型') }}</span>
                    <span>{{ $t('默认 deepseek-v4-flash') }}</span>
                </div>
                <div class="select-wrapper model-select">
                    <select v-model="config.state.model">
                        <option value="deepseek-v4-flash">
                            ⚡ deepseek-v4-flash
                        </option>
                        <option
                            v-for="m in modelList"
                            :key="m"
                            :value="m"
                        >
                            {{ m }}
                        </option>
                        <option value="__custom__">
                            {{ $t('自定义模型...') }}
                        </option>
                    </select>
                </div>
            </div>
            <div v-if="config.state.model === '__custom__'" class="tip">
                <input
                    v-model="customModel"
                    class="ss-input"
                    type="text"
                    :placeholder="$t('输入模型名称')"
                    @change="applyCustomModel"
                />
            </div>

            <div class="opt-item">
                <div />
                <div>
                    <span>{{ $t('连接测试') }}</span>
                    <span>{{ testResult ? testResult : $t('验证 API 可用性') }}</span>
                </div>
                <button
                    class="ss-button"
                    :disabled="!config.state.apiKey || testing"
                    @click="runTest"
                >
                    <font-awesome-icon
                        v-if="testing"
                        :icon="['fas', 'spinner']"
                        spin
                    />
                    <font-awesome-icon v-else :icon="['fas', 'plug']" />
                    {{ testing ? $t('测试中...') : $t('测试连接') }}
                </button>
                <button
                    class="ss-button"
                    :disabled="!config.state.apiKey || refreshing"
                    @click="refreshModels"
                >
                    <font-awesome-icon
                        :icon="['fas', 'rotate']"
                        :class="{ spinning: refreshing }"
                    />
                    {{ $t('刷新模型') }}
                </button>
            </div>
        </div>

        <div class="ss-card">
            <header>
                <font-awesome-icon :icon="['fas', 'gauge-high']" />
                {{ $t('调用策略') }}
            </header>
            <div class="opt-item">
                <font-awesome-icon :icon="['fas', 'clock']" />
                <div>
                    <span>{{ $t('全局间隔') }}</span>
                    <span>{{ $t('所有会话共享') }}</span>
                </div>
                <input
                    v-model.number="config.state.globalCooldown"
                    class="ss-input num-input"
                    type="number"
                    min="5"
                />
                <span class="unit">{{ $t('秒') }}</span>
            </div>
            <div class="opt-item">
                <font-awesome-icon :icon="['fas', 'user-clock']" />
                <div>
                    <span>{{ $t('会话冷却') }}</span>
                    <span>{{ $t('同一会话两次分析之间') }}</span>
                </div>
                <input
                    v-model.number="config.state.sessionCooldown"
                    class="ss-input num-input"
                    type="number"
                    min="10"
                />
                <span class="unit">{{ $t('秒') }}</span>
            </div>
            <div class="opt-item">
                <font-awesome-icon :icon="['fas', 'message']" />
                <div>
                    <span>{{ $t('最少消息') }}</span>
                    <span>{{ $t('对方累计消息数 ≥ N 触发') }}</span>
                </div>
                <input
                    v-model.number="config.state.minMessages"
                    class="ss-input num-input"
                    type="number"
                    min="1"
                />
                <span class="unit">{{ $t('条') }}</span>
            </div>
            <div class="opt-item">
                <font-awesome-icon :icon="['fas', 'text-height']" />
                <div>
                    <span>{{ $t('最少字数') }}</span>
                    <span>{{ $t('对方消息总字数 ≥ N 触发') }}</span>
                </div>
                <input
                    v-model.number="config.state.minChars"
                    class="ss-input num-input"
                    type="number"
                    min="10"
                    step="10"
                />
                <span class="unit">{{ $t('字') }}</span>
            </div>
        </div>

        <div class="ss-card">
            <header>
                <font-awesome-icon :icon="['fas', 'toggle-on']" />
                {{ $t('功能开关') }}
            </header>
            <div class="opt-item">
                <font-awesome-icon :icon="['fas', 'user-chart']" />
                <div>
                    <span>{{ $t('自动画像分析') }}</span>
                    <span>{{ $t('对方消息满足条件后自动分析') }}</span>
                </div>
                <Switch v-model="config.state.autoAnalyze" />
            </div>
            <div class="opt-item">
                <font-awesome-icon :icon="['fas', 'comment-dots']" />
                <div>
                    <span>{{ $t('语气检查') }}</span>
                    <span>{{ $t('输入框旁的检查语气按钮') }}</span>
                </div>
                <Switch v-model="config.state.enableToneCheck" />
            </div>
            <div class="opt-item">
                <font-awesome-icon :icon="['fas', 'reply-all']" />
                <div>
                    <span>{{ $t('智能回复') }}</span>
                    <span>{{ $t('右键/AI 建议按钮生成回复') }}</span>
                </div>
                <Switch v-model="config.state.enableSmartReply" />
            </div>
            <div class="opt-item">
                <font-awesome-icon :icon="['fas', 'address-book']" />
                <div>
                    <span>{{ $t('人设记忆') }}</span>
                    <span>{{ $t('自动积累联系人沟通画像') }}</span>
                </div>
                <Switch v-model="config.state.enableProfile" />
            </div>
        </div>

        <div class="ss-card">
            <header>
                <font-awesome-icon :icon="['fas', 'users']" />
                {{ $t('已启用 AI 的联系人') }}
                <span class="badge">{{ config.whiteList.length }}</span>
            </header>
            <div v-if="config.whiteList.length === 0" class="tip">
                {{ $t('暂无已启用 AI 的联系人，在聊天界面开启即可添加') }}
            </div>
            <div
                v-for="uid in config.whiteList"
                :key="uid"
                class="opt-item whitlist-item"
            >
                <font-awesome-icon :icon="['fas', 'user']" />
                <div class="whitlist-info">
                    <span class="whitlist-uid">{{ uid }}</span>
                    <span v-if="profile.get(uid).tags.length" class="whitlist-tags">
                        {{ profile.get(uid).tags.join(' · ') }}
                    </span>
                    <span v-else>{{ $t('已启用，暂无分析数据') }}</span>
                </div>
                <button
                    class="ss-button btn-remove"
                    @click="config.removeFromWhiteList(uid)"
                >
                    {{ $t('取消启用') }}
                </button>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { shallowRef, computed, watch } from 'vue'
import { useAiConfigStore } from '@renderer/state/aiConfig'
import { useContactProfileStore } from '@renderer/state/contactProfile'
import { deepseek } from '@renderer/function/ai/client'
import { popInfo } from '@renderer/function/base'
import Switch from '@renderer/components/Switch.vue'

const config = useAiConfigStore()
const profile = useContactProfileStore()
const showKey = shallowRef(false)
const testing = shallowRef(false)
const refreshing = shallowRef(false)
const testResult = shallowRef('')
const customModel = shallowRef('')
const fetchedModels = shallowRef<string[]>([])

// 去重后作为下拉选项（排除硬编码默认项）
const modelList = computed(() => {
    const set = new Set(fetchedModels.value)
    set.delete('deepseek-v4-flash')
    return [...set]
})

watch(() => config.state.apiKey, () => {
    testResult.value = ''
})

function applyCustomModel() {
    if (customModel.value.trim()) {
        config.state.model = customModel.value.trim()
    }
}

async function runTest() {
    if (!config.state.apiKey) return
    testing.value = true
    testResult.value = ''
    try {
        const result = await deepseek.testConnection()
        if (result.ok) {
            testResult.value = `✓ ${result.latency}ms · ${result.models?.length || 0} models`
            popInfo.info(`连接成功 (${result.latency}ms)`)
            if (result.models) {
                fetchedModels.value = result.models.map(m => m.id)
            }
        } else {
            testResult.value = `✗ ${result.error}`
            popInfo.error(`连接失败: ${result.error}`)
        }
    } catch (e) {
        const msg = e instanceof Error ? e.message : String(e)
        testResult.value = `✗ ${msg}`
        popInfo.error(`连接失败: ${msg}`)
    } finally {
        testing.value = false
    }
}

async function refreshModels() {
    if (!config.state.apiKey) return
    refreshing.value = true
    try {
        const models = await deepseek.fetchModels()
        fetchedModels.value = models.map(m => m.id)
        config.state.cachedModels = fetchedModels.value
        const count = fetchedModels.value.length
        testResult.value = `✓ ${count} models`
        popInfo.info(`获取到 ${count} 个模型`)
    } catch (e) {
        const msg = e instanceof Error ? e.message : String(e)
        popInfo.error(`刷新失败: ${msg}`)
    } finally {
        refreshing.value = false
    }
}
</script>

<style scoped>
.input-row {
    display: flex;
    gap: 8px;
    align-items: center;
}
.input-row .ss-input {
    flex: 1;
}
.icon-btn {
    padding: 6px 10px;
    min-width: auto;
}
.num-input {
    width: 80px;
    text-align: center;
}
.unit {
    margin-left: 4px;
    color: var(--color-font-secondary);
    font-size: 0.85rem;
    white-space: nowrap;
}
.model-select {
    min-width: 200px;
}
.tip-hint {
    color: var(--color-font-secondary);
    font-size: 0.8rem;
    margin-top: 4px;
}
.badge {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: var(--color-main);
    color: #fff;
    font-size: 0.75rem;
    font-weight: 700;
    border-radius: 10px;
    min-width: 20px;
    height: 20px;
    padding: 0 6px;
    margin-left: 8px;
}
.whitlist-item {
    border-bottom: 1px solid var(--color-border);
}
.whitlist-item:last-child {
    border-bottom: none;
}
.btn-remove {
    font-size: 0.8rem;
    color: var(--color-red);
    background: transparent;
    border: 1px solid var(--color-red);
}
.btn-remove:hover {
    background: var(--color-red);
    color: #fff;
}
.whitlist-info {
    flex: 1;
    min-width: 0;
}
.whitlist-uid {
    font-weight: 600;
    display: block;
}
.whitlist-tags {
    font-size: 0.8rem;
    color: var(--color-main);
}
</style>
