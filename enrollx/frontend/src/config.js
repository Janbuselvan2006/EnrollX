// Dynamic API Base URL - uses environment variable in CI/CD, falls back to Render production URL
const API_BASE = import.meta.env.VITE_API_BASE_URL || 'https://enrollx-j4ok.onrender.com';

export default API_BASE;
