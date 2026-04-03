import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

const api = axios.create({
    baseURL: API_URL,
    headers: { 'Content-Type': 'application/json' },
});

// ─── JWT Request Interceptor ──────────────────────────────────
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('access_token');
        if (token) config.headers.Authorization = `Bearer ${token}`;
        return config;
    },
    (error) => Promise.reject(error)
);

// ─── Token Refresh Response Interceptor ──────────────────────
api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;
        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;
            try {
                const refresh = localStorage.getItem('refresh_token');
                const { data } = await axios.post(`${API_URL}/auth/token/refresh/`, { refresh });
                localStorage.setItem('access_token', data.access);
                originalRequest.headers.Authorization = `Bearer ${data.access}`;
                return api(originalRequest);
            } catch {
                localStorage.clear();
                window.location.href = '/login';
            }
        }
        return Promise.reject(error);
    }
);

export const extractErrorMessage = (error: any): string => {
    const errorData = error.response?.data;
    if (errorData?.error?.message) {
        return errorData.error.message;
    }
    if (errorData?.error?.details) {
        const details = errorData.error.details;
        const firstKey = Object.keys(details)[0];
        const firstError = details[firstKey];
        if (Array.isArray(firstError)) return `${firstKey}: ${firstError[0]}`;
        if (typeof firstError === 'string') return firstError;
    }
    if (errorData?.detail) return errorData.detail;
    return 'An unexpected error occurred. Please try again.';
};

export default api;

// ═══════════════════════════════════════════════════════════════
// AUTH
// ═══════════════════════════════════════════════════════════════
export const authAPI = {
    login: (email: string, password: string) =>
        api.post('/auth/login/', { email, password }),

    register: (data: { first_name: string; last_name: string; email: string; phone?: string; password: string; password_confirm: string }) =>
        api.post('/auth/register/', data),

    logout: (refresh: string) =>
        api.post('/auth/logout/', { refresh }),

    me: () => api.get('/auth/me/'),
};

// ═══════════════════════════════════════════════════════════════
// PROFILE & ADDRESSES
// ═══════════════════════════════════════════════════════════════
export const profileAPI = {
    getProfile: () => api.get('/auth/me/profile/'),
    updateProfile: (data: FormData | Record<string, unknown>) => api.patch('/auth/me/profile/', data, data instanceof FormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : {}),
    updateMe: (data: FormData | Record<string, unknown>) => api.patch('/auth/me/', data, data instanceof FormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : {}),
    changePassword: (data: { old_password: string; new_password: string; confirm_password: string }) =>
        api.post('/auth/me/change-password/', data),

    listAddresses: () => api.get('/auth/me/addresses/'),
    createAddress: (data: Record<string, unknown>) => api.post('/auth/me/addresses/', data),
    updateAddress: (id: string, data: Record<string, unknown>) => api.patch(`/auth/me/addresses/${id}/`, data),
    deleteAddress: (id: string) => api.delete(`/auth/me/addresses/${id}/`),
};

// ═══════════════════════════════════════════════════════════════
// PRODUCTS
// ═══════════════════════════════════════════════════════════════
export const productsAPI = {
    list: (params?: Record<string, unknown>) => api.get('/products/', { params }),
    featured: () => api.get('/products/featured/'),
    trending: () => api.get('/products/trending/'),
    detail: (slug: string) => api.get(`/products/${slug}/`),
    categories: () => api.get('/products/catalog/categories/'),
    brands: () => api.get('/products/catalog/brands/'),

    // Admin
    adminList: (params?: Record<string, unknown>) => api.get('/products/admin/products/', { params }),
    adminCreate: (data: FormData | Record<string, unknown>) => api.post('/products/admin/products/', data, data instanceof FormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : {}),
    adminUpdate: (slug: string, data: FormData | Record<string, unknown>) => api.patch(`/products/admin/products/${slug}/`, data, data instanceof FormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : {}),
    adminDelete: (slug: string) => api.delete(`/products/admin/products/${slug}/`),
    adminBulkUpload: (file: File) => {
        const formData = new FormData();
        formData.append('file', file);
        return api.post('/products/admin/products/bulk-upload/', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
    },

    adminCategories: () => api.get('/products/admin/categories/'),
    adminCreateCategory: (data: Record<string, unknown>) => api.post('/products/admin/categories/', data),
    adminUpdateCategory: (id: string, data: Record<string, unknown>) => api.patch(`/products/admin/categories/${id}/`, data),
    adminDeleteCategory: (id: string) => api.delete(`/products/admin/categories/${id}/`),
};

// ═══════════════════════════════════════════════════════════════
// ORDERS
// ═══════════════════════════════════════════════════════════════
export interface OrderCreatePayload {
    shipping_address_id: string;
    items: { product_id: string | number; quantity: number }[];
    payment_method: 'mpesa' | 'bank_transfer' | 'card';
    notes?: string;
}

export const ordersAPI = {
    list: (params?: Record<string, unknown>) => api.get('/orders/', { params }),
    detail: (id: string) => api.get(`/orders/${id}/`),
    create: (payload: OrderCreatePayload) => api.post('/orders/', payload),
    updateStatus: (id: string, status: string, notes?: string) =>
        api.patch(`/orders/${id}/status/`, { status, notes }),
};

// ═══════════════════════════════════════════════════════════════
// REVIEWS
// ═══════════════════════════════════════════════════════════════
export const reviewsAPI = {
    forProduct: (productId: string) => api.get(`/reviews/`, { params: { product: productId } }),
    mine: () => api.get('/reviews/', { params: { mine: true } }),
    create: (data: { product: string; rating: number; title: string; body: string }) =>
        api.post('/reviews/', data),
};

// ═══════════════════════════════════════════════════════════════
// ADMIN DASHBOARD
// ═══════════════════════════════════════════════════════════════
export const adminAPI = {
    dashboardStats: () => api.get('/core/dashboard/stats/'),
    analyticsData: (params?: Record<string, unknown>) => api.get('/core/analytics/', { params }),
    platformSettings: () => api.get('/core/settings/'),
    updateSettings: (data: Record<string, unknown>) => api.patch('/core/settings/', data),
    customers: (params?: Record<string, unknown>) => api.get('/auth/admin/customers/', { params }),
    customerDetail: (id: string) => api.get(`/auth/admin/customers/${id}/`),

    // Staff Management
    staff: () => api.get('/auth/admin/staff/'),
    createStaff: (data: any) => api.post('/auth/admin/staff/create/', data),
    updateStaff: (id: string, data: any) => api.patch(`/auth/admin/staff/${id}/`, data),
    deleteStaff: (id: string) => api.delete(`/auth/admin/staff/${id}/`),

    // Logs
    logs: () => api.get('/core/logs/'),

    // Fraud
    fraudFlags: () => api.get('/advanced/admin/fraud/'),
    updateFraudFlag: (id: string, data: any) => api.patch(`/advanced/admin/fraud/${id}/`, data),
    deleteFraudFlag: (id: string) => api.delete(`/advanced/admin/fraud/${id}/`),

    subscribeNewsletter: (email: string) => api.post('/core/newsletter/subscribe/', { email }),
};

export const wishlistAPI = {
    getMe: () => api.get('/wishlist/me/'),
    toggle: (productId: string) => api.post(`/wishlist/toggle/${productId}/`),
};

export const chatbotAPI = {
    createSession: (sessionId?: string) => api.post('/chatbot/session/', { session_id: sessionId }),
    sendMessage: (sessionId: string, message: string) => api.post(`/chatbot/message/${sessionId}/`, { message }),
};

export const educationAPI = {
    categories: () => api.get('/infopreneurship/categories/'),
    list: (params?: Record<string, unknown>) => api.get('/infopreneurship/articles/', { params }),
    detail: (slug: string) => api.get(`/infopreneurship/articles/${slug}/`),
};

export const inventoryAPI = {
    list: () => api.get('/inventory/'),
    detail: (id: string) => api.get(`/inventory/${id}/`),
    update: (id: string, data: Record<string, unknown>) => api.patch(`/inventory/${id}/`, data),
    movements: (inventoryId: string) => api.get(`/inventory/${inventoryId}/movements/`),
    heal: () => api.post('/inventory/heal/'),
};

export const dealsAPI = {
    list: () => api.get('/advanced/admin/deals/'),
    detail: (id: string) => api.get(`/advanced/admin/deals/${id}/`),
    create: (data: any) => api.post('/advanced/admin/deals/', data),
    update: (id: string, data: any) => api.patch(`/advanced/admin/deals/${id}/`, data),
    delete: (id: string) => api.delete(`/advanced/admin/deals/${id}/`),
};

export const supportAPI = {
    sendMessage: (data: { name: string; email: string; subject: string; message: string }) =>
        api.post('/advanced/contact/', data),
    adminMessages: () => api.get('/advanced/admin/messages/'),
    adminMessageDetail: (id: string) => api.get(`/advanced/admin/messages/${id}/`),
    resolveMessage: (id: string) => api.patch(`/advanced/admin/messages/${id}/`, { is_resolved: true }),
    unreadMessages: () => api.get('/advanced/admin/messages/unread/'),
    getNotifications: () => api.get('/advanced/notifications/'),
    markNotificationRead: (id: string) => api.patch(`/advanced/notifications/${id}/`, { is_read: true }),
    adminNotifications: () => api.get('/advanced/admin/notifications/'),
};

