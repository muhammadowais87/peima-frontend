export const DEFAULT_API_BASE_URL = import.meta.env.MODE === 'production'
  ? 'https://peima-backend-production.up.railway.app'
  : 'http://localhost:5000';

export const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || DEFAULT_API_BASE_URL;

export function apiUrl(path: string) {
  return `${apiBaseUrl}${path}`;
}
