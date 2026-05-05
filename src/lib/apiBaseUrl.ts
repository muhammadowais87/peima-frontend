/**
 * Backend origin without trailing slash.
 * Configure via VITE_API_BASE_URL.
 */
function normalizeApiOrigin(url: string): string {
  return url.trim().replace(/\/+$/, "");
}

const raw = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

export const API_BASE_URL = normalizeApiOrigin(String(raw));
