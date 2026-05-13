import { defineStore } from 'pinia'
import { shallowReactive, watch } from 'vue'

const STORAGE_KEY = 'ssqq_contact_profiles'

export interface ContactProfileData {
    tags: string[]
    historySummary: string
    interactionCount: number
    lastAnalyzed: number
    manualNotes: string
}

type ProfileMap = Record<string, ContactProfileData>

function defaultProfile(): ContactProfileData {
    return {
        tags: [],
        historySummary: '',
        interactionCount: 0,
        lastAnalyzed: 0,
        manualNotes: '',
    }
}

function loadProfiles(): ProfileMap {
    try {
        // eslint-disable-next-line no-restricted-globals
        const raw = localStorage.getItem(STORAGE_KEY)
        if (raw) return JSON.parse(raw)
    } catch { /* ignore */ }
    return {}
}

function saveProfiles(profiles: ProfileMap) {
    // eslint-disable-next-line no-restricted-globals
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profiles))
}

export const useContactProfileStore = defineStore('contactProfile', () => {
    const profiles = shallowReactive<ProfileMap>(loadProfiles())

    watch(
        () => ({ ...profiles }),
        () => saveProfiles(profiles),
        { deep: true },
    )

    function get(uid: string): ContactProfileData {
        if (!profiles[uid]) {
            profiles[uid] = defaultProfile()
        }
        return profiles[uid]
    }

    function setTags(uid: string, tags: string[]) {
        const p = get(uid)
        p.tags = tags
        saveProfiles(profiles)
    }

    function addTag(uid: string, tag: string) {
        const p = get(uid)
        if (!p.tags.includes(tag)) {
            p.tags = [...p.tags, tag]
            saveProfiles(profiles)
        }
    }

    function setHistorySummary(uid: string, summary: string) {
        const p = get(uid)
        p.historySummary = summary
        p.lastAnalyzed = Date.now()
        p.interactionCount++
        saveProfiles(profiles)
    }

    function setManualNotes(uid: string, notes: string) {
        const p = get(uid)
        p.manualNotes = notes
        saveProfiles(profiles)
    }

    function incrementInteraction(uid: string) {
        const p = get(uid)
        p.interactionCount++
        saveProfiles(profiles)
    }

    return {
        profiles,
        get,
        setTags,
        addTag,
        setHistorySummary,
        setManualNotes,
        incrementInteraction,
    }
})