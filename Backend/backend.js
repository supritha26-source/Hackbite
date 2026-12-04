/**
 * Core backend API for CampusFind Lost & Found item management.
 * Coordinates validation and LocalStorage persistence.
 */

import { loadItems, saveItems } from "./storage.js";
import { validateItemInput } from "./validation.js";

/**
 * Generate a unique numeric ID without colliding with existing items.
 * @param {Array<Object>} existingItems
 * @returns {number}
 */
function generateUniqueId(existingItems) {
    const now = Date.now();
    const maxExistingId = existingItems.reduce((max, item) => {
        const numericId = Number(item.id);
        return Number.isFinite(numericId) && numericId > max ? numericId : max;
    }, 0);

    return now > maxExistingId ? now : maxExistingId + 1;
}

/**
 * Normalize an item's type string safely for comparisons.
 * @param {Object} item
 * @returns {string}
 */
function normalizeItemType(item) {
    return typeof item?.type === "string" ? item.type.trim().toLowerCase() : "";
}

/**
 * Check whether an item matches a text search query across key fields.
 * @param {Object} item
 * @param {string} normalizedQuery
 * @returns {boolean}
 */
function matchesSearchQuery(item, normalizedQuery) {
    if (!normalizedQuery) {
        return true;
    }

    const searchableFields = [item.name, item.location, item.description];
    if (typeof item.category === "string" && item.category.trim()) {
        searchableFields.push(item.category);
    }

    return searchableFields.some(
        field =>
            typeof field === "string" &&
            field.toLowerCase().includes(normalizedQuery)
    );
}

/**
 * Validate and add a new Lost or Found item report.
 * @param {Object} itemData
 * @returns {{
 *   success: boolean,
 *   item: Object | null,
 *   errors: Record<string, string>,
 *   error: string | null
 * }}
 */
export function addItem(itemData) {
    const validation = validateItemInput(itemData);

    if (!validation.valid) {
        const firstError = Object.values(validation.errors)[0] || "Invalid item data.";
        return {
            success: false,
            item: null,
            errors: validation.errors,
            error: firstError
        };
    }

    const items = loadItems();
    const newItem = {
        id: generateUniqueId(items),
        ...validation.sanitized
    };

    items.push(newItem);
    const saved = saveItems(items);

    if (!saved) {
        return {
            success: false,
            item: null,
            errors: { storage: "Failed to save item to LocalStorage." },
            error: "Failed to save item to LocalStorage."
        };
    }

    return {
        success: true,
        item: { ...newItem },
        errors: {},
        error: null
    };
}

/**
 * Retrieve all saved Lost and Found items.
 * @returns {Array<Object>}
 */
export function getAllItems() {
    return loadItems();
}

/**
 * Retrieve all Lost items (type === "lost", case-insensitive for backward compatibility).
 * @returns {Array<Object>}
 */
export function getLostItems() {
    return loadItems().filter(item => normalizeItemType(item) === "lost");
}

/**
 * Retrieve all Found items (type === "found", case-insensitive for backward compatibility).
 * @returns {Array<Object>}
 */
export function getFoundItems() {
    return loadItems().filter(item => normalizeItemType(item) === "found");
}

/**
 * Search items by name, location, or description (and category if present).
 * @param {string} [query=""]
 * @returns {Array<Object>}
 */
export function searchItems(query = "") {
    const normalizedQuery = typeof query === "string" ? query.trim().toLowerCase() : "";
    const items = loadItems();

    if (!normalizedQuery) {
        return items;
    }

    return items.filter(item => matchesSearchQuery(item, normalizedQuery));
}

/**
 * Filter items by type, location, date range, search query, and optional category.
 * @param {{
 *   type?: string,
 *   location?: string,
 *   category?: string,
 *   query?: string,
 *   date?: string,
 *   dateFrom?: string,
 *   dateTo?: string
 * }} [filters={}]
 * @returns {Array<Object>}
 */
export function filterItems(filters = {}) {
    const {
        type,
        location,
        category,
        query,
        date,
        dateFrom,
        dateTo
    } = filters || {};

    const normalizedType =
        typeof type === "string" ? type.trim().toLowerCase() : "";
    const normalizedLocation =
        typeof location === "string" ? location.trim().toLowerCase() : "";
    const normalizedCategory =
        typeof category === "string" ? category.trim().toLowerCase() : "";
    const normalizedQuery =
        typeof query === "string" ? query.trim().toLowerCase() : "";
    const normalizedDate = typeof date === "string" ? date.trim() : "";
    const normalizedDateFrom = typeof dateFrom === "string" ? dateFrom.trim() : "";
    const normalizedDateTo = typeof dateTo === "string" ? dateTo.trim() : "";

    return loadItems().filter(item => {
        if (normalizedType && normalizedType !== "all") {
            if (normalizeItemType(item) !== normalizedType) {
                return false;
            }
        }

        if (normalizedLocation && normalizedLocation !== "all") {
            const itemLocation =
                typeof item.location === "string" ? item.location.toLowerCase() : "";
            if (!itemLocation.includes(normalizedLocation)) {
                return false;
            }
        }

        if (normalizedCategory && normalizedCategory !== "all") {
            const itemCategory =
                typeof item.category === "string" ? item.category.trim().toLowerCase() : "";
            if (itemCategory !== normalizedCategory) {
                return false;
            }
        }

        if (normalizedDate && item.date !== normalizedDate) {
            return false;
        }

        if (normalizedDateFrom && (!item.date || item.date < normalizedDateFrom)) {
            return false;
        }

        if (normalizedDateTo && (!item.date || item.date > normalizedDateTo)) {
            return false;
        }

        if (normalizedQuery && !matchesSearchQuery(item, normalizedQuery)) {
            return false;
        }

        return true;
    });
}

/**
 * Retrieve a single item by its ID.
 * @param {number | string} id
 * @returns {Object | null}
 */
export function getItemById(id) {
    if (id === undefined || id === null || id === "") {
        return null;
    }

    const items = loadItems();
    const match = items.find(item => String(item.id) === String(id));
    return match ? { ...match } : null;
}

/**
 * Delete an item by its ID and persist the updated list to LocalStorage.
 * @param {number | string} id
 * @returns {{
 *   success: boolean,
 *   deletedItem: Object | null,
 *   error: string | null
 * }}
 */
export function deleteItem(id) {
    if (id === undefined || id === null || id === "") {
        return {
            success: false,
            deletedItem: null,
            error: "Item ID is required."
        };
    }

    const items = loadItems();
    const targetIndex = items.findIndex(item => String(item.id) === String(id));

    if (targetIndex === -1) {
        return {
            success: false,
            deletedItem: null,
            error: "Item not found."
        };
    }

    const [deletedItem] = items.splice(targetIndex, 1);
    const saved = saveItems(items);

    if (!saved) {
        return {
            success: false,
            deletedItem: null,
            error: "Failed to update LocalStorage."
        };
    }

    return {
        success: true,
        deletedItem: { ...deletedItem },
        error: null
    };
}
