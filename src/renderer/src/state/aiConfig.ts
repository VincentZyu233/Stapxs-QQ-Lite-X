import { defineStore } from 'pinia'
import { shallowReactive, watch } from 'vue'

const STORAGE_KEY = 'ssqq_ai_config'

interface AiConfigState {
    apiKey: string
    baseUrl: string
    model: string
    cachedModels: string[]
    whiteList: string[]
    globalCooldown: number
    sessionCooldown: number
    minMessages: number
    minChars: number
    autoAnalyze: boolean
    enableToneCheck: boolean
    enableSmartReply: boolean
    enableProfile: boolean
}

function loadConfig(): AiConfigState {
    try {
        // eslint-disable-next-line no-restricted-globals
        const raw = localStorage.getItem(STORAGE_KEY)
        if (raw) return JSON.parse(raw)
    } catch { /* ignore */ }
    return {
        apiKey: '',
        baseUrl: 'https://api.deepseek.com/v1',
        model: 'deepseek-v4-flash',
        cachedModels: [],
        whiteList: [],
        globalCooldown: 15,
        sessionCooldown: 60,
        minMessages: 3,
        minChars: 80,
        autoAnalyze: true,
        enableToneCheck: true,
        enableSmartReply: true,
        enableProfile: true,
    }
}

function saveConfig(state: AiConfigState) {
    // eslint-disable-next-line no-restricted-globals
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}

export const useAiConfigStore = defineStore('aiConfig', () => {
    const initial = loadConfig()
    const state = shallowReactive<AiConfigState>({ ...initial })

    watch(
        () => ({ ...state }),
        () => saveConfig(state),
        { deep: true },
    )

    function isWhiteListed(uid: string): boolean {
        return state.whiteList.includes(uid)
    }

    function toggleWhiteList(uid: string) {
        if (state.whiteList.includes(uid)) {
            state.whiteList = state.whiteList.filter(id => id !== uid)
        } else {
            state.whiteList = [...state.whiteList, uid]
        }
        saveConfig(state)
    }

    function addToWhiteList(uid: string) {
        if (!state.whiteList.includes(uid)) {
            state.whiteList = [...state.whiteList, uid]
            saveConfig(state)
        }
    }

    function removeFromWhiteList(uid: string) {
        if (state.whiteList.includes(uid)) {
            state.whiteList = state.whiteList.filter(id => id !== uid)
            saveConfig(state)
        }
    }

    return {
        state,
        get apiKey() { return state.apiKey },
        set apiKey(v: string) { state.apiKey = v; saveConfig(state) },
        get baseUrl() { return state.baseUrl },
        set baseUrl(v: string) { state.baseUrl = v; saveConfig(state) },
        get model() { return state.model },
        set model(v: string) { state.model = v; saveConfig(state) },
        get cachedModels() { return state.cachedModels },
        set cachedModels(v: string[]) { state.cachedModels = v; saveConfig(state) },
        get whiteList() { return state.whiteList },
        get globalCooldown() { return state.globalCooldown },
        set globalCooldown(v: number) { state.globalCooldown = v; saveConfig(state) },
        get sessionCooldown() { return state.sessionCooldown },
        set sessionCooldown(v: number) { state.sessionCooldown = v; saveConfig(state) },
        get minMessages() { return state.minMessages },
        set minMessages(v: number) { state.minMessages = v; saveConfig(state) },
        get minChars() { return state.minChars },
        set minChars(v: number) { state.minChars = v; saveConfig(state) },
        get autoAnalyze() { return state.autoAnalyze },
        set autoAnalyze(v: boolean) { state.autoAnalyze = v; saveConfig(state) },
        get enableToneCheck() { return state.enableToneCheck },
        set enableToneCheck(v: boolean) { state.enableToneCheck = v; saveConfig(state) },
        get enableSmartReply() { return state.enableSmartReply },
        set enableSmartReply(v: boolean) { state.enableSmartReply = v; saveConfig(state) },
        get enableProfile() { return state.enableProfile },
        set enableProfile(v: boolean) { state.enableProfile = v; saveConfig(state) },
        isWhiteListed,
        toggleWhiteList,
        addToWhiteList,
        removeFromWhiteList,
    }
})