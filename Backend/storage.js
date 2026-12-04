/**
 * LocalStorage persistence layer for CampusFind Lost & Found items.
 * Uses the same storage key ("campusItems") as frontend/script.js.
 */

export const STORAGE_KEY = "campusItems";

/**
 * Resolve the active Storage instance safely (supports browser and test mocks).
 * @returns {Storage | null}
 */
function getStorage() {
    if (typeof globalThis !== "undefined" && globalThis.localStorage) {
        return globalThis.localStorage;
    }
    return null;
}

/**
 * Load all persisted items from LocalStorage.
 * Returns an empty array if LocalStorage is unavailable or contains invalid data.
 * @returns {Array<Object>}
 */
export function loadItems() {
    const storage = getStorage();
    if (!storage) {
        return [];
    }

    try {
        const raw = storage.getItem(STORAGE_KEY);
        if (!raw) {
            return [];
        }

        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) {
            return [];
        }

        return parsed.map(item => ({ ...item }));
    } catch {
        return [];
    }
}

/**
 * Persist an array of items to LocalStorage.
 * @param {Array<Object>} items
 * @returns {boolean} True if saved successfully, false otherwise.
 */
export function saveItems(items) {
    if (!Array.isArray(items)) {
        throw new TypeError("saveItems expects an array of items.");
    }

    const storage = getStorage();
    if (!storage) {
        return false;
    }

    try {
        storage.setItem(STORAGE_KEY, JSON.stringify(items));
        return true;
    } catch {
        return false;
    }
}

/**
 * Remove all persisted items from LocalStorage.
 * @returns {boolean}
 */
export function clearItems() {
    const storage = getStorage();
    if (!storage) {
        return false;
    }

    try {
        storage.removeItem(STORAGE_KEY);
        return true;
    } catch {
        return false;
    }
}
