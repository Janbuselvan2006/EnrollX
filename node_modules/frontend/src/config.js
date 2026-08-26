// Dynamic API Base URL helper for local development and cloud production (Render)
const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

export default API_BASE;
