/**
 * Form and item payload validation for CampusFind Lost & Found reports.
 * Matches frontend/script.js fields: type, name, description, location, date, contact
 * and optionally supports category if provided by the frontend.
 */

export const VALID_TYPES = ["lost", "found"];

const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Normalize a string input by converting null/undefined to empty string and trimming.
 * @param {unknown} value
 * @returns {string}
 */
function normalizeText(value) {
    if (typeof value !== "string") {
        return value === null || value === undefined ? "" : String(value).trim();
    }
    return value.trim();
}

/**
 * Check whether a string is a real calendar date in YYYY-MM-DD format.
 * @param {string} dateStr
 * @returns {boolean}
 */
export function isValidISODate(dateStr) {
    if (!ISO_DATE_REGEX.test(dateStr)) {
        return false;
    }

    const [year, month, day] = dateStr.split("-").map(Number);
    const parsed = new Date(Date.UTC(year, month - 1, day));

    return (
        parsed.getUTCFullYear() === year &&
        parsed.getUTCMonth() === month - 1 &&
        parsed.getUTCDate() === day
    );
}

/**
 * Validate and sanitize a Lost or Found item form submission.
 * @param {Object} input
 * @returns {{
 *   valid: boolean,
 *   errors: Record<string, string>,
 *   sanitized: Object
 * }}
 */
export function validateItemInput(input) {
    const errors = {};

    if (!input || typeof input !== "object" || Array.isArray(input)) {
        return {
            valid: false,
            errors: { form: "Invalid item submission payload." },
            sanitized: {}
        };
    }

    const rawType = normalizeText(input.type).toLowerCase();
    const name = normalizeText(input.name);
    const description = normalizeText(input.description);
    const location = normalizeText(input.location);
    const date = normalizeText(input.date);
    const contact = normalizeText(input.contact);

    if (!VALID_TYPES.includes(rawType)) {
        errors.type = 'Item type must be "lost" or "found".';
    }

    if (!name) {
        errors.name = "Item name is required.";
    } else if (name.length > 120) {
        errors.name = "Item name must be 120 characters or fewer.";
    }

    if (!description) {
        errors.description = "Description is required.";
    } else if (description.length > 1000) {
        errors.description = "Description must be 1000 characters or fewer.";
    }

    if (!location) {
        errors.location = "Location is required.";
    } else if (location.length > 120) {
        errors.location = "Location must be 120 characters or fewer.";
    }

    if (!date) {
        errors.date = "Date is required.";
    } else if (!isValidISODate(date)) {
        errors.date = "Date must be a valid YYYY-MM-DD date.";
    }

    if (!contact) {
        errors.contact = "Contact details are required.";
    } else if (contact.length < 3) {
        errors.contact = "Contact details must be at least 3 characters.";
    } else if (contact.length > 120) {
        errors.contact = "Contact details must be 120 characters or fewer.";
    } else if (contact.includes("@") && !EMAIL_REGEX.test(contact)) {
        errors.contact = "Please enter a valid email address.";
    }

    const sanitized = {
        type: rawType,
        name,
        description,
        location,
        date,
        contact
    };

    // Support optional category only when supplied by the frontend
    if (input.category !== undefined && input.category !== null) {
        if (typeof input.category !== "string") {
            errors.category = "Category must be a text value.";
        } else {
            const category = input.category.trim();
            if (category) {
                if (category.length > 60) {
                    errors.category = "Category must be 60 characters or fewer.";
                } else {
                    sanitized.category = category;
                }
            }
        }
    }

    return {
        valid: Object.keys(errors).length === 0,
        errors,
        sanitized
    };
}
