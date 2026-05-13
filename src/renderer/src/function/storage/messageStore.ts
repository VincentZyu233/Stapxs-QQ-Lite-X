const DB_NAME = 'ssqq_chat_store'
const DB_VERSION = 1
const STORE_NAME = 'messages'
const META_STORE = 'meta'

interface StoredMessage {
    id: string
    sessionId: number
    timestamp: number
    senderId: number
    senderName: string
    fromMe: boolean
    preview: string
    data: string
    size: number
}

export interface StorageInfo {
    totalSize: number
    totalCount: number
    sessionStats: { sessionId: number; count: number; size: number }[]
}

function openDB(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
        const req = indexedDB.open(DB_NAME, DB_VERSION)
        req.onupgradeneeded = () => {
            const db = req.result
            if (!db.objectStoreNames.contains(STORE_NAME)) {
                const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' })
                store.createIndex('sessionId', 'sessionId', { unique: false })
                store.createIndex('timestamp', 'timestamp', { unique: false })
            }
            if (!db.objectStoreNames.contains(META_STORE)) {
                db.createObjectStore(META_STORE, { keyPath: 'key' })
            }
        }
        req.onsuccess = () => resolve(req.result)
        req.onerror = () => reject(req.error)
    })
}

export async function saveMessage(
    sessionId: number,
    timestamp: number,
    senderId: number,
    senderName: string,
    fromMe: boolean,
    preview: string,
    dataStr: string,
): Promise<void> {
    const db = await openDB()
    const tx = db.transaction(STORE_NAME, 'readwrite')
    const store = tx.objectStore(STORE_NAME)

    const id = `${sessionId}_${timestamp}_${Math.random().toString(36).slice(2, 8)}`
    const approxSize = dataStr.length * 2 + preview.length * 2 + 100

    const msg: StoredMessage = {
        id,
        sessionId,
        timestamp,
        senderId,
        senderName,
        fromMe,
        preview: preview.slice(0, 200),
        data: dataStr,
        size: approxSize,
    }

    store.put(msg)
    return new Promise((resolve, reject) => {
        tx.oncomplete = () => resolve()
        tx.onerror = () => reject(tx.error)
    })
}

export async function saveMessages(messages: StoredMessage[]): Promise<void> {
    if (!messages.length) return
    const db = await openDB()
    const tx = db.transaction(STORE_NAME, 'readwrite')
    const store = tx.objectStore(STORE_NAME)
    for (const msg of messages) store.put(msg)
    return new Promise((resolve, reject) => {
        tx.oncomplete = () => resolve()
        tx.onerror = () => reject(tx.error)
    })
}

export async function loadMessages(
    sessionId: number,
    limit: number = 50,
    beforeTimestamp?: number,
): Promise<StoredMessage[]> {
    const db = await openDB()
    const tx = db.transaction(STORE_NAME, 'readonly')
    const store = tx.objectStore(STORE_NAME)
    const index = store.index('timestamp')

    return new Promise((resolve, reject) => {
        const results: StoredMessage[] = []
        const range = beforeTimestamp
            ? IDBKeyRange.upperBound(beforeTimestamp - 1, true)
            : undefined
        const cursorReq = index.openCursor(range, 'prev')

        cursorReq.onsuccess = () => {
            const cursor = cursorReq.result
            if (cursor && results.length < limit) {
                const msg = cursor.value as StoredMessage
                if (msg.sessionId === sessionId) results.push(msg)
                cursor.continue()
            } else {
                resolve(results)
            }
        }
        cursorReq.onerror = () => reject(cursorReq.error)
    })
}

export async function loadRecentMessages(
    sessionId: number,
    limit: number = 20,
): Promise<StoredMessage[]> {
    const all = await loadMessages(sessionId, limit * 2)
    return all.slice(0, limit)
}

export async function getStorageInfo(): Promise<StorageInfo> {
    const db = await openDB()
    const tx = db.transaction(STORE_NAME, 'readonly')
    const store = tx.objectStore(STORE_NAME)
    const index = store.index('sessionId')

    return new Promise((resolve, reject) => {
        const sessionMap = new Map<number, { count: number; size: number }>()
        let totalCount = 0
        let totalSize = 0

        const cursorReq = index.openCursor()
        cursorReq.onsuccess = () => {
            const cursor = cursorReq.result
            if (cursor) {
                const msg = cursor.value as StoredMessage
                const stats = sessionMap.get(msg.sessionId) || { count: 0, size: 0 }
                stats.count++
                stats.size += msg.size || msg.data.length * 2
                sessionMap.set(msg.sessionId, stats)
                totalCount++
                totalSize += msg.size || msg.data.length * 2
                cursor.continue()
            } else {
                resolve({
                    totalSize,
                    totalCount,
                    sessionStats: Array.from(sessionMap.entries()).map(
                        ([sessionId, s]) => ({ sessionId, ...s }),
                    ),
                })
            }
        }
        cursorReq.onerror = () => reject(cursorReq.error)
    })
}

export async function deleteBySession(sessionId: number): Promise<number> {
    const db = await openDB()
    const tx = db.transaction(STORE_NAME, 'readwrite')
    const store = tx.objectStore(STORE_NAME)
    const index = store.index('sessionId')

    return new Promise((resolve, reject) => {
        let count = 0
        const cursorReq = index.openCursor(IDBKeyRange.only(sessionId))
        cursorReq.onsuccess = () => {
            const cursor = cursorReq.result
            if (cursor) {
                store.delete(cursor.primaryKey)
                count++
                cursor.continue()
            } else {
                resolve(count)
            }
        }
        cursorReq.onerror = () => reject(cursorReq.error)
    })
}

export async function deleteByTimeRange(
    startTs: number,
    endTs: number,
): Promise<number> {
    const db = await openDB()
    const tx = db.transaction(STORE_NAME, 'readwrite')
    const store = tx.objectStore(STORE_NAME)
    const index = store.index('timestamp')

    return new Promise((resolve, reject) => {
        let count = 0
        const range = IDBKeyRange.bound(startTs, endTs)
        const cursorReq = index.openCursor(range)
        cursorReq.onsuccess = () => {
            const cursor = cursorReq.result
            if (cursor) {
                store.delete(cursor.primaryKey)
                count++
                cursor.continue()
            } else {
                resolve(count)
            }
        }
        cursorReq.onerror = () => reject(cursorReq.error)
    })
}

export async function deleteOlderThan(timestamp: number): Promise<number> {
    return deleteByTimeRange(0, timestamp)
}

export async function deleteAll(): Promise<number> {
    const db = await openDB()
    const tx = db.transaction(STORE_NAME, 'readwrite')
    const store = tx.objectStore(STORE_NAME)
    return new Promise((resolve, reject) => {
        const countReq = store.count()
        countReq.onsuccess = () => {
            store.clear()
            resolve(countReq.result)
        }
        countReq.onerror = () => reject(countReq.error)
    })
}

const ESTIMATED_MAX_BYTES = 50 * 1024 * 1024
const WARN_THRESHOLD_BYTES = 40 * 1024 * 1024

export async function checkStorageWarning(): Promise<{
    warning: boolean
    used: number
    max: number
    message: string
}> {
    const info = await getStorageInfo()
    const used = info.totalSize
    const max = ESTIMATED_MAX_BYTES

    if (used >= WARN_THRESHOLD_BYTES) {
        const usedMB = (used / 1024 / 1024).toFixed(1)
        const maxMB = (max / 1024 / 1024).toFixed(0)
        return {
            warning: true,
            used,
            max,
            message: `聊天记录缓存已达 ${usedMB}MB / ${maxMB}MB，建议清理`,
        }
    }
    return { warning: false, used, max, message: '' }
}
