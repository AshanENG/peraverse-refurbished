// Keep the two November service boundaries explicit.
export const eventsBase = import.meta.env.VITE_EVENTS_API_URL || "http://localhost:3036";
export const organizerBase = import.meta.env.VITE_UNIFIED_BACKEND_URL || "http://localhost:5000";
// Mirror the local demo pools, which default to read-only transactions.
export const readOnly = import.meta.env.VITE_DEMO_READ_ONLY !== "false";
