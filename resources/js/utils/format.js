/**
 * Common date and time formatters for the app.
 * Uses en-GB style: 13 Feb 2025, 2:30 PM
 */

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function parseDate(value) {
    if (!value) return null;
    if (value instanceof Date) return isNaN(value.getTime()) ? null : value;
    const d = new Date(value);
    return isNaN(d.getTime()) ? null : d;
}

/**
 * Format as date only: "13 Feb 2025"
 * @param {string|Date} value - ISO date string or Date
 */
export function formatDate(value) {
    const d = parseDate(value);
    if (!d) return '—';
    const day = d.getDate();
    const month = MONTHS[d.getMonth()];
    const year = d.getFullYear();
    return `${day} ${month} ${year}`;
}

/**
 * Format as month label: "Feb 2025" (for YYYY-MM strings)
 * @param {string} value - "2025-02"
 */
export function formatMonth(value) {
    if (!value || typeof value !== 'string') return '—';
    const [y, m] = value.split('-').map(Number);
    if (!y || !m || m < 1 || m > 12) return value;
    return `${MONTHS[m - 1]} ${y}`;
}

/**
 * Format as date and time: "13 Feb 2025, 2:30 PM"
 * @param {string|Date} value - ISO datetime or Date
 */
export function formatDateTime(value) {
    const d = parseDate(value);
    if (!d) return '—';
    const datePart = formatDate(d);
    const hours = d.getHours();
    const minutes = d.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const h = hours % 12 || 12;
    const min = minutes < 10 ? '0' + minutes : minutes;
    return `${datePart}, ${h}:${min} ${ampm}`;
}
