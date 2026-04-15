import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || (import.meta.env.MODE === 'production'
  ? 'https://peima-backend-production.up.railway.app'
  : 'http://localhost:5000');

globalThis.apiBaseUrl = apiBaseUrl;

createRoot(document.getElementById("root")!).render(<App />);
