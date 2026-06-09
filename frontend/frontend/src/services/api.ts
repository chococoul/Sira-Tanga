import axios, { AxiosInstance } from 'axios';

// ==================== DYNAMIC API URL ====================

/**
 * Get API URL based on current hostname
 * For now, just use localhost for Sira Tanga
 */
export function getApiUrl(): string {
    const host = window.location.hostname.toLowerCase();

    // Development environments
    if (host === 'localhost' || host === '127.0.0.1') {
        return 'http://localhost:8000'; // Your Sira Tanga backend
    }

    // Production environments (add as needed later)
    switch (host) {
        case 'sira-tanga.d3kapps.com':
            return 'https://api.sira-tanga.d3kapps.com';

        case 'sira-tanga.ml':
            return 'https://api.sira-tanga.ml';

        // Add more environments as needed...

        default:
            // If running on a subdomain that includes sira-tanga
            if (host.includes('sira-tanga')) {
                return `https://api.${host}`;
            }
            // Fallback to localhost
            return 'http://localhost:8000';
    }
}

// ==================== AXIOS INSTANCE ====================

// Get the base URL
const API_BASE_URL = getApiUrl();

// Create axios instance
export const api: AxiosInstance = axios.create({
    baseURL: API_BASE_URL,
    timeout: 10000, // 10 seconds
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    },
});

// Add request interceptor for auth token
// Add this to your api.ts, after creating the axios instance
// In your api.ts, add response interceptor
// In your api.ts, update the request interceptor
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("sira_tanga_token");
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

api.interceptors.response.use(
    (response) => {

        return response;
    },
    (error) => {


        return Promise.reject(error);
    }
);
// ==================== HELPER FUNCTIONS ====================

/**
 * Set authentication token
 */
export function setAuthToken(token: string): void {
    localStorage.setItem('sira_tanga_token', token);
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
}

/**
 * Clear authentication token
 */
export function clearAuthToken(): void {
    localStorage.removeItem('sira_tanga_token');
    delete api.defaults.headers.common['Authorization'];
}

/**
 * Get current API URL
 */
export function getCurrentApiUrl(): string {
    return API_BASE_URL;
}

/**
 * Get WebSocket URL for real-time updates
 */
export function getWebSocketUrl(): string {
    const baseUrl = API_BASE_URL;
    // Convert http:// to ws://, https:// to wss://
    return baseUrl.replace(/^http/, 'ws') + '/ws';
}

// ==================== EXPORT ====================

export default api;