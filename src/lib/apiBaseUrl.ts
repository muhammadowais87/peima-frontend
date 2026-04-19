/**
 * Backend origin without trailing slash.
 * Production: set VITE_API_URL on Netlify (e.g. https://peima-backend-production.up.railway.app).
 * VITE_API_BASE_URL is still read for older local .env files.
 */
function normalizeApiOrigin(url: string): string {
  return url.trim().replace(/\/+$/, "");
}

const raw =
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.DEV ? "http://localhost:5000" : "https://peima-backend-production.up.railway.app");

export const API_BASE_URL = normalizeApiOrigin(String(raw));
