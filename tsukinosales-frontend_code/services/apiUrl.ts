const BACKEND_URL = (
    process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8084"
).replace(/\/$/, "");

export const API_CONFIG = {
    BACKEND_URL,
    API_URL: `${BACKEND_URL}/api`,
};

export const BRANDING_URLS = {
    logoBanner: `${API_CONFIG.API_URL}/branding/logo_banner.png`,
    tnt: `${API_CONFIG.API_URL}/branding/tnt.png`,
    tsuki: `${API_CONFIG.API_URL}/branding/tsuki.png`,
};

export function resolveMediaUrl(url?: string | null): string {
    if (!url) return "/images/product.jpeg";
    if (url.startsWith("http://") || url.startsWith("https://")) return url;
    if (url.startsWith("/uploads/")) return `${API_CONFIG.BACKEND_URL}${url}`;
    return url;
}
