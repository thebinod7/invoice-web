import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
    // Pages with a slug, token or customer email in the URL: not indexed, and no referrer leaking it
    async headers() {
        const headers = [
            { key: 'Referrer-Policy', value: 'no-referrer' },
            { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
        ];
        return ['/request/:path*', '/confirm', '/collect/verify-email', '/subscription-status'].map((source) => ({
            source,
            headers,
        }));
    },
    async redirects() {
        return [
            {
                source: '/invoice-builder',
                destination: '/create-invoice',
                permanent: true,
            },
            {
                source: '/invoice-builder/:path*',
                destination: '/create-invoice',
                permanent: true,
            },
        ];
    },
};

export default nextConfig;
