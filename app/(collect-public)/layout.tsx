import { APP_PATHS } from '@/app/constants'
import type { Metadata } from 'next'

export const metadata: Metadata = {
    robots: { index: false, follow: false },
    referrer: 'no-referrer',
}

// Logo only: no upsell, promo banner or ads on the pages freelancers use
export default function CollectPublicLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="min-h-screen bg-gray-50">
            <header className="border-b border-gray-200 bg-white px-4 py-4">
                {/* A full page load, so the rest of the site starts fresh */}
                <a href={APP_PATHS.HOME} className="text-lg font-semibold text-gray-900">
                    invomaker
                </a>
            </header>
            <main className="mx-auto w-full max-w-2xl px-4 py-6 md:py-10">{children}</main>
        </div>
    )
}
