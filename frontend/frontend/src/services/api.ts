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
        console.log(`📤 REQUEST: ${config.method?.toUpperCase()} ${config.baseURL}${config.url}`);
        console.log('📤 Request config:', {
            baseURL: config.baseURL,
            url: config.url,
            headers: config.headers,
            timeout: config.timeout,
            withCredentials: config.withCredentials
        });
        return config;
    },
    (error) => {
        console.error('📤 REQUEST ERROR:', error);
        return Promise.reject(error);
    }
);

api.interceptors.response.use(
    (response) => {
        console.log(`📥 RESPONSE SUCCESS: ${response.status} ${response.config.url}`);
        console.log('📥 Response data sample:', {
            type: typeof response.data,
            isArray: Array.isArray(response.data),
            length: Array.isArray(response.data) ? response.data.length : 'N/A',
            firstItem: Array.isArray(response.data) && response.data.length > 0 ? response.data[0] : 'N/A'
        });
        return response;
    },
    (error) => {
        console.error('📥 RESPONSE ERROR FULL:', {
            message: error.message,
            code: error.code,
            name: error.name,
            stack: error.stack
        });
        console.error('📥 Error config:', {
            url: error.config?.url,
            baseURL: error.config?.baseURL,
            method: error.config?.method
        });
        console.error('📥 Error response:', error.response);
        console.error('📥 Error request:', error.request);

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