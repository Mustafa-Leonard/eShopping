export const formatMediaUrl = (url: string | null) => {
    if (!url) return null;
    if (url.startsWith('http')) return url;

    // Check if we are in development or production
    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';
    const base = API_URL.replace('/api/v1', '');
    const path = url.startsWith('/') ? url : `/${url}`;

    return `${base}${path}`;
};

export const getAvatarFallback = (name: string | null) => {
    const formattedName = (name || 'User').replace(' ', '+');
    return `https://ui-avatars.com/api/?name=${formattedName}&background=2563eb&color=fff&size=200`;
};
