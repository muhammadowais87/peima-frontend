/**
 * Backend origin without trailing slash.
 * Configure via VITE_API_BASE_URL.
 */
function normalizeApiOrigin(url: string): string {
  return url.trim().replace(/\/+$/, "");
}

// Default to empty string so fetches use same origin (e.g. '/api/...') when
// VITE_API_BASE_URL is not provided. This avoids client-side requests pointing
// to localhost when the app is served from a droplet IP or domain.
const raw = import.meta.env.VITE_API_BASE_URL ?? "";

export const API_BASE_URL = normalizeApiOrigin(String(raw));
